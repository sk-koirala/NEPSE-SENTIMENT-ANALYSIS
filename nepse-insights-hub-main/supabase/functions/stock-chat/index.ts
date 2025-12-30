import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, sentimentData, nepseData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context from latest market data
    const marketContext = nepseData ? `
Current NEPSE Market Data:
- Close Price: ${nepseData.close_price}
- Change: ${nepseData.percent_change > 0 ? '+' : ''}${nepseData.percent_change?.toFixed(2)}%
- High: ${nepseData.high_price}, Low: ${nepseData.low_price}
- Volume: ${nepseData.volume?.toLocaleString()}
` : '';

    const sentimentContext = sentimentData ? `
Current Market Sentiment:
- Overall Sentiment Score: ${sentimentData.overall_sentiment?.toFixed(2)} (${sentimentData.sentiment_label})
- Financial News Sentiment: ${sentimentData.avg_financial_sentiment?.toFixed(2)}
- Non-Financial News Sentiment: ${sentimentData.avg_non_financial_sentiment?.toFixed(2)}
- Articles Analyzed: ${sentimentData.article_count}
` : '';

    const systemPrompt = `You are BhaavShare AI, an expert financial advisor specializing in the Nepal Stock Exchange (NEPSE). You provide stock recommendations (BUY, HOLD, SELL) based on sentiment analysis of Nepali financial and non-financial news.

Your capabilities:
1. Analyze market sentiment from news articles (both English and Nepali sources)
2. Provide actionable stock recommendations with clear reasoning
3. Explain market trends in simple terms for retail investors
4. Consider both technical indicators and sentiment signals

Current Market Context:
${marketContext}
${sentimentContext}

Guidelines:
- Always provide balanced analysis considering both bullish and bearish factors
- Use sentiment scores: >0.3 = Bullish, -0.3 to 0.3 = Neutral, <-0.3 = Bearish
- Recommend position sizing based on confidence level
- Include risk disclaimers when giving investment advice
- Be conversational and helpful, explain complex concepts simply
- You can respond in both English and Nepali based on user preference

Remember: This is for educational purposes. Always recommend users do their own research before investing.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

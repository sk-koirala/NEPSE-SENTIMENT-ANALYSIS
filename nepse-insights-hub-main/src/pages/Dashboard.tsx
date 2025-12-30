import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Activity, BarChart3, MessageSquare, LogOut, Newspaper, ChevronUp, ChevronDown } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { toast } from "sonner";
import { ChatBot } from "@/components/ChatBot";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [nepseData, setNepseData] = useState<any[]>([]);
  const [newsArticles, setNewsArticles] = useState<any[]>([]);
  const [sentimentDaily, setSentimentDaily] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) navigate("/auth");
      else setUser(session?.user);
    });

    checkAuth();
    fetchData();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [nepseRes, newsRes, sentimentRes] = await Promise.all([
        supabase.from("nepse_data").select("*").order("date", { ascending: true }).limit(30),
        supabase.from("news_articles").select("*").order("published_at", { ascending: false }).limit(10),
        supabase.from("sentiment_daily").select("*").order("date", { ascending: true }).limit(14)
      ]);

      if (nepseRes.data) setNepseData(nepseRes.data);
      if (newsRes.data) setNewsArticles(newsRes.data);
      if (sentimentRes.data) setSentimentDaily(sentimentRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const latestNepse = nepseData[nepseData.length - 1];
  const overallSentiment = sentimentDaily[sentimentDaily.length - 1];
  
  const chartData = nepseData.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    close: Number(d.close_price),
    volume: Number(d.volume) / 1e9
  }));

  const sentimentChartData = sentimentDaily.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    financial: Number(d.avg_financial_sentiment),
    nonFinancial: Number(d.avg_non_financial_sentiment),
    overall: Number(d.overall_sentiment)
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">BhaavShare</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden md:block">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="NEPSE Index"
            value={latestNepse?.close_price?.toLocaleString() || "—"}
            change={latestNepse?.percent_change}
            icon={<BarChart3 className="w-5 h-5" />}
          />
          <StatCard
            title="Daily Volume"
            value={`Rs. ${(Number(latestNepse?.volume) / 1e9).toFixed(2)}B`}
            subtitle="Today's turnover"
            icon={<Activity className="w-5 h-5" />}
          />
          <StatCard
            title="Overall Sentiment"
            value={overallSentiment?.sentiment_label?.toUpperCase() || "NEUTRAL"}
            score={overallSentiment?.overall_sentiment}
            icon={<MessageSquare className="w-5 h-5" />}
            sentiment={overallSentiment?.sentiment_label}
          />
          <StatCard
            title="Articles Analyzed"
            value={overallSentiment?.article_count || newsArticles.length}
            subtitle="Last 24 hours"
            icon={<Newspaper className="w-5 h-5" />}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card/60 backdrop-blur-xl border border-border rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">NEPSE Index Movement</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} domain={['dataMin - 50', 'dataMax + 50']} />
                  <Tooltip contentStyle={{ background: 'hsl(222, 47%, 9%)', border: '1px solid hsl(217, 33%, 17%)', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="close" stroke="hsl(217, 91%, 60%)" fill="url(#colorClose)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card/60 backdrop-blur-xl border border-border rounded-xl p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Sentiment Trends</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sentimentChartData}>
                  <XAxis dataKey="date" stroke="hsl(215, 20%, 55%)" fontSize={12} />
                  <YAxis stroke="hsl(215, 20%, 55%)" fontSize={12} domain={[-1, 1]} />
                  <Tooltip contentStyle={{ background: 'hsl(222, 47%, 9%)', border: '1px solid hsl(217, 33%, 17%)', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="financial" stroke="hsl(142, 76%, 45%)" strokeWidth={2} dot={false} name="Financial" />
                  <Line type="monotone" dataKey="nonFinancial" stroke="hsl(45, 93%, 55%)" strokeWidth={2} dot={false} name="Non-Financial" />
                  <Line type="monotone" dataKey="overall" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={false} name="Overall" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 mt-4 text-sm">
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-bullish"></span> Financial</span>
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-neutral"></span> Non-Financial</span>
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary"></span> Overall</span>
            </div>
          </div>
        </div>

        {/* News Feed */}
        <div className="bg-card/60 backdrop-blur-xl border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Latest News & Sentiment</h3>
          <div className="space-y-3">
            {newsArticles.slice(0, 6).map((article) => (
              <div key={article.id} className="flex items-start gap-4 p-4 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  article.sentiment_label === 'bullish' ? 'bg-bullish' :
                  article.sentiment_label === 'bearish' ? 'bg-bearish' : 'bg-neutral'
                }`} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">{article.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{article.content}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{article.source}</span>
                    <span className="px-2 py-0.5 rounded bg-secondary text-secondary-foreground">{article.news_type}</span>
                    <span className={`font-medium ${
                      article.sentiment_label === 'bullish' ? 'text-bullish' :
                      article.sentiment_label === 'bearish' ? 'text-bearish' : 'text-neutral'
                    }`}>
                      {(Number(article.sentiment_score) * 100).toFixed(0)}% {article.sentiment_label}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* AI Chatbot */}
      <ChatBot />
    </div>
  );
};

const StatCard = ({ title, value, change, subtitle, icon, sentiment, score }: any) => (
  <div className="bg-card/60 backdrop-blur-xl border border-border rounded-xl p-5">
    <div className="flex items-center justify-between mb-3">
      <span className="text-muted-foreground text-sm">{title}</span>
      <div className="text-primary">{icon}</div>
    </div>
    <div className={`text-2xl font-bold ${
      sentiment === 'bullish' ? 'text-bullish' :
      sentiment === 'bearish' ? 'text-bearish' : 'text-foreground'
    }`}>
      {value}
    </div>
    {change !== undefined && (
      <div className={`flex items-center gap-1 mt-1 text-sm ${Number(change) >= 0 ? 'text-bullish' : 'text-bearish'}`}>
        {Number(change) >= 0 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {Math.abs(Number(change)).toFixed(2)}%
      </div>
    )}
    {subtitle && <div className="text-muted-foreground text-sm mt-1">{subtitle}</div>}
    {score !== undefined && <div className="text-muted-foreground text-sm mt-1">Score: {(Number(score) * 100).toFixed(0)}%</div>}
  </div>
);

export default Dashboard;

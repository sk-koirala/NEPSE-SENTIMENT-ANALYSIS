import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TrendingUp, BarChart3, MessageSquare, Shield, ArrowRight } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">BhaavShare</span>
          </div>
          <Link to="/auth">
            <Button className="bg-gradient-to-r from-primary to-accent">Get Started</Button>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-bullish animate-pulse"></span>
              AI-Powered NEPSE Analysis
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Bilingual Sentiment Analysis for{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                NEPSE Investors
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Leverage AI to analyze Nepali & English financial news, predict market movements, 
              and make data-driven investment decisions with BhaavShare.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/auth">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent w-full sm:w-auto">
                  Start Analyzing <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<MessageSquare className="w-6 h-6" />}
              title="Bilingual NLP Engine"
              description="Analyze sentiment from both Nepali and English news sources using advanced transformer models."
            />
            <FeatureCard
              icon={<BarChart3 className="w-6 h-6" />}
              title="Market Forecasting"
              description="LSTM-based prediction models that combine technical indicators with sentiment scores."
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Real-time Alerts"
              description="Get notified about sentiment spikes and market movements that matter to your portfolio."
            />
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto px-4 py-16">
          <div className="bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Transform Your Investment Strategy?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Join investors using AI-powered sentiment analysis to make smarter decisions in the Nepal Stock Exchange.
            </p>
            <Link to="/auth">
              <Button size="lg" className="bg-gradient-to-r from-primary to-accent">
                Create Free Account
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          © 2025 BhaavShare - NEPSE Sentiment Analysis Platform
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
  <div className="bg-card/60 backdrop-blur-xl border border-border rounded-xl p-6 hover:border-primary/50 transition-colors">
    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

export default Index;

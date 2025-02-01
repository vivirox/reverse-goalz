import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { Terminal } from "@/components/Terminal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1000);
    checkUser();
    return () => clearTimeout(timer);
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      toast({
        title: "Error",
        description: "Failed to check authentication status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });
      
      if (error) throw error;
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to initialize login",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-background">
      <div className={cn(
        "z-10 text-center space-y-8 max-w-4xl px-4",
        visible ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-10",
        "transition-all duration-1000"
      )}>
        <h1 className="text-4xl md:text-6xl font-bold text-glow font-mono">
          REVERSE
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Hack your future, one goal at a time.
        </p>
        
        <Card className="w-full max-w-md mx-auto bg-background/50 backdrop-blur-sm neon-border">
          <CardHeader>
            <CardTitle className="font-mono">Initialize System</CardTitle>
            <CardDescription>Enter your goals or authenticate to begin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Terminal 
              className="mb-4"
              prompt=">"
              placeholder="Enter your long-term goal..."
              onSubmit={(value) => {
                toast({
                  title: "Authentication Required",
                  description: "Please login to save and track your goals",
                });
              }}
            />
            
            <div className="flex flex-col gap-4">
              <Button
                onClick={handleLogin}
                variant="outline"
                className="w-full neon-border hover:bg-primary/20"
              >
                Login with GitHub
              </Button>
              <Button
                onClick={() => navigate('/signup')}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Matrix rain effect in the background */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-transparent z-20" />
      </div>
    </div>
  );
};

export default Index;
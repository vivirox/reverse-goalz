import { useEffect, useState } from "react";
import { Terminal } from "@/components/Terminal";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';

interface Goal {
  id: string;
  title: string;
  status: string;
  description?: string | null;
  target_date?: string | null;
  user_id: string;
}

const Dashboard = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [hackerMessages] = useState([
    "Hacking the mainframe...",
    "Bypassing neural networks...",
    "Decoding quantum algorithms...",
    "Infiltrating the matrix...",
    "Running cyber protocols...",
  ]);
  const [currentMessage, setCurrentMessage] = useState(0);

  useEffect(() => {
    checkUser();
    fetchGoals();
  }, []);

  useEffect(() => {
    if (analyzing) {
      const interval = setInterval(() => {
        setCurrentMessage((prev) => (prev + 1) % hackerMessages.length);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [analyzing, hackerMessages]);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/');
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

  const fetchGoals = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals(data || []);
    } catch (error: any) {
      console.error('Error fetching goals:', error);
      toast({
        title: "Error",
        description: "Failed to fetch goals",
        variant: "destructive",
      });
    }
  };

  const handleAddGoal = async (value: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Error",
          description: "You must be logged in to add goals",
          variant: "destructive",
        });
        return;
      }

      setAnalyzing(true);

      // First, analyze the goal using our AI endpoint
      const aiResponse = await supabase.functions.invoke('analyze-goal', {
        body: { goal: value }
      });

      if (aiResponse.error) throw aiResponse.error;

      const { data, error } = await supabase
        .from('goals')
        .insert([
          {
            title: value,
            status: 'pending',
            user_id: session.user.id,
            description: aiResponse.data.analysis
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setGoals(prev => [data, ...prev]);
      toast({
        title: "Success",
        description: "Goal added successfully",
      });
    } catch (error: any) {
      console.error('Error adding goal:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/');
    } catch (error: any) {
      console.error('Error logging out:', error);
      toast({
        title: "Error",
        description: "Failed to log out",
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
    <div className="min-h-screen p-4 md:p-8 bg-background">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-primary text-glow">Dashboard</h1>
          <Button onClick={handleLogout} variant="outline" className="neon-border">Logout</Button>
        </div>

        <Terminal
          className="w-full"
          prompt="goal>"
          placeholder="Enter your goal..."
          onSubmit={handleAddGoal}
        />

        {analyzing && (
          <div className="text-center space-y-2">
            <div className="animate-pulse font-mono text-primary text-glow">
              {hackerMessages[currentMessage]}
            </div>
            <div className="text-sm text-muted-foreground">
              Analyzing your goal...
            </div>
          </div>
        )}

        <div className="space-y-4">
          {goals.map((goal) => (
            <Card key={goal.id} className="bg-background/50 backdrop-blur-sm neon-border transition-all duration-300 hover:scale-[1.02]">
              <CardHeader>
                <CardTitle className="text-xl text-primary">{goal.title}</CardTitle>
                <CardDescription className="text-muted-foreground">Status: {goal.status}</CardDescription>
              </CardHeader>
              {goal.description && (
                <CardContent>
                  <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
                    <ReactMarkdown>{goal.description}</ReactMarkdown>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

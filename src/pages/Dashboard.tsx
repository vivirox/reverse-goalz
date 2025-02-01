import { useEffect, useState } from "react";
import { Terminal } from "@/components/Terminal";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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

  useEffect(() => {
    checkUser();
    fetchGoals();
  }, []);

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
          <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
          <Button onClick={handleLogout} variant="outline">Logout</Button>
        </div>

        <Terminal
          className="w-full"
          prompt="goal>"
          placeholder="Enter your goal..."
          onSubmit={handleAddGoal}
        />

        <div className="space-y-4">
          {goals.map((goal) => (
            <Card key={goal.id} className="bg-background/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>{goal.title}</CardTitle>
                <CardDescription>Status: {goal.status}</CardDescription>
              </CardHeader>
              {goal.description && (
                <CardContent>
                  <div className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {goal.description}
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
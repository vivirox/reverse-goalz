import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Terminal } from "@/components/Terminal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  status: string;
  target_date: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchGoals();
  }, []);

  const checkAuth = async () => {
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
    } catch (error) {
      console.error('Error fetching goals:', error);
      toast({
        title: "Error",
        description: "Failed to fetch goals",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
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

      const { data, error } = await supabase
        .from('goals')
        .insert([
          { 
            title: value, 
            status: 'pending',
            user_id: session.user.id 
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
    } catch (error) {
      console.error('Error adding goal:', error);
      toast({
        title: "Error",
        description: "Failed to add goal",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/');
    } catch (error) {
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
          <h1 className="text-2xl md:text-4xl font-bold text-glow font-mono">MISSION CONTROL</h1>
          <Button onClick={handleLogout} variant="outline" className="neon-border">
            Logout
          </Button>
        </div>

        <Card className="bg-background/50 backdrop-blur-sm neon-border">
          <CardHeader>
            <CardTitle className="font-mono">New Objective</CardTitle>
            <CardDescription>Enter your next goal to begin the reverse engineering process</CardDescription>
          </CardHeader>
          <CardContent>
            <Terminal 
              prompt=">"
              placeholder="Enter a new goal..."
              onSubmit={handleAddGoal}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-mono text-glow">Active Missions</h2>
          {goals.length === 0 ? (
            <Card className="bg-background/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center text-muted-foreground">
                No goals yet. Start by adding your first objective above.
              </CardContent>
            </Card>
          ) : (
            goals.map((goal) => (
              <Card key={goal.id} className="bg-background/50 backdrop-blur-sm hover:neon-border transition-all">
                <CardHeader>
                  <CardTitle className="font-mono text-lg">{goal.title}</CardTitle>
                  {goal.description && (
                    <CardDescription>{goal.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <Progress value={goal.status === 'completed' ? 100 : 33} className="h-2" />
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
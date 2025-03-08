
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import GoalList from "@/components/dashboard/GoalList";
import Header from "@/components/dashboard/Header";
import Footer from "@/components/dashboard/Footer";
import { Goal } from "@/types/goal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const Dashboard = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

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
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex justify-center mb-8">
            <Button 
              className="bg-[#0EA5E9] hover:bg-[#0EA5E9]/80 text-white font-bold px-8 py-6 shadow-xl border-2 border-[#0EA5E9]/50 rounded-lg transition-all duration-200 animate-pulse"
              onClick={() => navigate("/goals")}
            >
              <Plus className="mr-2 h-6 w-6" />
              <span className="text-lg">Create New Goal with AI</span>
            </Button>
          </div>
          <GoalList goals={goals} onGoalsUpdate={fetchGoals} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;

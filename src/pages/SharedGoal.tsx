
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import GoalCard from "@/components/dashboard/GoalCard";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

const SharedGoal = () => {
  const { id } = useParams();
  const [goal, setGoal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchGoal = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('goals')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error) throw error;
        
        if (!data) {
          toast({
            title: "Goal not found",
            description: "The requested goal could not be found",
            variant: "destructive",
          });
          return;
        }
        
        setGoal(data);
      } catch (error: any) {
        console.error('Error fetching goal:', error);
        toast({
          title: "Error",
          description: "Failed to fetch the goal",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchGoal();
  }, [id, toast]);

  // Dummy function for onDelete as it's required by GoalCard props
  // In shared view, we don't actually want to delete the goal
  const handleDeleteDummy = () => {
    console.log("Delete operation not allowed in shared view");
    toast({
      title: "Not allowed",
      description: "You cannot delete a shared goal from this view",
      variant: "destructive",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading...</div>
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold text-primary">Goal not found</h1>
        <Button asChild>
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go back home
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-background">
      <div className="max-w-4xl mx-auto space-y-8">
        <Button asChild variant="ghost" className="mb-8">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to home
          </Link>
        </Button>
        <GoalCard goal={goal} onDelete={handleDeleteDummy} />
      </div>
    </div>
  );
};

export default SharedGoal;

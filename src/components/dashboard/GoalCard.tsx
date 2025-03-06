
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ReactMarkdown from 'react-markdown';
import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";
import { Goal } from "@/types/goal";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import GoalDialog from "./GoalDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface GoalCardProps {
  goal: Goal;
  onDelete: () => void;
}

const GoalCard = ({ goal, onDelete }: GoalCardProps) => {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', goal.id);

      if (error) throw error;

      toast({
        title: "Goal deleted",
        description: "The goal has been successfully deleted",
      });
      onDelete();
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    }
  };

  const getProgress = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 100;
      case 'in_progress':
        return 50;
      default:
        return 0;
    }
  };

  // Format the description to highlight SMART goals format if present
  const formatDescription = (description: string) => {
    if (!description) return "";
    
    // Replace potential challenges section with positive reinforcement
    let formattedDesc = description
      .replace(/##\s*Potential Challenges[\s\S]*?(?=##|$)/gm, 
              "## Positive Reinforcement\n\nYou've got this! Remember your strengths and stay motivated with these smaller, achievable steps. Each milestone you complete brings you closer to your goal.\n\n");
    
    // Make subgoals more concise if they're too verbose
    formattedDesc = formattedDesc.replace(
      /- \[([ x])\] (.*?)(?=\n|$)/g, 
      (match, checkStatus, text) => {
        // If text is too long (over 100 chars), make it more concise
        if (text.length > 100) {
          // Extract key points and create a shorter version
          const shorter = text.split('.')[0] + '.';
          return `- [${checkStatus}] ${shorter}`;
        }
        return match;
      }
    );
    
    return formattedDesc;
  };

  const progress = getProgress(goal.status);
  const formattedDescription = goal.description ? formatDescription(goal.description) : "";

  return (
    <Card className="bg-background/50 backdrop-blur-sm border-2 border-primary/50 shadow-[0_0_2px_#fff,inset_0_0_2px_#fff,0_0_5px_var(--primary)] transition-all duration-300 hover:scale-[1.02]">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl text-primary">{goal.title}</CardTitle>
            <CardDescription className="text-muted-foreground mt-1">
              Status: {goal.status}
              {goal.target_date && ` | Target: ${new Date(goal.target_date).toLocaleDateString()}`}
            </CardDescription>
          </div>
          <div className="flex items-start gap-2">
            <GoalDialog 
              goal={goal} 
              mode="edit" 
              open={isEditing}
              onOpenChange={setIsEditing}
            >
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            </GoalDialog>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your goal.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="text-primary">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
        {formattedDescription && (
          <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
            <ReactMarkdown>{formattedDescription}</ReactMarkdown>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const { error } = await supabase
                .from('goals')
                .update({ status: 'pending' })
                .eq('id', goal.id);
              if (!error) onDelete();
            }}
            disabled={goal.status === 'pending'}
          >
            Mark as Pending
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              const { error } = await supabase
                .from('goals')
                .update({ status: 'in_progress' })
                .eq('id', goal.id);
              if (!error) onDelete();
            }}
            disabled={goal.status === 'in_progress'}
          >
            Mark In Progress
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={async () => {
              const { error } = await supabase
                .from('goals')
                .update({ status: 'completed' })
                .eq('id', goal.id);
              if (!error) onDelete();
            }}
            disabled={goal.status === 'completed'}
          >
            Mark Complete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalCard;

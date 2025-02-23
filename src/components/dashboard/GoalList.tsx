
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import GoalCard from "./GoalCard";
import GoalDialog from "./GoalDialog";
import { Goal } from "@/types/goal";

interface GoalListProps {
  goals: Goal[];
  onGoalsUpdate: () => void;
}

const GoalList = ({ goals, onGoalsUpdate }: GoalListProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-4">
      <GoalDialog mode="create" open={isOpen} onOpenChange={setIsOpen} onSuccess={onGoalsUpdate}>
        <Button 
          className="w-full mb-4 bg-primary hover:bg-primary/90 text-primary-foreground border-2 border-primary shadow-[0_0_2px_#fff,inset_0_0_2px_#fff,0_0_5px_var(--primary),0_0_15px_var(--primary),0_0_30px_var(--primary)]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create New Goal
        </Button>
      </GoalDialog>

      {goals.length === 0 ? (
        <div className="text-center text-muted-foreground p-8 rounded-lg border border-border/50 bg-background/50 backdrop-blur-sm">
          No goals yet. Create your first goal!
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onDelete={onGoalsUpdate} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GoalList;

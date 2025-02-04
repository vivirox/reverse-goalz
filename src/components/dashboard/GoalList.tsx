import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import GoalCard from "./GoalCard";
import CreateGoalDialog from "./CreateGoalDialog";
import { Goal } from "@/types/goal";

interface GoalListProps {
  goals: Goal[];
}

const GoalList = ({ goals }: GoalListProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-4">
      <CreateGoalDialog open={isOpen} onOpenChange={setIsOpen}>
        <Button className="w-full mb-4 bg-primary/90 hover:bg-primary text-primary-foreground neon-border">
          <Plus className="mr-2 h-4 w-4" />
          Create New Goal
        </Button>
      </CreateGoalDialog>

      {goals.length === 0 ? (
        <div className="text-center text-muted-foreground p-8 rounded-lg border border-border/50 bg-background/50 backdrop-blur-sm">
          No goals yet. Create your first SMART goal!
        </div>
      ) : (
        goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))
      )}
    </div>
  );
};

export default GoalList;
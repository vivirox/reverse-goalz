
import { useState } from "react";
import { Plus } from "lucide-react";
import GoalCard from "./GoalCard";
import { Goal } from "@/types/goal";

interface GoalListProps {
  goals: Goal[];
  onGoalsUpdate: () => void;
}

const GoalList = ({ goals, onGoalsUpdate }: GoalListProps) => {
  return (
    <div className="space-y-6">
      {goals.length === 0 ? (
        <div className="text-center text-muted-foreground p-8 rounded-lg border border-border/50 bg-background/50 backdrop-blur-sm">
          No goals yet. Create your first goal!
        </div>
      ) : (
        <div className="space-y-6">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onDelete={onGoalsUpdate} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GoalList;

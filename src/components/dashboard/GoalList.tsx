import GoalCard from "./GoalCard";

interface Goal {
  id: string;
  title: string;
  status: string;
  description?: string | null;
}

interface GoalListProps {
  goals: Goal[];
}

const GoalList = ({ goals }: GoalListProps) => (
  <div className="space-y-4">
    {goals.map((goal) => (
      <GoalCard key={goal.id} goal={goal} />
    ))}
  </div>
);

export default GoalList;
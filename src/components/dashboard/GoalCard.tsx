import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';

interface Goal {
  id: string;
  title: string;
  status: string;
  description?: string | null;
}

interface GoalCardProps {
  goal: Goal;
}

const GoalCard = ({ goal }: GoalCardProps) => (
  <Card className="bg-background/50 backdrop-blur-sm neon-border transition-all duration-300 hover:scale-[1.02]">
    <CardHeader>
      <CardTitle className="text-xl text-primary">{goal.title}</CardTitle>
      <CardDescription className="text-muted-foreground">
        Status: {goal.status}
      </CardDescription>
    </CardHeader>
    {goal.description && (
      <CardContent>
        <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
          <ReactMarkdown>{goal.description}</ReactMarkdown>
        </div>
      </CardContent>
    )}
  </Card>
);

export default GoalCard;
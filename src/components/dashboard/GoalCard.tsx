import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ReactMarkdown from 'react-markdown';
import AchievementBadge from "./AchievementBadge";
import ShareGoal from "./ShareGoal";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  status: string;
  description?: string | null;
  target_date?: string | null;
}

interface GoalCardProps {
  goal: Goal;
}

const GoalCard = ({ goal }: GoalCardProps) => {
  const getProgress = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 100;
      case 'in_progress':
        return 50;
      case 'pending':
        return 0;
      default:
        return 0;
    }
  };

  const getAchievements = (status: string) => {
    const achievements = [];
    if (status.toLowerCase() === 'completed') {
      achievements.push('Goal Master');
    } else if (status.toLowerCase() === 'in_progress') {
      achievements.push('Progress Hacker');
    }
    return achievements;
  };

  const progress = getProgress(goal.status);
  const achievements = getAchievements(goal.status);
  const targetDate = goal.target_date ? new Date(goal.target_date).toLocaleDateString() : null;

  return (
    <Card className="bg-background/50 backdrop-blur-sm neon-border transition-all duration-300 hover:scale-[1.02]">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl text-primary">{goal.title}</CardTitle>
            <CardDescription className="text-muted-foreground mt-1">
              Status: {goal.status}
              {targetDate && ` | Target: ${targetDate}`}
            </CardDescription>
          </div>
          <div className="flex items-start gap-2">
            <ShareGoal goal={goal} />
            <div className="flex gap-2">
              {achievements.map((achievement, index) => (
                <AchievementBadge key={index} label={achievement} />
              ))}
            </div>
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
        {goal.description && (
          <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
            <ReactMarkdown>{goal.description}</ReactMarkdown>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GoalCard;
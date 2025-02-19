
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ReactMarkdown from 'react-markdown';
import { Button } from "@/components/ui/button";
import { Edit2, Check, X, Save } from "lucide-react";
import AchievementBadge from "./AchievementBadge";
import ShareGoal from "./ShareGoal";
import { Goal } from "@/types/goal";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface GoalCardProps {
  goal: Goal;
}

const GoalCard = ({ goal }: GoalCardProps) => {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(goal.title);
  const [editedDescription, setEditedDescription] = useState(goal.description || '');
  const [editedDate, setEditedDate] = useState(goal.target_date || '');

  const parseSubtasks = (description: string | null) => {
    if (!description) return [];
    const lines = description.split('\n');
    return lines.filter(line => line.trim().startsWith('- [ ]') || line.trim().startsWith('- [x]')).map(line => ({
      text: line.replace(/- \[(x| )\] /, ''),
      completed: line.includes('- [x]')
    }));
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('goals')
        .update({
          title: editedTitle,
          description: editedDescription,
          target_date: editedDate || null
        })
        .eq('id', goal.id);

      if (error) throw error;

      toast({
        title: "Goal updated",
        description: "Changes have been saved successfully",
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: "Error",
        description: "Failed to update goal",
        variant: "destructive",
      });
    }
  };

  const subtasks = parseSubtasks(goal.description);
  
  const getProgress = (status: string, subtasks: Array<{ completed: boolean }>) => {
    if (status.toLowerCase() === 'completed') return 100;
    if (status.toLowerCase() === 'pending') return 0;
    
    // Calculate progress based on subtasks
    if (subtasks.length > 0) {
      const completedTasks = subtasks.filter(task => task.completed).length;
      return Math.round((completedTasks / subtasks.length) * 100);
    }
    
    // Default to 50% for in_progress without subtasks
    return status.toLowerCase() === 'in_progress' ? 50 : 0;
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

  const updateGoalStatus = async (newStatus: string) => {
    try {
      const { error } = await supabase
        .from('goals')
        .update({ status: newStatus })
        .eq('id', goal.id);

      if (error) throw error;

      toast({
        title: "Goal updated",
        description: `Goal status changed to ${newStatus}`,
      });
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: "Error",
        description: "Failed to update goal status",
        variant: "destructive",
      });
    }
  };

  const toggleSubtask = async (index: number) => {
    if (!goal.description) return;
    
    const lines = goal.description.split('\n');
    let subtaskCount = -1;
    const updatedLines = lines.map(line => {
      if (line.trim().startsWith('- [ ]') || line.trim().startsWith('- [x]')) {
        subtaskCount++;
        if (subtaskCount === index) {
          return line.includes('- [x]') 
            ? line.replace('- [x]', '- [ ]')
            : line.replace('- [ ]', '- [x]');
        }
      }
      return line;
    });

    try {
      const { error } = await supabase
        .from('goals')
        .update({ 
          description: updatedLines.join('\n'),
          status: updatedLines.some(line => line.includes('- [ ]')) ? 'in_progress' : 'completed'
        })
        .eq('id', goal.id);

      if (error) throw error;

      toast({
        title: "Subtask updated",
        description: "Progress has been saved",
      });
    } catch (error) {
      console.error('Error updating subtask:', error);
      toast({
        title: "Error",
        description: "Failed to update subtask",
        variant: "destructive",
      });
    }
  };

  const progress = getProgress(goal.status, subtasks);
  const achievements = getAchievements(goal.status);
  const targetDate = goal.target_date ? new Date(goal.target_date).toLocaleDateString() : null;

  return (
    <Card className="bg-background/50 backdrop-blur-sm border-2 border-primary/50 shadow-[0_0_2px_#fff,inset_0_0_2px_#fff,0_0_5px_var(--primary)] transition-all duration-300 hover:scale-[1.02]">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <Input
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    placeholder="Goal title"
                    className="text-xl font-semibold"
                  />
                </div>
                <div>
                  <Input
                    type="date"
                    value={editedDate}
                    onChange={(e) => setEditedDate(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            ) : (
              <>
                <CardTitle className="text-xl text-primary">{goal.title}</CardTitle>
                <CardDescription className="text-muted-foreground mt-1">
                  Status: {goal.status}
                  {targetDate && ` | Target: ${targetDate}`}
                </CardDescription>
              </>
            )}
          </div>
          <div className="flex items-start gap-2">
            <ShareGoal goal={goal} />
            {isEditing ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSave}
                className="h-8 w-8"
              >
                <Save className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditing(true)}
                className="h-8 w-8"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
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
        {isEditing ? (
          <Textarea
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
            placeholder="Description (Use - [ ] for subtasks)"
            className="min-h-[200px]"
          />
        ) : (
          goal.description && (
            <div className="space-y-4">
              <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
                <ReactMarkdown>{goal.description}</ReactMarkdown>
              </div>
              {subtasks.length > 0 && (
                <div className="space-y-2">
                  {subtasks.map((subtask, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => toggleSubtask(index)}
                      >
                        {subtask.completed ? (
                          <Check className="h-4 w-4 text-primary" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                      <span className={`text-sm ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>
                        {subtask.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        )}
        <div className="flex justify-end gap-2 pt-4">
          {!isEditing && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateGoalStatus('pending')}
                disabled={goal.status === 'pending'}
              >
                Mark as Pending
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateGoalStatus('in_progress')}
                disabled={goal.status === 'in_progress'}
              >
                Mark In Progress
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                onClick={() => updateGoalStatus('completed')}
                disabled={goal.status === 'completed'}
              >
                Mark Complete
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalCard;

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CreateGoalDialogProps {
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateGoalDialog = ({ children, open, onOpenChange }: CreateGoalDialogProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [measurementCriteria, setMeasurementCriteria] = useState("");
  const { toast } = useToast();

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !description || !targetDate || !measurementCriteria) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to create a SMART goal",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: "Error",
          description: "You must be logged in to create goals",
          variant: "destructive",
        });
        return;
      }

      const smartDescription = `
## Goal Description
${description}

## Measurement Criteria
${measurementCriteria}

## Target Date
${targetDate}
      `.trim();

      const { data, error } = await supabase
        .from('goals')
        .insert({
          title,
          description: smartDescription,
          status: 'pending',
          user_id: session.user.id,
          target_date: new Date(targetDate).toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Goal created",
        description: "Your SMART goal has been created successfully",
      });

      onOpenChange(false);
      setTitle("");
      setDescription("");
      setTargetDate("");
      setMeasurementCriteria("");
      
      // Refresh the page to show the new goal
      window.location.reload();
    } catch (error) {
      console.error('Error creating goal:', error);
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create SMART Goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Specific Goal Title</Label>
            <Input
              id="title"
              placeholder="Enter a specific, clear goal title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Achievable Goal Description</Label>
            <Textarea
              id="description"
              placeholder="Describe how this goal is achievable and relevant to your objectives"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="measurement">Measurable Criteria</Label>
            <Textarea
              id="measurement"
              placeholder="How will you measure progress and success?"
              value={measurementCriteria}
              onChange={(e) => setMeasurementCriteria(e.target.value)}
              rows={2}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="target-date">Time-bound Target Date</Label>
            <Input
              id="target-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Create SMART Goal
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGoalDialog;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/dashboard/Header";
import Footer from "@/components/dashboard/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

const Goals = () => {
  const [loading, setLoading] = useState(false);
  const [goalText, setGoalText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  const analyzeGoal = async () => {
    if (!goalText.trim()) {
      toast({
        title: "Error",
        description: "Please enter a goal to analyze",
        variant: "destructive",
      });
      return;
    }

    setAnalyzing(true);
    try {
      const response = await fetch(
        "https://kxfhzauhwwqlynkenolh.supabase.co/functions/v1/analyze-goal",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ goal: goalText }),
        }
      );

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      setAnalysis(data.analysis);
    } catch (error) {
      console.error("Error analyzing goal:", error);
      toast({
        title: "Error",
        description: "Failed to analyze goal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const saveGoal = async () => {
    if (!analysis) {
      toast({
        title: "Error",
        description: "Please analyze your goal first",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Error",
          description: "You must be logged in to save goals",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.from("goals").insert({
        title: goalText,
        description: analysis,
        status: "pending",
        user_id: session.user.id,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your goal has been created successfully",
      });
      
      // Reset form
      setGoalText("");
      setAnalysis("");
      
      // Navigate to dashboard to see the new goal
      navigate("/dashboard");
    } catch (error) {
      console.error("Error saving goal:", error);
      toast({
        title: "Error",
        description: "Failed to save goal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card className="bg-background/70 backdrop-blur-sm border-2 border-primary/30 shadow-[0_0_2px_#fff,inset_0_0_2px_#fff,0_0_5px_var(--primary)]">
            <CardHeader>
              <CardTitle className="text-xl text-primary">Create New Goal with AI Assistance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="goal-text">What is your goal?</Label>
                <Textarea 
                  id="goal-text"
                  value={goalText}
                  onChange={(e) => setGoalText(e.target.value)}
                  placeholder="Enter your goal here (e.g., 'I want to learn Spanish in 6 months')"
                  className="h-32"
                />
                <p className="text-sm text-muted-foreground">
                  Be as specific as possible. Our AI will help turn this into a SMART goal with actionable steps.
                </p>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  onClick={analyzeGoal}
                  disabled={analyzing || !goalText.trim()}
                  className="bg-primary/90 hover:bg-primary"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Analyze with AI"
                  )}
                </Button>
              </div>
              
              {analysis && (
                <div className="mt-6 space-y-4">
                  <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:text-primary prose-strong:text-foreground">
                    <div className="rounded-md border p-4">
                      <div className="prose dark:prose-invert">
                        <div dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br/>').replace(/- \[[ x]\]/g, (match) => {
                          return match === '- [x]' 
                            ? '<input type="checkbox" checked disabled class="mr-1" />' 
                            : '<input type="checkbox" disabled class="mr-1" />';
                        }) }} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button
                      onClick={saveGoal}
                      disabled={loading}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Goal"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Goals;

interface GoalAnalyzerProps {
  analyzing: boolean;
  currentMessage: string;
}

const GoalAnalyzer = ({ analyzing, currentMessage }: GoalAnalyzerProps) => {
  if (!analyzing) return null;

  return (
    <div className="text-center space-y-2">
      <div className="animate-pulse font-mono text-primary text-glow">
        {currentMessage}
      </div>
      <div className="text-sm text-muted-foreground">Analyzing your goal...</div>
    </div>
  );
};

export default GoalAnalyzer;
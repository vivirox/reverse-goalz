import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

interface GoalStatsProps {
  goals: Array<{
    status: string;
  }>;
}

const GoalStats = ({ goals }: GoalStatsProps) => {
  // Calculate statistics with proper status mapping
  const statusCounts = goals.reduce((acc, goal) => {
    const status = goal.status.toLowerCase();
    // Map the status to a standardized format
    if (status === 'in_progress') {
      acc['In Progress'] = (acc['In Progress'] || 0) + 1;
    } else if (status === 'completed') {
      acc['Completed'] = (acc['Completed'] || 0) + 1;
    } else {
      acc['Pending'] = (acc['Pending'] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const data = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value
  }));

  const COLORS = {
    'Completed': 'hsl(var(--primary))',
    'In Progress': 'hsl(var(--secondary))',
    'Pending': 'hsl(var(--muted))'
  };

  return (
    <Card className="bg-background/50 backdrop-blur-sm neon-border">
      <CardHeader>
        <CardTitle className="text-xl text-primary">Goal Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={COLORS[entry.name as keyof typeof COLORS] || 'hsl(var(--muted))'}
                    className="stroke-background stroke-2"
                  />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--primary))',
                  borderRadius: '0.5rem',
                }}
                itemStyle={{ color: 'hsl(var(--foreground))' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          {data.map((stat, index) => (
            <div key={index} className="space-y-1">
              <div className="text-2xl font-bold text-primary">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.name}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalStats;
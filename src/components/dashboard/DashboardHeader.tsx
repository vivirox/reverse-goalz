import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  onLogout: () => void;
}

const DashboardHeader = ({ onLogout }: DashboardHeaderProps) => (
  <div className="flex justify-between items-center">
    <h1 className="text-3xl font-bold text-primary text-glow">Dashboard</h1>
    <Button onClick={onLogout} variant="outline" className="neon-border">
      Logout
    </Button>
  </div>
);

export default DashboardHeader;
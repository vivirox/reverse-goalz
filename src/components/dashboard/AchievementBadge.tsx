import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

interface AchievementBadgeProps {
  label: string;
}

const AchievementBadge = ({ label }: AchievementBadgeProps) => (
  <Badge variant="secondary" className="flex items-center gap-1 bg-secondary/20 text-secondary">
    <Trophy className="w-3 h-3" />
    {label}
  </Badge>
);

export default AchievementBadge;
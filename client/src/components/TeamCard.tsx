import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Users, Zap } from "lucide-react";

interface TeamCardProps {
  rank: number;
  name: string;
  points: number;
  members: number;
  buffActive: boolean;
  isLeader?: boolean;
}

export default function TeamCard({ rank, name, points, members, buffActive, isLeader }: TeamCardProps) {
  const getRankColor = () => {
    if (rank === 1) return "text-yellow-500";
    if (rank === 2) return "text-gray-400";
    if (rank === 3) return "text-amber-600";
    return "text-muted-foreground";
  };

  return (
    <Card className={`p-6 ${isLeader ? 'ring-2 ring-primary' : ''}`}>
      <div className="flex items-center gap-4">
        <div className={`text-2xl font-bold ${getRankColor()}`}>
          #{rank}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold truncate">{name}</h3>
            {isLeader && (
              <Badge variant="default" className="text-xs">
                <Trophy className="w-3 h-3 mr-1" />
                Líder
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {members} membros
            </span>
            <span className="font-mono font-medium">{points.toLocaleString()} pts</span>
          </div>
        </div>
        {buffActive && (
          <div className="p-2 rounded-md bg-green-500/10">
            <Zap className="w-5 h-5 text-green-500" />
          </div>
        )}
      </div>
    </Card>
  );
}

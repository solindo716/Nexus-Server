import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Users, Coins, AlertTriangle } from "lucide-react";

interface GuildCardProps {
  name: string;
  team: string;
  level: number;
  members: number;
  coins: number;
  nexusHealth: number;
  maxNexusHealth: number;
  hasDebt?: boolean;
  shieldActive?: boolean;
}

export default function GuildCard({
  name,
  team,
  level,
  members,
  coins,
  nexusHealth,
  maxNexusHealth,
  hasDebt,
  shieldActive
}: GuildCardProps) {
  const healthPercent = (nexusHealth / maxNexusHealth) * 100;
  
  const getHealthColor = () => {
    if (healthPercent > 60) return "bg-green-500";
    if (healthPercent > 30) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-semibold truncate">{name}</h3>
            <Badge variant="secondary" className="text-xs">Nível {level}</Badge>
            {shieldActive && (
              <Badge variant="outline" className="text-xs text-blue-500 border-blue-500">
                <Shield className="w-3 h-3 mr-1" />
                Protegida
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Time: {team}</p>
        </div>
        {hasDebt && (
          <div className="p-2 rounded-md bg-destructive/10">
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Vida do Nexus</span>
            <span className="font-mono">{nexusHealth.toLocaleString()} / {maxNexusHealth.toLocaleString()}</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${getHealthColor()}`}
              style={{ width: `${healthPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 text-sm flex-wrap">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-4 h-4" />
            {members} membros
          </span>
          <span className="flex items-center gap-1 font-mono">
            <Coins className="w-4 h-4 text-yellow-500" />
            {coins.toLocaleString()}
          </span>
        </div>
      </div>
    </Card>
  );
}

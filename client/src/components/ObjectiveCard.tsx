import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Skull } from "lucide-react";

type Rarity = 'raro' | 'epico' | 'lendario';

interface ObjectiveCardProps {
  mobName: string;
  rarity: Rarity;
  points: number;
  location: string;
  timeRemaining?: string;
  healthPercent?: number;
}

export default function ObjectiveCard({
  mobName,
  rarity,
  points,
  location,
  timeRemaining,
  healthPercent = 100
}: ObjectiveCardProps) {
  const getRarityStyle = () => {
    switch (rarity) {
      case 'lendario':
        return 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0';
      case 'epico':
        return 'bg-purple-500 text-white border-0';
      default:
        return 'bg-blue-500 text-white border-0';
    }
  };

  const getRarityLabel = () => {
    switch (rarity) {
      case 'lendario': return 'Lendário';
      case 'epico': return 'Épico';
      default: return 'Raro';
    }
  };

  return (
    <Card className="p-4 overflow-hidden">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-md bg-destructive/10">
            <Skull className="w-5 h-5 text-destructive" />
          </div>
          <div className="min-w-0">
            <h4 className="font-semibold truncate">{mobName}</h4>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {location}
            </p>
          </div>
        </div>
        <Badge className={getRarityStyle()}>
          {getRarityLabel()}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div 
            className="h-full rounded-full bg-red-500 transition-all"
            style={{ width: `${healthPercent}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between gap-4 text-sm flex-wrap">
          <span className="font-mono text-primary font-medium">+{points} pts</span>
          {timeRemaining && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-3 h-3" />
              {timeRemaining}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

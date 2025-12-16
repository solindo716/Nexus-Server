import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Swords, Target, Gift, Shield, Skull } from "lucide-react";

type EventType = 'nexus_destroyed' | 'objective_complete' | 'reward_claimed' | 'shield_activated' | 'player_death';

interface ActivityEvent {
  id: string;
  type: EventType;
  message: string;
  timestamp: string;
  details?: string;
}

interface ActivityLogProps {
  events: ActivityEvent[];
  maxHeight?: string;
}

export default function ActivityLog({ events, maxHeight = "400px" }: ActivityLogProps) {
  const getEventIcon = (type: EventType) => {
    switch (type) {
      case 'nexus_destroyed': return <Swords className="w-4 h-4 text-red-500" />;
      case 'objective_complete': return <Target className="w-4 h-4 text-green-500" />;
      case 'reward_claimed': return <Gift className="w-4 h-4 text-yellow-500" />;
      case 'shield_activated': return <Shield className="w-4 h-4 text-blue-500" />;
      case 'player_death': return <Skull className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getEventBadge = (type: EventType) => {
    switch (type) {
      case 'nexus_destroyed': return <Badge variant="destructive" className="text-xs">Nexus</Badge>;
      case 'objective_complete': return <Badge className="bg-green-500 text-white text-xs border-0">Objetivo</Badge>;
      case 'reward_claimed': return <Badge className="bg-yellow-500 text-black text-xs border-0">Recompensa</Badge>;
      case 'shield_activated': return <Badge className="bg-blue-500 text-white text-xs border-0">Escudo</Badge>;
      case 'player_death': return <Badge variant="secondary" className="text-xs">PvP</Badge>;
    }
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-semibold">Atividade Recente</h3>
      </div>
      <ScrollArea style={{ height: maxHeight }}>
        <div className="divide-y">
          {events.map((event) => (
            <div key={event.id} className="p-4 flex items-start gap-3">
              <div className="mt-0.5">{getEventIcon(event.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {getEventBadge(event.type)}
                  <span className="text-xs text-muted-foreground">{event.timestamp}</span>
                </div>
                <p className="text-sm">{event.message}</p>
                {event.details && (
                  <p className="text-xs text-muted-foreground mt-1">{event.details}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}

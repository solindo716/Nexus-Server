import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Skull, Target } from "lucide-react";

interface Player {
  id: string;
  name: string;
  level: number;
  kills: number;
  deaths: number;
  points: number;
  guild?: string;
}

interface PlayerRankingTableProps {
  players: Player[];
  title: string;
  sortBy: 'kills' | 'deaths' | 'points';
}

export default function PlayerRankingTable({ players, title, sortBy }: PlayerRankingTableProps) {
  const getLevelColor = (level: number) => {
    if (level >= 100) return 'bg-gradient-to-r from-yellow-500 via-red-500 to-purple-500 text-white';
    if (level >= 51) return 'bg-red-500 text-white border-0';
    if (level >= 21) return 'bg-blue-500 text-white border-0';
    return 'bg-muted';
  };

  const getMedalColor = (index: number) => {
    if (index === 0) return 'text-yellow-500';
    if (index === 1) return 'text-gray-400';
    if (index === 2) return 'text-amber-600';
    return 'text-muted-foreground';
  };

  const getSortIcon = () => {
    switch (sortBy) {
      case 'kills': return <Skull className="w-4 h-4" />;
      case 'deaths': return <Target className="w-4 h-4" />;
      default: return <Trophy className="w-4 h-4" />;
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b flex items-center gap-2">
        {getSortIcon()}
        <h3 className="font-semibold">{title}</h3>
      </div>
      <ScrollArea className="h-[350px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Jogador</TableHead>
              <TableHead className="text-right">Kills</TableHead>
              <TableHead className="text-right">Mortes</TableHead>
              <TableHead className="text-right">Pontos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.map((player, index) => (
              <TableRow key={player.id}>
                <TableCell className={`font-bold ${getMedalColor(index)}`}>
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${getLevelColor(player.level)} text-xs`}>
                      {player.level}
                    </Badge>
                    <span className="font-medium">{player.name}</span>
                  </div>
                  {player.guild && (
                    <p className="text-xs text-muted-foreground mt-0.5">{player.guild}</p>
                  )}
                </TableCell>
                <TableCell className="text-right font-mono">{player.kills}</TableCell>
                <TableCell className="text-right font-mono">{player.deaths}</TableCell>
                <TableCell className="text-right font-mono font-medium">{player.points.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </Card>
  );
}

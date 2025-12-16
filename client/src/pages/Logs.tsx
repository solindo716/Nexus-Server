import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScrollText, Search, Download, Filter, Swords, Target, Gift, Crown, Shield, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type LogType = 'nexus' | 'objective' | 'reward' | 'vip' | 'economy' | 'shield';

// todo: remove mock functionality
const mockLogs = [
  { id: "1", type: "nexus" as LogType, message: "Nexus destruído: Fantasmas -> Dragões de Fogo", players: ["Cavaleiros do Nexus"], outcome: "+800 pts", timestamp: "2024-12-16 14:32:15" },
  { id: "2", type: "objective" as LogType, message: "Objetivo Lendário concluído: Ender Guardian", players: ["xKiller_Pro", "ShadowMaster"], outcome: "+750 pts", timestamp: "2024-12-16 14:28:00" },
  { id: "3", type: "reward" as LogType, message: "Recompensa diária resgatada", players: ["TheWarrior"], outcome: "+24.000 coins", timestamp: "2024-12-16 14:15:30" },
  { id: "4", type: "vip" as LogType, message: "VIP Mago atribuído", players: ["DragonKnight"], outcome: "30 dias", timestamp: "2024-12-16 13:45:00" },
  { id: "5", type: "economy" as LogType, message: "Upgrade de base: Nível 4 -> 5", players: ["Cavaleiros do Nexus"], outcome: "-10.000.000 coins", timestamp: "2024-12-16 12:00:00" },
  { id: "6", type: "shield" as LogType, message: "Escudo Nível 2 ativado", players: ["Ordem Sombria"], outcome: "48h proteção", timestamp: "2024-12-16 11:30:00" },
  { id: "7", type: "nexus" as LogType, message: "Nexus destruído: Iniciantes -> Legião Sombria", players: ["Ordem Sombria"], outcome: "+800 pts", timestamp: "2024-12-16 10:45:00" },
  { id: "8", type: "reward" as LogType, message: "Top 1 Kills: Bônus semanal", players: ["xKiller_Pro"], outcome: "+45.000 coins", timestamp: "2024-12-16 00:00:00" },
  { id: "9", type: "objective" as LogType, message: "Objetivo Épico concluído: Netherite Golem", players: ["NexusDestroyer", "PhantomBlade"], outcome: "+250 pts", timestamp: "2024-12-15 22:15:00" },
  { id: "10", type: "vip" as LogType, message: "VIP expirado", players: ["OldPlayer"], outcome: "Removido", timestamp: "2024-12-15 20:00:00" }
];

export default function Logs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const { toast } = useToast();

  const filteredLogs = mockLogs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.players.some(p => p.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeConfig = (type: LogType) => {
    const configs = {
      nexus: { icon: Swords, label: "Nexus", color: "bg-red-500" },
      objective: { icon: Target, label: "Objetivo", color: "bg-green-500" },
      reward: { icon: Gift, label: "Recompensa", color: "bg-yellow-500" },
      vip: { icon: Crown, label: "VIP", color: "bg-purple-500" },
      economy: { icon: Coins, label: "Economia", color: "bg-orange-500" },
      shield: { icon: Shield, label: "Escudo", color: "bg-blue-500" }
    };
    return configs[type];
  };

  const handleExport = () => {
    toast({
      title: "Exportando Logs",
      description: "O arquivo CSV será baixado em instantes."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Logs do Sistema</h1>
          <p className="text-muted-foreground mt-1">Histórico de eventos do servidor</p>
        </div>
        <Button variant="outline" onClick={handleExport} data-testid="button-export-logs">
          <Download className="w-4 h-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {(['nexus', 'objective', 'reward', 'vip', 'economy', 'shield'] as LogType[]).map(type => {
          const config = getTypeConfig(type);
          const count = mockLogs.filter(l => l.type === type).length;
          return (
            <Card
              key={type}
              className={`p-4 cursor-pointer hover-elevate ${filterType === type ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setFilterType(filterType === type ? "all" : type)}
              data-testid={`filter-${type}`}
            >
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-md ${config.color}`}>
                  <config.icon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{config.label}</p>
                  <p className="font-bold font-mono">{count}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
          <h2 className="font-semibold flex items-center gap-2">
            <ScrollText className="w-5 h-5" />
            Histórico de Eventos
          </h2>
          <div className="flex items-center gap-4 flex-wrap">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40" data-testid="select-filter-log-type">
                <SelectValue placeholder="Tipo de evento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="nexus">Nexus</SelectItem>
                <SelectItem value="objective">Objetivo</SelectItem>
                <SelectItem value="reward">Recompensa</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="economy">Economia</SelectItem>
                <SelectItem value="shield">Escudo</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-logs"
              />
            </div>
          </div>
        </div>
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Tipo</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>Envolvidos</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead className="text-right">Data/Hora</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const config = getTypeConfig(log.type);
                return (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge className={`${config.color} text-white text-xs border-0`}>
                        <config.icon className="w-3 h-3 mr-1" />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.message}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 flex-wrap">
                        {log.players.map((player, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {player}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{log.outcome}</TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">
                      {log.timestamp}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}

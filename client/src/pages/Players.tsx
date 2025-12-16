import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PlayerRankingTable from "@/components/PlayerRankingTable";
import { Search, Swords, Crown, Eye, Ban, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockPlayers = [
  { id: "1", name: "xKiller_Pro", level: 105, kills: 1247, deaths: 312, points: 4675, guild: "Cavaleiros do Nexus", team: "Dragões de Fogo", vip: "mago", online: true, lastReward: "2024-12-15 14:30" },
  { id: "2", name: "ShadowMaster", level: 89, kills: 1102, deaths: 445, points: 3285, guild: "Dragões de Fogo", team: "Dragões de Fogo", vip: "lorde", online: true, lastReward: "2024-12-16 08:15" },
  { id: "3", name: "NexusDestroyer", level: 76, kills: 987, deaths: 523, points: 2320, guild: "Legião Sombria", team: "Legião Sombria", vip: null, online: false, lastReward: "2024-12-14 22:00" },
  { id: "4", name: "TheWarrior", level: 45, kills: 756, deaths: 612, points: 720, guild: "Sentinelas", team: "Sentinelas", vip: "guerreiro", online: true, lastReward: null },
  { id: "5", name: "NoobSlayer99", level: 32, kills: 534, deaths: 189, points: 1725, guild: "Ordem Sombria", team: "Legião Sombria", vip: null, online: false, lastReward: "2024-12-16 10:00" },
  { id: "6", name: "DragonKnight", level: 67, kills: 423, deaths: 298, points: 625, guild: "Guardiões", team: "Sentinelas", vip: "guerreiro", online: true, lastReward: "2024-12-15 18:45" },
  { id: "7", name: "PhantomBlade", level: 54, kills: 312, deaths: 156, points: 780, guild: undefined, team: undefined, vip: undefined, online: true, lastReward: undefined }
];

export default function Players() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVip, setFilterVip] = useState<string>("all");
  const [filterOnline, setFilterOnline] = useState<string>("all");
  const { toast } = useToast();

  const filteredPlayers = mockPlayers.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVip = filterVip === "all" || (filterVip === "none" ? !player.vip : player.vip === filterVip);
    const matchesOnline = filterOnline === "all" || (filterOnline === "online" ? player.online : !player.online);
    return matchesSearch && matchesVip && matchesOnline;
  });

  const getLevelColor = (level: number) => {
    if (level >= 100) return "bg-gradient-to-r from-yellow-500 via-red-500 to-purple-500 text-white";
    if (level >= 51) return "bg-red-500 text-white border-0";
    if (level >= 21) return "bg-blue-500 text-white border-0";
    return "bg-muted";
  };

  const getVipBadge = (vip: string | null | undefined) => {
    if (!vip) return null;
    const colors = {
      guerreiro: "bg-green-500 text-white border-0",
      lorde: "bg-blue-500 text-white border-0",
      mago: "bg-purple-500 text-white border-0"
    };
    return (
      <Badge className={`${colors[vip as keyof typeof colors]} text-xs`}>
        <Crown className="w-3 h-3 mr-1" />
        {vip.charAt(0).toUpperCase() + vip.slice(1)}
      </Badge>
    );
  };

  const handleGiveReward = (playerId: string) => {
    toast({
      title: "Recompensa Enviada",
      description: "A recompensa foi entregue ao jogador."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Jogadores</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento de jogadores e estatísticas</p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-players">Todos</TabsTrigger>
          <TabsTrigger value="rankings" data-testid="tab-rankings">Rankings</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold flex items-center gap-2">
                <Swords className="w-5 h-5" />
                Lista de Jogadores
              </h2>
              <div className="flex items-center gap-4 flex-wrap">
                <Select value={filterVip} onValueChange={setFilterVip}>
                  <SelectTrigger className="w-36" data-testid="select-filter-vip">
                    <SelectValue placeholder="VIP" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos VIPs</SelectItem>
                    <SelectItem value="none">Sem VIP</SelectItem>
                    <SelectItem value="guerreiro">Guerreiro</SelectItem>
                    <SelectItem value="lorde">Lorde</SelectItem>
                    <SelectItem value="mago">Mago</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterOnline} onValueChange={setFilterOnline}>
                  <SelectTrigger className="w-32" data-testid="select-filter-online">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Buscar jogadores..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-64"
                    data-testid="input-search-players"
                  />
                </div>
              </div>
            </div>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jogador</TableHead>
                    <TableHead>Guilda / Time</TableHead>
                    <TableHead className="text-center">VIP</TableHead>
                    <TableHead className="text-right">Kills</TableHead>
                    <TableHead className="text-right">Mortes</TableHead>
                    <TableHead className="text-right">Pontos</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlayers.map((player) => (
                    <TableRow key={player.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={`${getLevelColor(player.level)} text-xs`}>
                            {player.level}
                          </Badge>
                          <span className="font-medium">{player.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {player.guild ? (
                          <div>
                            <p className="text-sm">{player.guild}</p>
                            <p className="text-xs text-muted-foreground">{player.team}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-destructive">Sem guilda</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {getVipBadge(player.vip) || <span className="text-xs text-muted-foreground">-</span>}
                      </TableCell>
                      <TableCell className="text-right font-mono">{player.kills}</TableCell>
                      <TableCell className="text-right font-mono">{player.deaths}</TableCell>
                      <TableCell className="text-right font-mono font-medium">{player.points.toLocaleString()}</TableCell>
                      <TableCell className="text-center">
                        <div className={`w-2 h-2 rounded-full mx-auto ${player.online ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleGiveReward(player.id)} data-testid={`button-reward-${player.id}`}>
                            <Gift className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" data-testid={`button-view-${player.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" data-testid={`button-ban-${player.id}`}>
                            <Ban className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="rankings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PlayerRankingTable
              players={mockPlayers}
              title="Top Kills"
              sortBy="kills"
            />
            <PlayerRankingTable
              players={[...mockPlayers].sort((a, b) => b.points - a.points)}
              title="Top Pontos"
              sortBy="points"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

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
import { Search, Swords, Crown, Eye, Ban, Gift, Sun, Moon, Pickaxe, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockPlayers = [
  { id: "1", name: "xKiller_Pro", level: 105, kills: 1247, deaths: 312, points: 4675, guild: "Cavaleiros do Sol", team: "Solar", vip: "mago", online: true, miningBlocks: 28456 },
  { id: "2", name: "ShadowMaster", level: 89, kills: 1102, deaths: 445, points: 3285, guild: "Ordem da Lua", team: "Lunar", vip: "lorde", online: true, miningBlocks: 21340 },
  { id: "3", name: "NexusDestroyer", level: 76, kills: 987, deaths: 523, points: 2320, guild: "Guardiões Solares", team: "Solar", vip: undefined, online: false, miningBlocks: 38920 },
  { id: "4", name: "TheWarrior", level: 45, kills: 756, deaths: 612, points: 720, guild: "Sentinelas Lunares", team: "Lunar", vip: "guerreiro", online: true, miningBlocks: 45678 },
  { id: "5", name: "NoobSlayer99", level: 32, kills: 534, deaths: 189, points: 1725, guild: "Ordem da Lua", team: "Lunar", vip: undefined, online: false, miningBlocks: 15890 },
  { id: "6", name: "DragonKnight", level: 67, kills: 423, deaths: 298, points: 625, guild: "Filhos da Aurora", team: "Solar", vip: "guerreiro", online: true, miningBlocks: 32100 },
  { id: "7", name: "PhantomBlade", level: 54, kills: 312, deaths: 156, points: 780, guild: undefined, team: undefined, vip: undefined, online: true, miningBlocks: 8450 }
];

export default function Players() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVip, setFilterVip] = useState<string>("all");
  const [filterTeam, setFilterTeam] = useState<string>("all");
  const { toast } = useToast();

  const filteredPlayers = mockPlayers.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVip = filterVip === "all" || (filterVip === "none" ? !player.vip : player.vip === filterVip);
    const matchesTeam = filterTeam === "all" || player.team === filterTeam;
    return matchesSearch && matchesVip && matchesTeam;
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

  // Rankings ordenados
  const topKills = [...mockPlayers].sort((a, b) => b.kills - a.kills);
  const topKD = [...mockPlayers].sort((a, b) => (b.kills / Math.max(b.deaths, 1)) - (a.kills / Math.max(a.deaths, 1)));
  const topMining = [...mockPlayers].sort((a, b) => b.miningBlocks - a.miningBlocks);
  const topPoints = [...mockPlayers].sort((a, b) => b.points - a.points);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Jogadores</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento de jogadores e estatísticas</p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-players">Todos</TabsTrigger>
          <TabsTrigger value="kills" data-testid="tab-top-kills">Top Kills</TabsTrigger>
          <TabsTrigger value="kd" data-testid="tab-top-kd">Maior K/D</TabsTrigger>
          <TabsTrigger value="mining" data-testid="tab-top-mining">Mineração</TabsTrigger>
          <TabsTrigger value="points" data-testid="tab-top-points">Pontos</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold flex items-center gap-2">
                <Swords className="w-5 h-5" />
                Lista de Jogadores
              </h2>
              <div className="flex items-center gap-4 flex-wrap">
                <Select value={filterTeam} onValueChange={setFilterTeam}>
                  <SelectTrigger className="w-32" data-testid="select-filter-team">
                    <SelectValue placeholder="Time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="Solar">Solar</SelectItem>
                    <SelectItem value="Lunar">Lunar</SelectItem>
                  </SelectContent>
                </Select>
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
                    <TableHead className="text-right">K/D</TableHead>
                    <TableHead className="text-right">Mineração</TableHead>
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
                          <div className="flex items-center gap-2">
                            {player.team === "Solar" ? (
                              <Sun className="w-3 h-3 text-yellow-500" />
                            ) : (
                              <Moon className="w-3 h-3 text-purple-500" />
                            )}
                            <div>
                              <p className="text-sm">{player.guild}</p>
                              <p className="text-xs text-muted-foreground">{player.team}</p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-destructive">Sem guilda</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {getVipBadge(player.vip) || <span className="text-xs text-muted-foreground">-</span>}
                      </TableCell>
                      <TableCell className="text-right font-mono">{player.kills}</TableCell>
                      <TableCell className="text-right font-mono">
                        {(player.kills / Math.max(player.deaths, 1)).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {player.miningBlocks.toLocaleString()}
                      </TableCell>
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

        <TabsContent value="kills">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Swords className="w-5 h-5" />
              Ranking de Kills
            </h3>
            <div className="space-y-3">
              {topKills.map((player, i) => (
                <div key={player.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.guild || "Sem guilda"}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg">{player.kills.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="kd">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Ranking K/D (Kills / Deaths)
            </h3>
            <div className="space-y-3">
              {topKD.map((player, i) => (
                <div key={player.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.kills}K / {player.deaths}D</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg">{(player.kills / Math.max(player.deaths, 1)).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="mining">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Pickaxe className="w-5 h-5" />
              Ranking de Mineração
            </h3>
            <div className="space-y-3">
              {topMining.map((player, i) => (
                <div key={player.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.guild || "Sem guilda"}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg">{player.miningBlocks.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="points">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Ranking de Pontos Individuais
            </h3>
            <div className="space-y-3">
              {topPoints.map((player, i) => (
                <div key={player.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-xs text-muted-foreground">{player.guild || "Sem guilda"}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-lg">{player.points.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

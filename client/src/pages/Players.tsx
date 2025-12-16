import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Swords, Crown, Eye, Ban, Gift, Sun, Moon, Pickaxe, Target, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Player, Team, Guild } from "@shared/schema";

export default function Players() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVip, setFilterVip] = useState<string>("all");
  const [filterTeam, setFilterTeam] = useState<string>("all");
  const { toast } = useToast();

  const { data: players = [], isLoading } = useQuery<Player[]>({
    queryKey: ["/api/players"]
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/teams"]
  });

  const { data: guilds = [] } = useQuery<Guild[]>({
    queryKey: ["/api/guilds"]
  });

  const solar = teams.find(t => t.name === "Solar");
  const lunar = teams.find(t => t.name === "Lunar");

  const getPlayerTeam = (player: Player) => {
    if (!player.guildId) return null;
    const guild = guilds.find(g => g.id === player.guildId);
    if (!guild) return null;
    if (guild.teamId === solar?.id) return "Solar";
    if (guild.teamId === lunar?.id) return "Lunar";
    return null;
  };

  const getPlayerGuild = (player: Player) => {
    if (!player.guildId) return null;
    const guild = guilds.find(g => g.id === player.guildId);
    return guild?.name || null;
  };

  const filteredPlayers = players.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVip = filterVip === "all" || (filterVip === "none" ? !player.vipTier : player.vipTier === filterVip);
    const team = getPlayerTeam(player);
    const matchesTeam = filterTeam === "all" || team === filterTeam;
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
    const colors: Record<string, string> = {
      Guerreiro: "bg-green-500 text-white border-0",
      Lorde: "bg-blue-500 text-white border-0",
      Mago: "bg-purple-500 text-white border-0"
    };
    return (
      <Badge className={`${colors[vip] || "bg-muted"} text-xs`}>
        <Crown className="w-3 h-3 mr-1" />
        {vip}
      </Badge>
    );
  };

  const handleGiveReward = (playerId: string) => {
    toast({
      title: "Recompensa Enviada",
      description: "A recompensa foi entregue ao jogador."
    });
  };

  const topKills = [...players].sort((a, b) => b.kills - a.kills);
  const topKD = [...players].sort((a, b) => (b.kills / Math.max(b.deaths, 1)) - (a.kills / Math.max(a.deaths, 1)));
  const topMining = [...players].sort((a, b) => b.miningBlocks - a.miningBlocks);
  const topPoints = [...players].sort((a, b) => b.points - a.points);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Jogadores</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento de jogadores e estatisticas</p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-players">Todos</TabsTrigger>
          <TabsTrigger value="kills" data-testid="tab-top-kills">Top Kills</TabsTrigger>
          <TabsTrigger value="kd" data-testid="tab-top-kd">Maior K/D</TabsTrigger>
          <TabsTrigger value="mining" data-testid="tab-top-mining">Mineracao</TabsTrigger>
          <TabsTrigger value="points" data-testid="tab-top-points">Pontos</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold flex items-center gap-2">
                <Swords className="w-5 h-5" />
                Lista de Jogadores ({players.length})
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
                    <SelectItem value="Guerreiro">Guerreiro</SelectItem>
                    <SelectItem value="Lorde">Lorde</SelectItem>
                    <SelectItem value="Mago">Mago</SelectItem>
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
                    <TableHead className="text-right">Mineracao</TableHead>
                    <TableHead className="text-right">Pontos</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Acoes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlayers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        Nenhum jogador encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPlayers.map((player) => {
                      const team = getPlayerTeam(player);
                      const guild = getPlayerGuild(player);
                      return (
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
                            {guild ? (
                              <div className="flex items-center gap-2">
                                {team === "Solar" ? (
                                  <Sun className="w-3 h-3 text-yellow-500" />
                                ) : (
                                  <Moon className="w-3 h-3 text-purple-500" />
                                )}
                                <div>
                                  <p className="text-sm">{guild}</p>
                                  <p className="text-xs text-muted-foreground">{team}</p>
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-destructive">Sem guilda</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {getVipBadge(player.vipTier) || <span className="text-xs text-muted-foreground">-</span>}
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
                      );
                    })
                  )}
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
            {topKills.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhum jogador</p>
            ) : (
              <div className="space-y-3">
                {topKills.slice(0, 10).map((player, i) => (
                  <div key={player.id} className="flex items-center justify-between gap-4 p-3 border rounded-md">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium">{player.name}</p>
                        <p className="text-xs text-muted-foreground">{getPlayerGuild(player) || "Sem guilda"}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-lg">{player.kills.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="kd">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Ranking K/D (Kills / Deaths)
            </h3>
            {topKD.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhum jogador</p>
            ) : (
              <div className="space-y-3">
                {topKD.slice(0, 10).map((player, i) => (
                  <div key={player.id} className="flex items-center justify-between gap-4 p-3 border rounded-md">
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
            )}
          </Card>
        </TabsContent>

        <TabsContent value="mining">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Pickaxe className="w-5 h-5" />
              Ranking de Mineracao
            </h3>
            {topMining.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhum jogador</p>
            ) : (
              <div className="space-y-3">
                {topMining.slice(0, 10).map((player, i) => (
                  <div key={player.id} className="flex items-center justify-between gap-4 p-3 border rounded-md">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium">{player.name}</p>
                        <p className="text-xs text-muted-foreground">{getPlayerGuild(player) || "Sem guilda"}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-lg">{player.miningBlocks.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="points">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Ranking de Pontos Individuais
            </h3>
            {topPoints.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhum jogador</p>
            ) : (
              <div className="space-y-3">
                {topPoints.slice(0, 10).map((player, i) => (
                  <div key={player.id} className="flex items-center justify-between gap-4 p-3 border rounded-md">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i === 0 ? 'bg-yellow-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-600 text-white' : 'bg-muted'}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium">{player.name}</p>
                        <p className="text-xs text-muted-foreground">{getPlayerGuild(player) || "Sem guilda"}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-lg">{player.points.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

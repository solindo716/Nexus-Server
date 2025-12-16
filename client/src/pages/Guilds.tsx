import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Shield, Users, Coins, AlertTriangle, Eye, Settings, Save, Sun, Moon, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Team, Guild } from "@shared/schema";

const defaultGuildActions = {
  canUpgradeBase: true,
  canBuyShield: true,
  canAttackNexus: true,
  canRecruit: true,
  canKick: true,
  canDisband: false,
  maxMembersPerLevel: [6, 8, 10, 12, 15],
  shieldCooldown: 72,
  nexusRepairEnabled: true,
  nexusRepairCostPerPoint: 100
};

export default function Guilds() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTeam, setFilterTeam] = useState<string>("all");
  const [guildActions, setGuildActions] = useState(defaultGuildActions);
  const [newGuildName, setNewGuildName] = useState("");
  const [newGuildTeam, setNewGuildTeam] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/teams"]
  });

  const { data: guilds = [], isLoading } = useQuery<Guild[]>({
    queryKey: ["/api/guilds"]
  });

  const createGuildMutation = useMutation({
    mutationFn: async (data: { name: string; teamId: string }) => {
      return apiRequest("POST", "/api/guilds", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guilds"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({
        title: "Guilda Criada",
        description: `A guilda "${newGuildName}" foi criada com sucesso.`
      });
      setNewGuildName("");
      setNewGuildTeam("");
      setDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar guilda",
        variant: "destructive"
      });
    }
  });

  const forgiveDebtMutation = useMutation({
    mutationFn: async (guildId: string) => {
      return apiRequest("PATCH", `/api/guilds/${guildId}`, { debt: 0 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guilds"] });
      toast({
        title: "Divida Perdoada",
        description: "A divida da guilda foi perdoada."
      });
    }
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (data: typeof guildActions) => {
      await apiRequest("POST", "/api/settings", {
        category: "guilds",
        key: "actions",
        value: data
      });
    },
    onSuccess: () => {
      toast({
        title: "Configuracoes Salvas",
        description: "As configuracoes de guildas foram atualizadas."
      });
    }
  });

  const solar = teams.find(t => t.name === "Solar");
  const lunar = teams.find(t => t.name === "Lunar");

  const filteredGuilds = guilds.filter(guild => {
    const matchesSearch = guild.name.toLowerCase().includes(searchTerm.toLowerCase());
    const teamName = guild.teamId === solar?.id ? "Solar" : "Lunar";
    const matchesTeam = filterTeam === "all" || teamName === filterTeam;
    return matchesSearch && matchesTeam;
  });

  const solarGuilds = guilds.filter(g => g.teamId === solar?.id).length;
  const lunarGuilds = guilds.filter(g => g.teamId === lunar?.id).length;
  const guildsWithDebt = guilds.filter(g => g.debt > 0);

  const handleSaveConfig = () => {
    saveSettingsMutation.mutate(guildActions);
  };

  const handleCreateGuild = () => {
    if (!newGuildName || !newGuildTeam) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive"
      });
      return;
    }
    createGuildMutation.mutate({ name: newGuildName, teamId: newGuildTeam });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Guildas</h1>
          <p className="text-muted-foreground mt-1">Gerenciamento de guildas e Nexus (max. 6 por time)</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-guild">
              <Plus className="w-4 h-4 mr-2" />
              Nova Guilda
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova Guilda</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm mb-1 block">Nome da Guilda</label>
                <Input
                  value={newGuildName}
                  onChange={(e) => setNewGuildName(e.target.value)}
                  placeholder="Digite o nome..."
                  data-testid="input-new-guild-name"
                />
              </div>
              <div>
                <label className="text-sm mb-1 block">Time</label>
                <Select value={newGuildTeam} onValueChange={setNewGuildTeam}>
                  <SelectTrigger data-testid="select-new-guild-team">
                    <SelectValue placeholder="Selecione o time" />
                  </SelectTrigger>
                  <SelectContent>
                    {solar && <SelectItem value={solar.id}>Solar ({solarGuilds}/6)</SelectItem>}
                    {lunar && <SelectItem value={lunar.id}>Lunar ({lunarGuilds}/6)</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleCreateGuild} 
                className="w-full"
                disabled={createGuildMutation.isPending}
                data-testid="button-confirm-create-guild"
              >
                {createGuildMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                Criar Guilda
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Sun className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-bold">{solarGuilds}/6</p>
              <p className="text-xs text-muted-foreground">Guildas Solar</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Moon className="w-8 h-8 text-purple-500" />
            <div>
              <p className="text-2xl font-bold">{lunarGuilds}/6</p>
              <p className="text-xs text-muted-foreground">Guildas Lunar</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{guilds.filter(g => g.shieldActive).length}</p>
              <p className="text-xs text-muted-foreground">Com Escudo</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-500" />
            <div>
              <p className="text-2xl font-bold">{guildsWithDebt.length}</p>
              <p className="text-xs text-muted-foreground">Em Divida</p>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-6">
        <TabsList>
          <TabsTrigger value="list" data-testid="tab-guilds-list">Lista de Guildas</TabsTrigger>
          <TabsTrigger value="debts" data-testid="tab-guilds-debts">Dividas ({guildsWithDebt.length})</TabsTrigger>
          <TabsTrigger value="config" data-testid="tab-guilds-config">Configuracoes</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Todas as Guildas
              </h2>
              <div className="flex items-center gap-4 flex-wrap">
                <Select value={filterTeam} onValueChange={setFilterTeam}>
                  <SelectTrigger className="w-36" data-testid="select-filter-team">
                    <SelectValue placeholder="Filtrar time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="Solar">Solar</SelectItem>
                    <SelectItem value="Lunar">Lunar</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Buscar guildas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-64"
                    data-testid="input-search-guilds"
                  />
                </div>
              </div>
            </div>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guilda</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-center">Nivel</TableHead>
                    <TableHead>Nexus</TableHead>
                    <TableHead className="text-right">Coins</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Acoes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGuilds.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        Nenhuma guilda encontrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredGuilds.map((guild) => {
                      const teamName = guild.teamId === solar?.id ? "Solar" : "Lunar";
                      return (
                        <TableRow key={guild.id}>
                          <TableCell>
                            <span className="font-medium">{guild.name}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={teamName === "Solar" ? "bg-yellow-500/20 text-yellow-600" : "bg-purple-500/20 text-purple-600"}>
                              {teamName === "Solar" ? <Sun className="w-3 h-3 mr-1" /> : <Moon className="w-3 h-3 mr-1" />}
                              {teamName}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary">{guild.level}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="w-32">
                              <Progress 
                                value={(guild.nexusHealth / guild.maxNexusHealth) * 100} 
                                className="h-2"
                              />
                              <p className="text-xs text-muted-foreground mt-1 font-mono">
                                {guild.nexusHealth.toLocaleString()}/{guild.maxNexusHealth.toLocaleString()}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            <span className="flex items-center justify-end gap-1">
                              <Coins className="w-3 h-3 text-yellow-500" />
                              {(guild.coins / 1000000).toFixed(2)}M
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2 flex-wrap">
                              {guild.shieldActive && (
                                <Badge variant="outline" className="text-xs text-blue-500 border-blue-500">
                                  <Shield className="w-3 h-3 mr-1" />
                                  Escudo
                                </Badge>
                              )}
                              {guild.debt > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Divida
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button size="icon" variant="ghost" data-testid={`button-view-guild-${guild.id}`}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="icon" variant="ghost" data-testid={`button-settings-guild-${guild.id}`}>
                                <Settings className="w-4 h-4" />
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

        <TabsContent value="debts" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Guildas em Divida (nao vencem ate serem pagas)
            </h3>
            {guildsWithDebt.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma guilda em divida</p>
            ) : (
              <div className="space-y-4">
                {guildsWithDebt.map(guild => {
                  const teamName = guild.teamId === solar?.id ? "Solar" : "Lunar";
                  return (
                    <div key={guild.id} className="flex items-center justify-between gap-4 p-4 border rounded-md flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{guild.name}</span>
                          <Badge variant="secondary" className={teamName === "Solar" ? "bg-yellow-500/20 text-yellow-600" : "bg-purple-500/20 text-purple-600"}>
                            {teamName}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Divida permanece ate ser paga
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold font-mono text-destructive">
                          {guild.debt.toLocaleString()} coins
                        </p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="mt-2"
                          onClick={() => forgiveDebtMutation.mutate(guild.id)}
                          disabled={forgiveDebtMutation.isPending}
                          data-testid={`button-forgive-${guild.id}`}
                        >
                          Perdoar Divida
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configuracoes de Acoes de Guildas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Permissoes</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Upgrade de Base</span>
                  <Switch
                    checked={guildActions.canUpgradeBase}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canUpgradeBase: v })}
                    data-testid="switch-upgrade-base"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Comprar Escudo</span>
                  <Switch
                    checked={guildActions.canBuyShield}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canBuyShield: v })}
                    data-testid="switch-buy-shield"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Atacar Nexus</span>
                  <Switch
                    checked={guildActions.canAttackNexus}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canAttackNexus: v })}
                    data-testid="switch-attack-nexus"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Recrutar Membros</span>
                  <Switch
                    checked={guildActions.canRecruit}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canRecruit: v })}
                    data-testid="switch-recruit"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Expulsar Membros</span>
                  <Switch
                    checked={guildActions.canKick}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canKick: v })}
                    data-testid="switch-kick"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Dissolver Guilda</span>
                  <Switch
                    checked={guildActions.canDisband}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, canDisband: v })}
                    data-testid="switch-disband"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Escudo</h4>
                <div>
                  <label className="text-sm mb-1 block">Cooldown do Escudo (horas)</label>
                  <Input
                    type="number"
                    value={guildActions.shieldCooldown}
                    onChange={(e) => setGuildActions({ ...guildActions, shieldCooldown: parseInt(e.target.value) || 0 })}
                    className="font-mono"
                    data-testid="input-shield-cooldown"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Nexus</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Reparo de Nexus</span>
                  <Switch
                    checked={guildActions.nexusRepairEnabled}
                    onCheckedChange={(v) => setGuildActions({ ...guildActions, nexusRepairEnabled: v })}
                    data-testid="switch-nexus-repair"
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block">Custo por Ponto de Vida</label>
                  <Input
                    type="number"
                    value={guildActions.nexusRepairCostPerPoint}
                    onChange={(e) => setGuildActions({ ...guildActions, nexusRepairCostPerPoint: parseInt(e.target.value) || 0 })}
                    className="font-mono"
                    data-testid="input-repair-cost"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Maximo de Membros por Nivel</h4>
              <div className="grid grid-cols-5 gap-4">
                {guildActions.maxMembersPerLevel.map((max, i) => (
                  <div key={i}>
                    <label className="text-sm mb-1 block">Nivel {i + 1}</label>
                    <Input
                      type="number"
                      value={max}
                      onChange={(e) => {
                        const newLevels = [...guildActions.maxMembersPerLevel];
                        newLevels[i] = parseInt(e.target.value) || 0;
                        setGuildActions({ ...guildActions, maxMembersPerLevel: newLevels });
                      }}
                      className="font-mono"
                      data-testid={`input-max-members-${i + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={handleSaveConfig} 
              className="mt-6"
              disabled={saveSettingsMutation.isPending}
              data-testid="button-save-guild-config"
            >
              {saveSettingsMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Salvar Configuracoes
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from "react";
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
import GuildCard from "@/components/GuildCard";
import { Search, Shield, Users, Coins, AlertTriangle, Eye, Settings, Save, Sun, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality - Max 6 guildas por time
const mockGuilds = [
  { id: "1", name: "Cavaleiros do Sol", team: "Solar", level: 5, members: 12, maxMembers: 15, coins: 8450000, nexusHealth: 13000, maxNexusHealth: 13000, shieldActive: true, shieldExpires: "2024-12-18 14:30", debt: 0 },
  { id: "2", name: "Guardiões Solares", team: "Solar", level: 4, members: 10, maxMembers: 12, coins: 3200000, nexusHealth: 6500, maxNexusHealth: 9000, shieldActive: false, debt: 0 },
  { id: "3", name: "Filhos da Aurora", team: "Solar", level: 3, members: 8, maxMembers: 10, coins: 890000, nexusHealth: 4200, maxNexusHealth: 6000, shieldActive: false, debt: 450000 },
  { id: "4", name: "Ordem da Lua", team: "Lunar", level: 4, members: 10, maxMembers: 12, coins: 4200000, nexusHealth: 8500, maxNexusHealth: 9000, shieldActive: true, debt: 0 },
  { id: "5", name: "Sentinelas Lunares", team: "Lunar", level: 3, members: 8, maxMembers: 10, coins: 1890000, nexusHealth: 5200, maxNexusHealth: 6000, shieldActive: false, debt: 0 },
  { id: "6", name: "Filhos da Noite", team: "Lunar", level: 2, members: 6, maxMembers: 8, coins: 450000, nexusHealth: 3800, maxNexusHealth: 4000, shieldActive: false, debt: 280000 }
];

// Configurações de ações de guildas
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
  const { toast } = useToast();

  const filteredGuilds = mockGuilds.filter(guild => {
    const matchesSearch = guild.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTeam = filterTeam === "all" || guild.team === filterTeam;
    return matchesSearch && matchesTeam;
  });

  const solarGuilds = mockGuilds.filter(g => g.team === "Solar").length;
  const lunarGuilds = mockGuilds.filter(g => g.team === "Lunar").length;
  const guildsWithDebt = mockGuilds.filter(g => g.debt > 0);

  const handleSaveConfig = () => {
    toast({
      title: "Configurações Salvas",
      description: "As configurações de guildas foram atualizadas."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Guildas</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento de guildas e Nexus (máx. 6 por time)</p>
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
              <p className="text-2xl font-bold">{mockGuilds.filter(g => g.shieldActive).length}</p>
              <p className="text-xs text-muted-foreground">Com Escudo</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-500" />
            <div>
              <p className="text-2xl font-bold">{guildsWithDebt.length}</p>
              <p className="text-xs text-muted-foreground">Em Dívida</p>
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-6">
        <TabsList>
          <TabsTrigger value="list" data-testid="tab-guilds-list">Lista de Guildas</TabsTrigger>
          <TabsTrigger value="debts" data-testid="tab-guilds-debts">Dívidas ({guildsWithDebt.length})</TabsTrigger>
          <TabsTrigger value="config" data-testid="tab-guilds-config">Configurações</TabsTrigger>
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
                    <TableHead className="text-center">Nível</TableHead>
                    <TableHead className="text-center">Membros</TableHead>
                    <TableHead>Nexus</TableHead>
                    <TableHead className="text-right">Coins</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGuilds.map((guild) => (
                    <TableRow key={guild.id}>
                      <TableCell>
                        <span className="font-medium">{guild.name}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={guild.team === "Solar" ? "bg-yellow-500/20 text-yellow-600" : "bg-purple-500/20 text-purple-600"}>
                          {guild.team === "Solar" ? <Sun className="w-3 h-3 mr-1" /> : <Moon className="w-3 h-3 mr-1" />}
                          {guild.team}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">{guild.level}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="flex items-center justify-center gap-1">
                          <Users className="w-3 h-3" />
                          {guild.members}/{guild.maxMembers}
                        </span>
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
                              Dívida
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
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="debts" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Guildas em Dívida (não vencem até serem pagas)
            </h3>
            {guildsWithDebt.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma guilda em dívida</p>
            ) : (
              <div className="space-y-4">
                {guildsWithDebt.map(guild => (
                  <div key={guild.id} className="flex items-center justify-between p-4 border rounded-md">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{guild.name}</span>
                        <Badge variant="secondary" className={guild.team === "Solar" ? "bg-yellow-500/20 text-yellow-600" : "bg-purple-500/20 text-purple-600"}>
                          {guild.team}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Dívida permanece até ser paga
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold font-mono text-destructive">
                        {guild.debt.toLocaleString()} coins
                      </p>
                      <Button size="sm" variant="outline" className="mt-2" data-testid={`button-forgive-${guild.id}`}>
                        Perdoar Dívida
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configurações de Ações de Guildas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Permissões</h4>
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
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Máximo de Membros por Nível</h4>
              <div className="grid grid-cols-5 gap-4">
                {guildActions.maxMembersPerLevel.map((max, i) => (
                  <div key={i}>
                    <label className="text-sm mb-1 block">Nível {i + 1}</label>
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

            <Button onClick={handleSaveConfig} className="mt-6" data-testid="button-save-guild-config">
              <Save className="w-4 h-4 mr-2" />
              Salvar Configurações
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import GuildCard from "@/components/GuildCard";
import { Search, Shield, Users, Coins, AlertTriangle, Eye, Settings } from "lucide-react";

// todo: remove mock functionality
const mockGuilds = [
  { id: "1", name: "Cavaleiros do Nexus", team: "Dragões de Fogo", level: 5, members: 12, maxMembers: 15, coins: 8450000, nexusHealth: 13000, maxNexusHealth: 13000, shieldActive: true, shieldExpires: "2024-12-18 14:30", debt: 0 },
  { id: "2", name: "Ordem Sombria", team: "Legião Sombria", level: 4, members: 10, maxMembers: 12, coins: 3200000, nexusHealth: 6500, maxNexusHealth: 9000, shieldActive: false, debt: 0 },
  { id: "3", name: "Guardiões", team: "Sentinelas", level: 3, members: 8, maxMembers: 10, coins: 890000, nexusHealth: 4200, maxNexusHealth: 6000, shieldActive: false, debt: 450000 },
  { id: "4", name: "Filhos do Caos", team: "Ordem do Caos", level: 2, members: 6, maxMembers: 8, coins: 320000, nexusHealth: 3800, maxNexusHealth: 4000, shieldActive: false, debt: 0 },
  { id: "5", name: "Vingadores", team: "Cavaleiros Negros", level: 1, members: 5, maxMembers: 6, coins: 85000, nexusHealth: 2500, maxNexusHealth: 2500, shieldActive: false, debt: 0 }
];

export default function Guilds() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTeam, setFilterTeam] = useState<string>("all");

  const filteredGuilds = mockGuilds.filter(guild => {
    const matchesSearch = guild.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTeam = filterTeam === "all" || guild.team === filterTeam;
    return matchesSearch && matchesTeam;
  });

  const uniqueTeams = Array.from(new Set(mockGuilds.map(g => g.team)));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Guildas</h1>
        <p className="text-muted-foreground mt-1">Gerenciamento de guildas e Nexus</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockGuilds.slice(0, 3).map((guild) => (
          <GuildCard
            key={guild.id}
            name={guild.name}
            team={guild.team}
            level={guild.level}
            members={guild.members}
            coins={guild.coins}
            nexusHealth={guild.nexusHealth}
            maxNexusHealth={guild.maxNexusHealth}
            shieldActive={guild.shieldActive}
            hasDebt={guild.debt > 0}
          />
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
          <h2 className="font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Todas as Guildas
          </h2>
          <div className="flex items-center gap-4 flex-wrap">
            <Select value={filterTeam} onValueChange={setFilterTeam}>
              <SelectTrigger className="w-48" data-testid="select-filter-team">
                <SelectValue placeholder="Filtrar por time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Times</SelectItem>
                {uniqueTeams.map(team => (
                  <SelectItem key={team} value={team}>{team}</SelectItem>
                ))}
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
                  <TableCell className="text-muted-foreground">{guild.team}</TableCell>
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
                      {!guild.shieldActive && guild.debt === 0 && (
                        <span className="text-xs text-muted-foreground">Normal</span>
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
    </div>
  );
}

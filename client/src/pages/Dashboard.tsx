import { useQuery } from "@tanstack/react-query";
import StatCard from "@/components/StatCard";
import TeamCard from "@/components/TeamCard";
import GuildCard from "@/components/GuildCard";
import ObjectiveCard from "@/components/ObjectiveCard";
import ActivityLog from "@/components/ActivityLog";
import PlayerRankingTable from "@/components/PlayerRankingTable";
import { Users, Shield, Coins, Target, Swords, Sun, Moon, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import type { Team, Guild, Objective, SystemLog, Player } from "@shared/schema";

interface DashboardStats {
  teams: {
    solar: Team & { guildCount: number; playerCount: number };
    lunar: Team & { guildCount: number; playerCount: number };
  };
  totalGuilds: number;
  totalPlayers: number;
  onlineCount: number;
  activeObjectives: number;
  balance: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats/dashboard"]
  });

  const { data: guilds = [] } = useQuery<Guild[]>({
    queryKey: ["/api/guilds"]
  });

  const { data: objectives = [] } = useQuery<Objective[]>({
    queryKey: ["/api/objectives/active"]
  });

  const { data: logs = [] } = useQuery<SystemLog[]>({
    queryKey: ["/api/logs/recent"]
  });

  const { data: topKills = [] } = useQuery<Player[]>({
    queryKey: ["/api/players/rankings/kills"]
  });

  const { data: topKD = [] } = useQuery<Player[]>({
    queryKey: ["/api/players/rankings/kd"]
  });

  const { data: topMining = [] } = useQuery<Player[]>({
    queryKey: ["/api/players/rankings/mining"]
  });

  const { data: topPoints = [] } = useQuery<Player[]>({
    queryKey: ["/api/players/rankings/points"]
  });

  const teams = stats ? [
    { 
      rank: 1, 
      name: "Solar", 
      points: stats.teams.solar?.points || 0, 
      members: stats.teams.solar?.playerCount || 0, 
      guilds: stats.teams.solar?.guildCount || 0, 
      buffActive: stats.teams.solar?.buffActive || false, 
      icon: Sun 
    },
    { 
      rank: 2, 
      name: "Lunar", 
      points: stats.teams.lunar?.points || 0, 
      members: stats.teams.lunar?.playerCount || 0, 
      guilds: stats.teams.lunar?.guildCount || 0, 
      buffActive: stats.teams.lunar?.buffActive || false, 
      icon: Moon 
    }
  ].sort((a, b) => b.points - a.points).map((t, i) => ({ ...t, rank: i + 1 })) : [];

  const formattedObjectives = objectives.map(obj => ({
    mobName: obj.mobName,
    rarity: getRarity(obj.points),
    points: obj.points,
    location: `${obj.dimension} (x:${obj.locationX}, z:${obj.locationZ})`,
    healthPercent: obj.healthPercent
  }));

  const formattedLogs = logs.map(log => ({
    id: log.id,
    type: getLogType(log.type),
    message: log.message,
    timestamp: formatTimestamp(log.createdAt),
    details: log.outcome || undefined
  }));

  const formatPlayer = (player: Player, guildName?: string) => ({
    id: player.id,
    name: player.name,
    level: player.level,
    kills: player.kills,
    deaths: player.deaths,
    points: player.points,
    guild: guildName || "Sem guilda",
    miningBlocks: player.miningBlocks,
    kd: player.deaths > 0 ? player.kills / player.deaths : player.kills
  });

  const topGuilds = guilds
    .sort((a, b) => b.coins - a.coins)
    .slice(0, 3)
    .map(g => ({
      name: g.name,
      team: guilds.find(gg => gg.id === g.id)?.teamId === stats?.teams.solar?.id ? "Solar" : "Lunar",
      level: g.level,
      members: 0,
      coins: g.coins,
      nexusHealth: g.nexusHealth,
      maxNexusHealth: g.maxNexusHealth,
      shieldActive: g.shieldActive,
      hasDebt: g.debt > 0
    }));

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visao geral do servidor Nexus</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Jogadores Online"
          value={stats?.onlineCount || 0}
          subtitle="de 200 slots"
          icon={Users}
        />
        <StatCard
          title="Guildas Ativas"
          value={stats?.totalGuilds || 0}
          subtitle="max. 12 (6 por time)"
          icon={Shield}
        />
        <StatCard
          title="Objetivos Ativos"
          value={stats?.activeObjectives || 0}
          subtitle="Bosses do Cataclysm"
          icon={Target}
        />
        <StatCard
          title="Balanco Financeiro"
          value={`R$ ${(stats?.balance || 0).toFixed(2)}`}
          subtitle="Receitas - Despesas"
          icon={Coins}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Swords className="w-5 h-5" />
              Times - Solar vs Lunar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teams.map((team, i) => (
                <TeamCard key={team.name} {...team} isLeader={i === 0} />
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Bosses do Cataclysm Ativos
            </h2>
            {formattedObjectives.length === 0 ? (
              <Card className="p-8 text-center text-muted-foreground">
                Nenhum boss ativo no momento
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {formattedObjectives.map((obj, i) => (
                  <ObjectiveCard key={i} {...obj} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <ActivityLog events={formattedLogs} maxHeight="500px" />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Swords className="w-5 h-5" />
          Rankings
        </h2>
        <Tabs defaultValue="kills" className="space-y-4">
          <TabsList>
            <TabsTrigger value="kills" data-testid="tab-ranking-kills">Top Kills</TabsTrigger>
            <TabsTrigger value="kd" data-testid="tab-ranking-kd">Maior K/D</TabsTrigger>
            <TabsTrigger value="mining" data-testid="tab-ranking-mining">Mineracao</TabsTrigger>
            <TabsTrigger value="points" data-testid="tab-ranking-points">Pontos Individuais</TabsTrigger>
          </TabsList>
          <TabsContent value="kills">
            <PlayerRankingTable
              players={topKills.map(p => formatPlayer(p))}
              title="Top Kills"
              sortBy="kills"
            />
          </TabsContent>
          <TabsContent value="kd">
            <PlayerRankingTable
              players={topKD.map(p => formatPlayer(p))}
              title="Maior K/D"
              sortBy="kills"
            />
          </TabsContent>
          <TabsContent value="mining">
            <PlayerRankingTable
              players={topMining.map(p => formatPlayer(p))}
              title="Top Mineracao"
              sortBy="kills"
            />
          </TabsContent>
          <TabsContent value="points">
            <PlayerRankingTable
              players={topPoints.map(p => formatPlayer(p))}
              title="Pontos Individuais"
              sortBy="points"
            />
          </TabsContent>
        </Tabs>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Guildas em Destaque
        </h2>
        {topGuilds.length === 0 ? (
          <Card className="p-8 text-center text-muted-foreground">
            Nenhuma guilda cadastrada
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topGuilds.map((guild, i) => (
              <GuildCard key={i} {...guild} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getRarity(points: number): "raro" | "epico" | "lendario" {
  if (points >= 500) return "lendario";
  if (points >= 250) return "epico";
  return "raro";
}

function getLogType(type: string): "nexus_destroyed" | "objective_complete" | "reward_claimed" | "shield_activated" | "player_death" {
  const typeMap: Record<string, any> = {
    guild: "nexus_destroyed",
    objective: "objective_complete",
    player: "player_death",
    vip: "reward_claimed",
    system: "shield_activated"
  };
  return typeMap[type] || "objective_complete";
}

function formatTimestamp(date: Date | string | null): string {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `ha ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `ha ${hours}h`;
  return `ha ${Math.floor(hours / 24)}d`;
}

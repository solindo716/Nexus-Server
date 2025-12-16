import { useState } from "react";
import StatCard from "@/components/StatCard";
import TeamCard from "@/components/TeamCard";
import GuildCard from "@/components/GuildCard";
import ObjectiveCard from "@/components/ObjectiveCard";
import ActivityLog from "@/components/ActivityLog";
import PlayerRankingTable from "@/components/PlayerRankingTable";
import { Users, Shield, Coins, Target, Swords } from "lucide-react";

// todo: remove mock functionality
const mockStats = {
  playersOnline: 142,
  activeGuilds: 28,
  totalCoins: 158420000,
  activeObjectives: 3
};

// todo: remove mock functionality
const mockTeams = [
  { rank: 1, name: "Dragões de Fogo", points: 45800, members: 38, buffActive: true },
  { rank: 2, name: "Legião Sombria", points: 38200, members: 32, buffActive: true },
  { rank: 3, name: "Sentinelas", points: 29500, members: 27, buffActive: false }
];

// todo: remove mock functionality
const mockGuilds = [
  { name: "Cavaleiros do Nexus", team: "Dragões de Fogo", level: 5, members: 12, coins: 8450000, nexusHealth: 13000, maxNexusHealth: 13000, shieldActive: true },
  { name: "Ordem Sombria", team: "Legião Sombria", level: 4, members: 10, coins: 3200000, nexusHealth: 6500, maxNexusHealth: 9000 },
  { name: "Guardiões", team: "Sentinelas", level: 3, members: 8, coins: 890000, nexusHealth: 4200, maxNexusHealth: 6000, hasDebt: true }
];

// todo: remove mock functionality
const mockObjectives = [
  { mobName: "Ender Guardian", rarity: "lendario" as const, points: 750, location: "End Islands (x:1240, z:-890)", timeRemaining: "12:45", healthPercent: 68 },
  { mobName: "Netherite Golem", rarity: "epico" as const, points: 250, location: "Nether Fortress (x:-456, z:234)", timeRemaining: "28:12", healthPercent: 92 },
  { mobName: "Ancient Skeleton", rarity: "raro" as const, points: 50, location: "Ancient City (x:890, z:-1200)", timeRemaining: "45:30", healthPercent: 35 }
];

// todo: remove mock functionality
const mockEvents = [
  { id: "1", type: "nexus_destroyed" as const, message: 'Nexus da guilda "Fantasmas" foi destruído', timestamp: "há 5 min", details: "Atacante: Dragões de Fogo (+800 pts)" },
  { id: "2", type: "objective_complete" as const, message: "Objetivo Épico concluído: Netherite Golem", timestamp: "há 12 min", details: "Concluído por: Cavaleiros do Nexus (+250 pts)" },
  { id: "3", type: "reward_claimed" as const, message: "xKiller_Pro resgatou recompensa diária", timestamp: "há 18 min" },
  { id: "4", type: "shield_activated" as const, message: 'Escudo Nível 2 ativado em "Ordem Sombria"', timestamp: "há 25 min", details: "Duração: 48h" },
  { id: "5", type: "player_death" as const, message: "ShadowMaster eliminou TheWarrior", timestamp: "há 32 min" },
  { id: "6", type: "nexus_destroyed" as const, message: 'Nexus da guilda "Iniciantes" foi destruído', timestamp: "há 45 min", details: "Atacante: Legião Sombria (+800 pts)" }
];

// todo: remove mock functionality
const mockTopKills = [
  { id: "1", name: "xKiller_Pro", level: 105, kills: 1247, deaths: 312, points: 4675, guild: "Cavaleiros do Nexus" },
  { id: "2", name: "ShadowMaster", level: 89, kills: 1102, deaths: 445, points: 3285, guild: "Dragões de Fogo" },
  { id: "3", name: "NexusDestroyer", level: 76, kills: 987, deaths: 523, points: 2320, guild: "Legião Sombria" },
  { id: "4", name: "TheWarrior", level: 45, kills: 756, deaths: 612, points: 720, guild: "Sentinelas" },
  { id: "5", name: "NoobSlayer99", level: 32, kills: 534, deaths: 189, points: 1725, guild: "Ordem Sombria" }
];

export default function Dashboard() {
  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral do servidor Nexus</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Jogadores Online"
          value={mockStats.playersOnline}
          subtitle="de 200 slots"
          icon={Users}
          trend={{ value: 12, positive: true }}
        />
        <StatCard
          title="Guildas Ativas"
          value={mockStats.activeGuilds}
          icon={Shield}
          trend={{ value: 3, positive: true }}
        />
        <StatCard
          title="Coins em Circulação"
          value={`${(mockStats.totalCoins / 1000000).toFixed(1)}M`}
          icon={Coins}
        />
        <StatCard
          title="Objetivos Ativos"
          value={mockStats.activeObjectives}
          icon={Target}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Swords className="w-5 h-5" />
              Ranking de Times
            </h2>
            <div className="space-y-4">
              {mockTeams.map((team, i) => (
                <TeamCard key={team.name} {...team} isLeader={i === 0} />
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Objetivos Globais Ativos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockObjectives.map((obj, i) => (
                <ObjectiveCard key={i} {...obj} />
              ))}
            </div>
          </div>
        </div>

        <div>
          <ActivityLog events={mockEvents} maxHeight="500px" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PlayerRankingTable
          players={mockTopKills}
          title="Top Kills"
          sortBy="kills"
        />
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Guildas em Destaque
          </h2>
          <div className="space-y-4">
            {mockGuilds.map((guild, i) => (
              <GuildCard key={i} {...guild} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

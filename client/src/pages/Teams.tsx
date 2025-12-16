import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import TeamCard from "@/components/TeamCard";
import GuildCard from "@/components/GuildCard";
import { Sun, Moon, Users, Shield, Trophy, Zap, Settings, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Times fixos: Solar e Lunar
const teamsData = {
  solar: {
    name: "Solar",
    icon: Sun,
    color: "from-yellow-500 to-orange-500",
    points: 45800,
    members: 38,
    guilds: [
      { name: "Cavaleiros do Sol", level: 5, members: 12, coins: 8450000, nexusHealth: 13000, maxNexusHealth: 13000, shieldActive: true },
      { name: "Guardiões Solares", level: 4, members: 10, coins: 3200000, nexusHealth: 6500, maxNexusHealth: 9000 },
      { name: "Filhos da Aurora", level: 3, members: 8, coins: 890000, nexusHealth: 4200, maxNexusHealth: 6000 },
      { name: "Legião Dourada", level: 2, members: 6, coins: 320000, nexusHealth: 3800, maxNexusHealth: 4000 }
    ]
  },
  lunar: {
    name: "Lunar",
    icon: Moon,
    color: "from-purple-500 to-indigo-500",
    points: 38200,
    members: 32,
    guilds: [
      { name: "Ordem da Lua", level: 4, members: 10, coins: 4200000, nexusHealth: 8500, maxNexusHealth: 9000, shieldActive: true },
      { name: "Sentinelas Lunares", level: 3, members: 8, coins: 1890000, nexusHealth: 5200, maxNexusHealth: 6000 },
      { name: "Filhos da Noite", level: 2, members: 6, coins: 450000, nexusHealth: 3800, maxNexusHealth: 4000, hasDebt: true },
      { name: "Sombras Prateadas", level: 2, members: 5, coins: 280000, nexusHealth: 3500, maxNexusHealth: 4000 }
    ]
  }
};

// Configurações de ações de times
const defaultTeamActions = {
  canCreateGuild: true,
  canDeclareWar: true,
  canFormAlliance: false,
  maxGuilds: 6,
  buffDuration: 24,
  buffCooldown: 48,
  dailyRewardLeader: 24000,
  dailyRewardOther: 8000
};

export default function Teams() {
  const [teamActions, setTeamActions] = useState(defaultTeamActions);
  const { toast } = useToast();

  const handleSaveConfig = () => {
    toast({
      title: "Configurações Salvas",
      description: "As configurações de times foram atualizadas."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Times</h1>
        <p className="text-muted-foreground mt-1">Solar vs Lunar - Apenas 2 times fixos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(teamsData).map(([key, team], i) => (
          <Card key={key} className="overflow-hidden">
            <div className={`p-4 bg-gradient-to-r ${team.color}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <team.icon className="w-8 h-8 text-white" />
                  <div>
                    <h2 className="text-xl font-bold text-white">{team.name}</h2>
                    <p className="text-white/80 text-sm">{team.guilds.length}/6 guildas</p>
                  </div>
                </div>
                {i === 0 && (
                  <Badge className="bg-white/20 text-white border-0">
                    <Trophy className="w-3 h-3 mr-1" />
                    Líder
                  </Badge>
                )}
              </div>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold font-mono">{team.points.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Pontos</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{team.members}</p>
                  <p className="text-xs text-muted-foreground">Membros</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{team.guilds.length}</p>
                  <p className="text-xs text-muted-foreground">Guildas</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Guildas do Time
                </h3>
                <ScrollArea className="h-[200px]">
                  <div className="space-y-2">
                    {team.guilds.map((guild, gi) => (
                      <div key={gi} className="p-3 border rounded-md">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{guild.name}</span>
                          <Badge variant="secondary" className="text-xs">Nv. {guild.level}</Badge>
                        </div>
                        <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
                          <span>{guild.members} membros</span>
                          <span>{(guild.coins / 1000000).toFixed(2)}M coins</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Configurações de Times
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Permissões</h4>
            <div className="flex items-center justify-between">
              <span className="text-sm">Criar Guilda</span>
              <Switch
                checked={teamActions.canCreateGuild}
                onCheckedChange={(v) => setTeamActions({ ...teamActions, canCreateGuild: v })}
                data-testid="switch-create-guild"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Declarar Guerra</span>
              <Switch
                checked={teamActions.canDeclareWar}
                onCheckedChange={(v) => setTeamActions({ ...teamActions, canDeclareWar: v })}
                data-testid="switch-declare-war"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Formar Aliança</span>
              <Switch
                checked={teamActions.canFormAlliance}
                onCheckedChange={(v) => setTeamActions({ ...teamActions, canFormAlliance: v })}
                data-testid="switch-form-alliance"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Limites</h4>
            <div>
              <label className="text-sm mb-1 block">Máximo de Guildas</label>
              <Input
                type="number"
                value={teamActions.maxGuilds}
                onChange={(e) => setTeamActions({ ...teamActions, maxGuilds: parseInt(e.target.value) || 6 })}
                className="font-mono"
                data-testid="input-max-guilds"
              />
            </div>
            <div>
              <label className="text-sm mb-1 block">Duração do Buff (horas)</label>
              <Input
                type="number"
                value={teamActions.buffDuration}
                onChange={(e) => setTeamActions({ ...teamActions, buffDuration: parseInt(e.target.value) || 0 })}
                className="font-mono"
                data-testid="input-buff-duration"
              />
            </div>
            <div>
              <label className="text-sm mb-1 block">Cooldown do Buff (horas)</label>
              <Input
                type="number"
                value={teamActions.buffCooldown}
                onChange={(e) => setTeamActions({ ...teamActions, buffCooldown: parseInt(e.target.value) || 0 })}
                className="font-mono"
                data-testid="input-buff-cooldown"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Recompensas Diárias</h4>
            <div>
              <label className="text-sm mb-1 block">Time Líder (coins)</label>
              <Input
                type="number"
                value={teamActions.dailyRewardLeader}
                onChange={(e) => setTeamActions({ ...teamActions, dailyRewardLeader: parseInt(e.target.value) || 0 })}
                className="font-mono"
                data-testid="input-daily-leader"
              />
            </div>
            <div>
              <label className="text-sm mb-1 block">Outro Time (coins)</label>
              <Input
                type="number"
                value={teamActions.dailyRewardOther}
                onChange={(e) => setTeamActions({ ...teamActions, dailyRewardOther: parseInt(e.target.value) || 0 })}
                className="font-mono"
                data-testid="input-daily-other"
              />
            </div>
          </div>
        </div>

        <Button onClick={handleSaveConfig} className="mt-6" data-testid="button-save-team-config">
          <Save className="w-4 h-4 mr-2" />
          Salvar Configurações
        </Button>
      </Card>
    </div>
  );
}

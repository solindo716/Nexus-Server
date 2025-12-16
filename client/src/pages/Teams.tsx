import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sun, Moon, Users, Shield, Trophy, Settings, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Team, Guild, ServerSetting } from "@shared/schema";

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

  const { data: teams = [], isLoading: teamsLoading } = useQuery<Team[]>({
    queryKey: ["/api/teams"]
  });

  const { data: guilds = [] } = useQuery<Guild[]>({
    queryKey: ["/api/guilds"]
  });

  const { data: settings = [] } = useQuery<ServerSetting[]>({
    queryKey: ["/api/settings"]
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (data: typeof teamActions) => {
      await apiRequest("POST", "/api/settings", {
        category: "teams",
        key: "actions",
        value: data
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Configuracoes Salvas",
        description: "As configuracoes de times foram atualizadas."
      });
    }
  });

  const handleSaveConfig = () => {
    saveSettingsMutation.mutate(teamActions);
  };

  const solar = teams.find(t => t.name === "Solar");
  const lunar = teams.find(t => t.name === "Lunar");

  const solarGuilds = guilds.filter(g => g.teamId === solar?.id);
  const lunarGuilds = guilds.filter(g => g.teamId === lunar?.id);

  const teamsData = [
    {
      key: "solar",
      name: "Solar",
      icon: Sun,
      color: "from-yellow-500 to-orange-500",
      points: solar?.points || 0,
      teamGuilds: solarGuilds,
      isLeader: (solar?.points || 0) >= (lunar?.points || 0)
    },
    {
      key: "lunar",
      name: "Lunar",
      icon: Moon,
      color: "from-purple-500 to-indigo-500",
      points: lunar?.points || 0,
      teamGuilds: lunarGuilds,
      isLeader: (lunar?.points || 0) > (solar?.points || 0)
    }
  ];

  if (teamsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Times</h1>
        <p className="text-muted-foreground mt-1">Solar vs Lunar - Apenas 2 times fixos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teamsData.map((team) => (
          <Card key={team.key} className="overflow-hidden">
            <div className={`p-4 bg-gradient-to-r ${team.color}`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-3">
                  <team.icon className="w-8 h-8 text-white" />
                  <div>
                    <h2 className="text-xl font-bold text-white">{team.name}</h2>
                    <p className="text-white/80 text-sm">{team.teamGuilds.length}/6 guildas</p>
                  </div>
                </div>
                {team.isLeader && (
                  <Badge className="bg-white/20 text-white border-0">
                    <Trophy className="w-3 h-3 mr-1" />
                    Lider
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
                  <p className="text-2xl font-bold">{team.teamGuilds.length}</p>
                  <p className="text-xs text-muted-foreground">Guildas</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-xs text-muted-foreground">Membros</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Guildas do Time
                </h3>
                <ScrollArea className="h-[200px]">
                  {team.teamGuilds.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      Nenhuma guilda neste time
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {team.teamGuilds.map((guild) => (
                        <div key={guild.id} className="p-3 border rounded-md">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-medium text-sm">{guild.name}</span>
                            <Badge variant="secondary" className="text-xs">Nv. {guild.level}</Badge>
                          </div>
                          <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
                            <span>Nexus: {guild.nexusHealth}/{guild.maxNexusHealth}</span>
                            <span>{(guild.coins / 1000000).toFixed(2)}M coins</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Configuracoes de Times
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">Permissoes</h4>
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
              <span className="text-sm">Formar Alianca</span>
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
              <label className="text-sm mb-1 block">Maximo de Guildas</label>
              <Input
                type="number"
                value={teamActions.maxGuilds}
                onChange={(e) => setTeamActions({ ...teamActions, maxGuilds: parseInt(e.target.value) || 6 })}
                className="font-mono"
                data-testid="input-max-guilds"
              />
            </div>
            <div>
              <label className="text-sm mb-1 block">Duracao do Buff (horas)</label>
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
            <h4 className="text-sm font-medium text-muted-foreground">Recompensas Diarias</h4>
            <div>
              <label className="text-sm mb-1 block">Time Lider (coins)</label>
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

        <Button 
          onClick={handleSaveConfig} 
          className="mt-6" 
          disabled={saveSettingsMutation.isPending}
          data-testid="button-save-team-config"
        >
          {saveSettingsMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Salvar Configuracoes
        </Button>
      </Card>
    </div>
  );
}

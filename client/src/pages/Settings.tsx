import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Target, Coins, Trophy, Save, RefreshCw, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

interface ShieldLevelConfig {
  cost: number;
  maxHours: number;
}

interface NexusLevelConfig {
  health: number;
  maxMembers: number;
  upgradeCost: number;
}

interface VipMultiplierConfig {
  xp: number;
  rewards: number;
  sellSlots: number;
}

interface EconomyRewardsConfig {
  killReward: number;
  assistReward: number;
  dailyReward: number;
  weeklyVipReward: number;
  miningRewardPerBlock: number;
  objectiveCompletionMultiplier: number;
}

export default function Settings() {
  const { toast } = useToast();
  
  const [shieldLevels, setShieldLevels] = useState<Record<string, ShieldLevelConfig>>({
    "1": { cost: 1000, maxHours: 6 },
    "2": { cost: 2000, maxHours: 12 },
    "3": { cost: 3500, maxHours: 18 },
    "4": { cost: 5000, maxHours: 24 },
    "5": { cost: 7500, maxHours: 48 }
  });
  
  const [nexusLevels, setNexusLevels] = useState<Record<string, NexusLevelConfig>>({
    "1": { health: 100, maxMembers: 5, upgradeCost: 5000 },
    "2": { health: 200, maxMembers: 10, upgradeCost: 15000 },
    "3": { health: 350, maxMembers: 15, upgradeCost: 35000 },
    "4": { health: 500, maxMembers: 20, upgradeCost: 75000 },
    "5": { health: 750, maxMembers: 30, upgradeCost: 0 }
  });
  
  const [placementTimer, setPlacementTimer] = useState(30);
  
  const [vipMultipliers, setVipMultipliers] = useState<Record<string, VipMultiplierConfig>>({
    "Guerreiro": { xp: 1.2, rewards: 1.2, sellSlots: 2 },
    "Lorde": { xp: 1.5, rewards: 1.3, sellSlots: 4 },
    "Mago": { xp: 1.8, rewards: 1.8, sellSlots: 6 }
  });
  
  const [economyRewards, setEconomyRewards] = useState<EconomyRewardsConfig>({
    killReward: 50,
    assistReward: 25,
    dailyReward: 100,
    weeklyVipReward: 500,
    miningRewardPerBlock: 1,
    objectiveCompletionMultiplier: 1.0
  });

  const { data: shieldConfig, isLoading: loadingShield } = useQuery<Record<string, any>>({
    queryKey: ['/api/config/shield']
  });

  const { data: nexusConfig, isLoading: loadingNexus } = useQuery<Record<string, any>>({
    queryKey: ['/api/config/nexus']
  });

  const { data: vipConfig, isLoading: loadingVip } = useQuery<Record<string, any>>({
    queryKey: ['/api/config/vip']
  });

  const { data: economyConfig, isLoading: loadingEconomy } = useQuery<Record<string, any>>({
    queryKey: ['/api/config/economy']
  });

  useEffect(() => {
    if (shieldConfig?.levels) {
      setShieldLevels(shieldConfig.levels);
    }
  }, [shieldConfig]);

  useEffect(() => {
    if (nexusConfig?.levels) {
      setNexusLevels(nexusConfig.levels);
    }
    if (nexusConfig?.placementTimer?.minutes) {
      setPlacementTimer(nexusConfig.placementTimer.minutes);
    }
  }, [nexusConfig]);

  useEffect(() => {
    if (vipConfig?.multipliers) {
      setVipMultipliers(vipConfig.multipliers);
    }
  }, [vipConfig]);

  useEffect(() => {
    if (economyConfig?.rewards) {
      setEconomyRewards(economyConfig.rewards);
    }
  }, [economyConfig]);

  const saveConfigMutation = useMutation({
    mutationFn: async ({ category, key, value }: { category: string; key: string; value: any }) => {
      const response = await fetch(`/api/config/${category}/${key}`, {
        method: 'PUT',
        body: JSON.stringify(value),
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to save');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/config'] });
    }
  });

  const handleSaveAll = async () => {
    try {
      await Promise.all([
        saveConfigMutation.mutateAsync({ category: 'shield', key: 'levels', value: shieldLevels }),
        saveConfigMutation.mutateAsync({ category: 'nexus', key: 'levels', value: nexusLevels }),
        saveConfigMutation.mutateAsync({ category: 'nexus', key: 'placementTimer', value: { minutes: placementTimer } }),
        saveConfigMutation.mutateAsync({ category: 'vip', key: 'multipliers', value: vipMultipliers }),
        saveConfigMutation.mutateAsync({ category: 'economy', key: 'rewards', value: economyRewards })
      ]);
      
      toast({
        title: "Configuracoes Salvas",
        description: "Todas as configuracoes foram atualizadas com sucesso."
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao salvar configuracoes.",
        variant: "destructive"
      });
    }
  };

  const handleReset = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/config'] });
    toast({
      title: "Configuracoes Recarregadas",
      description: "As configuracoes foram recarregadas do servidor."
    });
  };

  const isLoading = loadingShield || loadingNexus || loadingVip || loadingEconomy;

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Configuracoes</h1>
          <p className="text-muted-foreground mt-1">Ajustes do servidor Nexus - sincronizado com o plugin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-settings">
            <RefreshCw className="w-4 h-4 mr-2" />
            Recarregar
          </Button>
          <Button onClick={handleSaveAll} disabled={saveConfigMutation.isPending} data-testid="button-save-settings">
            {saveConfigMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Salvar Tudo
          </Button>
        </div>
      </div>

      <Tabs defaultValue="shield" className="space-y-6">
        <TabsList className="flex flex-wrap gap-1">
          <TabsTrigger value="shield" data-testid="tab-settings-shield">
            <Shield className="w-4 h-4 mr-2" />
            Escudo
          </TabsTrigger>
          <TabsTrigger value="nexus" data-testid="tab-settings-nexus">
            <Target className="w-4 h-4 mr-2" />
            Nexus
          </TabsTrigger>
          <TabsTrigger value="vip" data-testid="tab-settings-vip">
            <Trophy className="w-4 h-4 mr-2" />
            VIP
          </TabsTrigger>
          <TabsTrigger value="economy" data-testid="tab-settings-economy">
            <Coins className="w-4 h-4 mr-2" />
            Economia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="shield" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Custo do Escudo por Nivel do Nexus</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Define o custo em coins para ativar o escudo baseado no nivel do Nexus da guilda
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(level => (
                <div key={level} className="space-y-3 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-center">Nivel {level}</h4>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Custo (coins)</label>
                    <Input
                      type="number"
                      value={shieldLevels[String(level)]?.cost || 0}
                      onChange={(e) => setShieldLevels({
                        ...shieldLevels,
                        [String(level)]: { 
                          ...shieldLevels[String(level)], 
                          cost: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-shield-cost-${level}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Max Horas</label>
                    <Input
                      type="number"
                      value={shieldLevels[String(level)]?.maxHours || 0}
                      onChange={(e) => setShieldLevels({
                        ...shieldLevels,
                        [String(level)]: { 
                          ...shieldLevels[String(level)], 
                          maxHours: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-shield-hours-${level}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="nexus" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Configuracoes do Nexus por Nivel</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(level => (
                <div key={level} className="space-y-3 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-center">Nivel {level}</h4>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Vida</label>
                    <Input
                      type="number"
                      value={nexusLevels[String(level)]?.health || 0}
                      onChange={(e) => setNexusLevels({
                        ...nexusLevels,
                        [String(level)]: { 
                          ...nexusLevels[String(level)], 
                          health: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-nexus-health-${level}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Max Membros</label>
                    <Input
                      type="number"
                      value={nexusLevels[String(level)]?.maxMembers || 0}
                      onChange={(e) => setNexusLevels({
                        ...nexusLevels,
                        [String(level)]: { 
                          ...nexusLevels[String(level)], 
                          maxMembers: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-nexus-members-${level}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Custo Upgrade</label>
                    <Input
                      type="number"
                      value={nexusLevels[String(level)]?.upgradeCost || 0}
                      onChange={(e) => setNexusLevels({
                        ...nexusLevels,
                        [String(level)]: { 
                          ...nexusLevels[String(level)], 
                          upgradeCost: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-nexus-upgrade-${level}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Timer de Posicionamento</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Tempo em minutos que o lider tem para posicionar o Nexus apos criar a guilda
            </p>
            <div className="max-w-xs">
              <label className="text-sm font-medium mb-2 block">Minutos</label>
              <Input
                type="number"
                value={placementTimer}
                onChange={(e) => setPlacementTimer(parseInt(e.target.value) || 30)}
                className="font-mono"
                data-testid="input-placement-timer"
              />
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="vip" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Multiplicadores VIP</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {["Guerreiro", "Lorde", "Mago"].map(tier => (
                <div key={tier} className="space-y-3 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-center">{tier}</h4>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Multiplicador XP</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={vipMultipliers[tier]?.xp || 1}
                      onChange={(e) => setVipMultipliers({
                        ...vipMultipliers,
                        [tier]: { 
                          ...vipMultipliers[tier], 
                          xp: parseFloat(e.target.value) || 1 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-vip-xp-${tier.toLowerCase()}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Multiplicador Recompensas</label>
                    <Input
                      type="number"
                      step="0.1"
                      value={vipMultipliers[tier]?.rewards || 1}
                      onChange={(e) => setVipMultipliers({
                        ...vipMultipliers,
                        [tier]: { 
                          ...vipMultipliers[tier], 
                          rewards: parseFloat(e.target.value) || 1 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-vip-rewards-${tier.toLowerCase()}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Slots de Venda Extra</label>
                    <Input
                      type="number"
                      value={vipMultipliers[tier]?.sellSlots || 0}
                      onChange={(e) => setVipMultipliers({
                        ...vipMultipliers,
                        [tier]: { 
                          ...vipMultipliers[tier], 
                          sellSlots: parseInt(e.target.value) || 0 
                        }
                      })}
                      className="font-mono"
                      data-testid={`input-vip-slots-${tier.toLowerCase()}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="economy" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Recompensas de Economia</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Valores usados pelo EssentialsX/Vault para recompensas in-game
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Recompensa por Kill</label>
                <Input
                  type="number"
                  value={economyRewards.killReward}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    killReward: parseInt(e.target.value) || 0
                  })}
                  className="font-mono"
                  data-testid="input-kill-reward"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Recompensa por Assist</label>
                <Input
                  type="number"
                  value={economyRewards.assistReward}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    assistReward: parseInt(e.target.value) || 0
                  })}
                  className="font-mono"
                  data-testid="input-assist-reward"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Recompensa Diaria</label>
                <Input
                  type="number"
                  value={economyRewards.dailyReward}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    dailyReward: parseInt(e.target.value) || 0
                  })}
                  className="font-mono"
                  data-testid="input-daily-reward"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Recompensa Semanal VIP</label>
                <Input
                  type="number"
                  value={economyRewards.weeklyVipReward}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    weeklyVipReward: parseInt(e.target.value) || 0
                  })}
                  className="font-mono"
                  data-testid="input-weekly-vip-reward"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Coins por Bloco Minerado</label>
                <Input
                  type="number"
                  value={economyRewards.miningRewardPerBlock}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    miningRewardPerBlock: parseInt(e.target.value) || 0
                  })}
                  className="font-mono"
                  data-testid="input-mining-reward"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Multiplicador Objetivo</label>
                <Input
                  type="number"
                  step="0.1"
                  value={economyRewards.objectiveCompletionMultiplier}
                  onChange={(e) => setEconomyRewards({
                    ...economyRewards,
                    objectiveCompletionMultiplier: parseFloat(e.target.value) || 1
                  })}
                  className="font-mono"
                  data-testid="input-objective-multiplier"
                />
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

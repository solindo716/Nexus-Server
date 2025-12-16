import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings as SettingsIcon, Shield, Target, Coins, Trophy, Save, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();

  // todo: remove mock functionality
  const [settings, setSettings] = useState({
    nexus: {
      level1Health: 2500,
      level2Health: 4000,
      level3Health: 6000,
      level4Health: 9000,
      level5Health: 13000,
      pointsLost: 800,
      pointsGained: 800,
      coinsLostPercent: 30,
      levelsLost: 2
    },
    objectives: {
      rareChance: 65,
      epicChance: 30,
      legendaryChance: 5,
      rarePoints: 50,
      epicPoints: 250,
      legendaryPoints: 750,
      spawnInterval: 30
    },
    rewards: {
      leaderDailyCoins: 24000,
      normalDailyCoins: 8000,
      top1Bonus: 45000,
      top2Bonus: 20000,
      top3Bonus: 5000,
      killPoints: 5,
      deathPoints: -5,
      nexusDamageXp: 3
    },
    xp: {
      baseXp: 1000,
      onlineXpPerHour: 300,
      miningXp: 2,
      killXp: 2500
    }
  });

  const handleSave = () => {
    toast({
      title: "Configurações Salvas",
      description: "Todas as configurações foram atualizadas com sucesso."
    });
  };

  const handleReset = () => {
    toast({
      title: "Configurações Resetadas",
      description: "As configurações foram restauradas para os valores padrão."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Configurações</h1>
          <p className="text-muted-foreground mt-1">Ajustes do servidor Nexus</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-settings">
            <RefreshCw className="w-4 h-4 mr-2" />
            Resetar
          </Button>
          <Button onClick={handleSave} data-testid="button-save-settings">
            <Save className="w-4 h-4 mr-2" />
            Salvar Tudo
          </Button>
        </div>
      </div>

      <Tabs defaultValue="nexus" className="space-y-6">
        <TabsList>
          <TabsTrigger value="nexus" data-testid="tab-settings-nexus">
            <Shield className="w-4 h-4 mr-2" />
            Nexus
          </TabsTrigger>
          <TabsTrigger value="objectives" data-testid="tab-settings-objectives">
            <Target className="w-4 h-4 mr-2" />
            Objetivos
          </TabsTrigger>
          <TabsTrigger value="rewards" data-testid="tab-settings-rewards">
            <Trophy className="w-4 h-4 mr-2" />
            Recompensas
          </TabsTrigger>
          <TabsTrigger value="xp" data-testid="tab-settings-xp">
            <Coins className="w-4 h-4 mr-2" />
            XP
          </TabsTrigger>
        </TabsList>

        <TabsContent value="nexus" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Vida do Nexus por Nível</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(level => (
                <div key={level}>
                  <label className="text-sm font-medium mb-2 block">Nível {level}</label>
                  <Input
                    type="number"
                    value={settings.nexus[`level${level}Health` as keyof typeof settings.nexus]}
                    onChange={(e) => setSettings({
                      ...settings,
                      nexus: { ...settings.nexus, [`level${level}Health`]: parseInt(e.target.value) || 0 }
                    })}
                    className="font-mono"
                    data-testid={`input-nexus-health-${level}`}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Consequências da Destruição</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Pontos Perdidos</label>
                <Input
                  type="number"
                  value={settings.nexus.pointsLost}
                  onChange={(e) => setSettings({
                    ...settings,
                    nexus: { ...settings.nexus, pointsLost: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-nexus-points-lost"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Pontos Ganhos</label>
                <Input
                  type="number"
                  value={settings.nexus.pointsGained}
                  onChange={(e) => setSettings({
                    ...settings,
                    nexus: { ...settings.nexus, pointsGained: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-nexus-points-gained"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">% Coins Perdidos</label>
                <Input
                  type="number"
                  value={settings.nexus.coinsLostPercent}
                  onChange={(e) => setSettings({
                    ...settings,
                    nexus: { ...settings.nexus, coinsLostPercent: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-nexus-coins-lost"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Níveis Perdidos</label>
                <Input
                  type="number"
                  value={settings.nexus.levelsLost}
                  onChange={(e) => setSettings({
                    ...settings,
                    nexus: { ...settings.nexus, levelsLost: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-nexus-levels-lost"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="objectives" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Probabilidades de Raridade (%)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Raro</label>
                <Input
                  type="number"
                  value={settings.objectives.rareChance}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, rareChance: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-rare-chance"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Épico</label>
                <Input
                  type="number"
                  value={settings.objectives.epicChance}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, epicChance: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-epic-chance"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Lendário</label>
                <Input
                  type="number"
                  value={settings.objectives.legendaryChance}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, legendaryChance: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-legendary-chance"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Pontos por Raridade</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Raro</label>
                <Input
                  type="number"
                  value={settings.objectives.rarePoints}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, rarePoints: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-rare-points"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Épico</label>
                <Input
                  type="number"
                  value={settings.objectives.epicPoints}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, epicPoints: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-epic-points"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Lendário</label>
                <Input
                  type="number"
                  value={settings.objectives.legendaryPoints}
                  onChange={(e) => setSettings({
                    ...settings,
                    objectives: { ...settings.objectives, legendaryPoints: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-legendary-points"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Recompensas Diárias</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Time Líder (coins)</label>
                <Input
                  type="number"
                  value={settings.rewards.leaderDailyCoins}
                  onChange={(e) => setSettings({
                    ...settings,
                    rewards: { ...settings.rewards, leaderDailyCoins: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-leader-daily"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Outros Times (coins)</label>
                <Input
                  type="number"
                  value={settings.rewards.normalDailyCoins}
                  onChange={(e) => setSettings({
                    ...settings,
                    rewards: { ...settings.rewards, normalDailyCoins: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-normal-daily"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Bônus Top 3</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">1º Lugar</label>
                <Input
                  type="number"
                  value={settings.rewards.top1Bonus}
                  onChange={(e) => setSettings({
                    ...settings,
                    rewards: { ...settings.rewards, top1Bonus: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-top1-bonus"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">2º Lugar</label>
                <Input
                  type="number"
                  value={settings.rewards.top2Bonus}
                  onChange={(e) => setSettings({
                    ...settings,
                    rewards: { ...settings.rewards, top2Bonus: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-top2-bonus"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">3º Lugar</label>
                <Input
                  type="number"
                  value={settings.rewards.top3Bonus}
                  onChange={(e) => setSettings({
                    ...settings,
                    rewards: { ...settings.rewards, top3Bonus: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-top3-bonus"
                />
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="xp" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Sistema de XP</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">XP Base (Nível 1)</label>
                <Input
                  type="number"
                  value={settings.xp.baseXp}
                  onChange={(e) => setSettings({
                    ...settings,
                    xp: { ...settings.xp, baseXp: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-base-xp"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">XP por Hora Online</label>
                <Input
                  type="number"
                  value={settings.xp.onlineXpPerHour}
                  onChange={(e) => setSettings({
                    ...settings,
                    xp: { ...settings.xp, onlineXpPerHour: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-online-xp"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">XP por Mineração</label>
                <Input
                  type="number"
                  value={settings.xp.miningXp}
                  onChange={(e) => setSettings({
                    ...settings,
                    xp: { ...settings.xp, miningXp: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-mining-xp"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">XP por Kill</label>
                <Input
                  type="number"
                  value={settings.xp.killXp}
                  onChange={(e) => setSettings({
                    ...settings,
                    xp: { ...settings.xp, killXp: parseInt(e.target.value) || 0 }
                  })}
                  className="font-mono"
                  data-testid="input-kill-xp"
                />
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

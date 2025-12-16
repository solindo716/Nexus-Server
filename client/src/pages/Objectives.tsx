import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ObjectiveCard from "@/components/ObjectiveCard";
import StatCard from "@/components/StatCard";
import { Target, Skull, Trophy, Plus, RefreshCw, Sun, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Bosses do mod Cataclysm
const cataclysmBosses = [
  { name: "Ender Guardian", rarity: "lendario", description: "Boss do End" },
  { name: "Netherite Monstrosity", rarity: "epico", description: "Boss do Nether" },
  { name: "The Leviathan", rarity: "lendario", description: "Boss dos oceanos" },
  { name: "The Harbinger", rarity: "lendario", description: "Boss dimensional" },
  { name: "Ignis", rarity: "epico", description: "Elemental de fogo" },
  { name: "Ancient Remnant", rarity: "raro", description: "Construto antigo" },
  { name: "Ender Golem", rarity: "raro", description: "Golem do End" },
  { name: "Deeplings", rarity: "raro", description: "Criaturas das profundezas" }
];

// todo: remove mock functionality
const mockActiveObjectives = [
  { id: "1", mobName: "Ender Guardian", rarity: "lendario" as const, points: 750, location: "End Islands (x:1240, z:-890)", timeRemaining: "12:45", healthPercent: 68 },
  { id: "2", mobName: "Netherite Monstrosity", rarity: "epico" as const, points: 250, location: "Nether Fortress (x:-456, z:234)", timeRemaining: "28:12", healthPercent: 92 },
  { id: "3", mobName: "The Leviathan", rarity: "lendario" as const, points: 750, location: "Deep Ocean (x:890, z:-1200)", timeRemaining: "45:30", healthPercent: 35 }
];

// todo: remove mock functionality
const mockCompletedObjectives = [
  { id: "c1", mobName: "The Harbinger", rarity: "lendario" as const, points: 750, completedBy: "Cavaleiros do Sol", team: "Solar", completedAt: "2024-12-16 14:28" },
  { id: "c2", mobName: "Ignis", rarity: "epico" as const, points: 250, completedBy: "Ordem da Lua", team: "Lunar", completedAt: "2024-12-16 12:15" },
  { id: "c3", mobName: "The Leviathan", rarity: "lendario" as const, points: 750, completedBy: "Guardiões Solares", team: "Solar", completedAt: "2024-12-15 22:45" },
  { id: "c4", mobName: "Ancient Remnant", rarity: "raro" as const, points: 50, completedBy: "Filhos da Noite", team: "Lunar", completedAt: "2024-12-15 18:30" },
  { id: "c5", mobName: "Netherite Monstrosity", rarity: "epico" as const, points: 250, completedBy: "Cavaleiros do Sol", team: "Solar", completedAt: "2024-12-15 15:00" }
];

// todo: remove mock functionality
const mockStats = {
  activeObjectives: 3,
  completedToday: 5,
  totalPoints: 2050,
  legendaryCompleted: 2
};

export default function Objectives() {
  const { toast } = useToast();

  const getRarityBadge = (rarity: string) => {
    const styles = {
      lendario: "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0",
      epico: "bg-purple-500 text-white border-0",
      raro: "bg-blue-500 text-white border-0"
    };
    const labels = {
      lendario: "Lendário",
      epico: "Épico",
      raro: "Raro"
    };
    return (
      <Badge className={`${styles[rarity as keyof typeof styles]} text-xs`}>
        {labels[rarity as keyof typeof labels]}
      </Badge>
    );
  };

  const handleForceSpawn = () => {
    toast({
      title: "Objetivo Gerado",
      description: "Um novo boss do Cataclysm foi gerado no mundo."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Objetivos Globais</h1>
          <p className="text-muted-foreground mt-1">Bosses do mod Cataclysm</p>
        </div>
        <Button onClick={handleForceSpawn} data-testid="button-force-spawn">
          <Plus className="w-4 h-4 mr-2" />
          Forçar Spawn
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Objetivos Ativos"
          value={mockStats.activeObjectives}
          icon={Target}
        />
        <StatCard
          title="Concluídos Hoje"
          value={mockStats.completedToday}
          icon={Trophy}
        />
        <StatCard
          title="Pontos Distribuídos"
          value={mockStats.totalPoints.toLocaleString()}
          icon={Skull}
        />
        <StatCard
          title="Lendários Concluídos"
          value={mockStats.legendaryCompleted}
          icon={Target}
        />
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active" data-testid="tab-active-objectives">
            Ativos ({mockActiveObjectives.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-objectives">
            Histórico
          </TabsTrigger>
          <TabsTrigger value="bosses" data-testid="tab-cataclysm-bosses">
            Bosses do Cataclysm
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockActiveObjectives.map((obj) => (
              <ObjectiveCard key={obj.id} {...obj} />
            ))}
          </div>

          {mockActiveObjectives.length === 0 && (
            <Card className="p-12 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">Nenhum Objetivo Ativo</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Clique no botão acima para forçar o spawn de um boss do Cataclysm.
              </p>
              <Button onClick={handleForceSpawn}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Gerar Objetivo
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card className="overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="font-semibold flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Objetivos Concluídos
              </h2>
            </div>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Boss</TableHead>
                    <TableHead>Raridade</TableHead>
                    <TableHead>Pontos</TableHead>
                    <TableHead>Concluído Por</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Data/Hora</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockCompletedObjectives.map((obj) => (
                    <TableRow key={obj.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Skull className="w-4 h-4 text-destructive" />
                          <span className="font-medium">{obj.mobName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getRarityBadge(obj.rarity)}</TableCell>
                      <TableCell className="font-mono text-primary font-medium">
                        +{obj.points}
                      </TableCell>
                      <TableCell>{obj.completedBy}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={obj.team === "Solar" ? "bg-yellow-500/20 text-yellow-600" : "bg-purple-500/20 text-purple-600"}>
                          {obj.team === "Solar" ? <Sun className="w-3 h-3 mr-1" /> : <Moon className="w-3 h-3 mr-1" />}
                          {obj.team}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground text-sm">
                        {obj.completedAt}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="bosses" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Skull className="w-5 h-5" />
              Lista de Bosses do Mod Cataclysm
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cataclysmBosses.map((boss, i) => (
                <div key={i} className="p-4 border rounded-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{boss.name}</span>
                    {getRarityBadge(boss.rarity)}
                  </div>
                  <p className="text-xs text-muted-foreground">{boss.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatCard from "@/components/StatCard";
import { Target, Skull, Trophy, Plus, RefreshCw, Sun, Moon, Clock, MapPin, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Objective, Guild } from "@shared/schema";

const cataclysmBosses = [
  { name: "Ender Guardian", rarity: "raro", description: "Boss do End", points: 50 },
  { name: "Netherite Monstrosity", rarity: "epico", description: "Boss do Nether", points: 250 },
  { name: "The Leviathan", rarity: "lendario", description: "Boss dos oceanos", points: 750 },
  { name: "The Harbinger", rarity: "lendario", description: "Boss dimensional", points: 750 },
  { name: "Ignis", rarity: "epico", description: "Elemental de fogo", points: 250 },
  { name: "Ancient Remnant", rarity: "epico", description: "Construto antigo", points: 250 },
  { name: "Ender Golem", rarity: "raro", description: "Golem do End", points: 50 },
  { name: "Deeplings", rarity: "raro", description: "Criaturas das profundezas", points: 50 }
];

function useCountdown(targetDate: Date | null): string {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft("");
      return;
    }

    const calculateTimeLeft = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft("Expirado");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeLeft(`${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);
      } else {
        setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

function ObjectiveWithTimer({ objective }: { objective: Objective }) {
  const despawnDate = objective.despawnAt ? new Date(objective.despawnAt) : null;
  const timeRemaining = useCountdown(despawnDate);

  const getRarityStyle = () => {
    switch (objective.rarity) {
      case "lendario":
        return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0";
      case "epico":
        return "bg-purple-500 text-white border-0";
      default:
        return "bg-blue-500 text-white border-0";
    }
  };

  const getRarityLabel = () => {
    switch (objective.rarity) {
      case "lendario": return "Lendario";
      case "epico": return "Epico";
      default: return "Raro";
    }
  };

  const location = `${objective.dimension} (x:${objective.locationX}, z:${objective.locationZ})`;

  return (
    <Card className="p-4 overflow-hidden" data-testid={`card-objective-${objective.id}`}>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-md bg-destructive/10">
            <Skull className="w-5 h-5 text-destructive" />
          </div>
          <div className="min-w-0">
            <h4 className="font-semibold truncate">{objective.mobName}</h4>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {location}
            </p>
          </div>
        </div>
        <Badge className={getRarityStyle()}>
          {getRarityLabel()}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div 
            className="h-full rounded-full bg-red-500 transition-all"
            style={{ width: `${objective.healthPercent}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between gap-4 text-sm flex-wrap">
          <span className="font-mono text-primary font-medium">+{objective.points} pts</span>
          {timeRemaining && (
            <span className={`flex items-center gap-1 ${timeRemaining === "Expirado" ? "text-destructive" : "text-muted-foreground"}`} data-testid={`timer-objective-${objective.id}`}>
              <Clock className="w-3 h-3" />
              {timeRemaining}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function Objectives() {
  const { toast } = useToast();

  const { data: activeObjectives = [], isLoading: objectivesLoading } = useQuery<Objective[]>({
    queryKey: ["/api/objectives/active"],
    refetchInterval: 30000
  });

  const { data: completedObjectives = [] } = useQuery<Objective[]>({
    queryKey: ["/api/objectives/completed"]
  });

  const { data: guilds = [] } = useQuery<Guild[]>({
    queryKey: ["/api/guilds"]
  });

  const spawnMutation = useMutation({
    mutationFn: async () => {
      const randomBoss = cataclysmBosses[Math.floor(Math.random() * cataclysmBosses.length)];
      const despawnAt = new Date();
      despawnAt.setHours(despawnAt.getHours() + 1);
      
      return apiRequest("/api/objectives", "POST", {
        mobName: randomBoss.name,
        rarity: randomBoss.rarity,
        points: randomBoss.points,
        locationX: Math.floor(Math.random() * 2000) - 1000,
        locationY: 64,
        locationZ: Math.floor(Math.random() * 2000) - 1000,
        dimension: ["overworld", "nether", "end"][Math.floor(Math.random() * 3)],
        healthPercent: 100,
        active: true,
        despawnAt: despawnAt.toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/objectives/active"] });
      toast({
        title: "Objetivo Gerado",
        description: "Um novo boss do Cataclysm foi gerado no mundo."
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao gerar objetivo.",
        variant: "destructive"
      });
    }
  });

  const stats = {
    activeObjectives: activeObjectives.length,
    completedToday: completedObjectives.filter(o => {
      if (!o.completedAt) return false;
      const today = new Date();
      const completed = new Date(o.completedAt);
      return completed.toDateString() === today.toDateString();
    }).length,
    totalPoints: completedObjectives.reduce((sum, o) => sum + o.points, 0),
    legendaryCompleted: completedObjectives.filter(o => o.rarity === "lendario").length
  };

  const getRarityBadge = (rarity: string) => {
    const styles: Record<string, string> = {
      lendario: "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0",
      epico: "bg-purple-500 text-white border-0",
      raro: "bg-blue-500 text-white border-0"
    };
    const labels: Record<string, string> = {
      lendario: "Lendario",
      epico: "Epico",
      raro: "Raro"
    };
    return (
      <Badge className={`${styles[rarity]} text-xs`}>
        {labels[rarity]}
      </Badge>
    );
  };

  const getGuildName = (guildId: string | null) => {
    if (!guildId) return "Desconhecido";
    const guild = guilds.find(g => g.id === guildId);
    return guild?.name || "Desconhecido";
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleString("pt-BR", { 
      day: "2-digit", 
      month: "2-digit", 
      year: "numeric", 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  if (objectivesLoading) {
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
          <h1 className="text-3xl font-bold">Objetivos Globais</h1>
          <p className="text-muted-foreground mt-1">Bosses do mod Cataclysm</p>
        </div>
        <Button 
          onClick={() => spawnMutation.mutate()} 
          disabled={spawnMutation.isPending}
          data-testid="button-force-spawn"
        >
          {spawnMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          Forcar Spawn
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Objetivos Ativos"
          value={stats.activeObjectives}
          icon={Target}
        />
        <StatCard
          title="Concluidos Hoje"
          value={stats.completedToday}
          icon={Trophy}
        />
        <StatCard
          title="Pontos Distribuidos"
          value={stats.totalPoints.toLocaleString()}
          icon={Skull}
        />
        <StatCard
          title="Lendarios Concluidos"
          value={stats.legendaryCompleted}
          icon={Target}
        />
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active" data-testid="tab-active-objectives">
            Ativos ({activeObjectives.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-objectives">
            Historico
          </TabsTrigger>
          <TabsTrigger value="bosses" data-testid="tab-cataclysm-bosses">
            Bosses do Cataclysm
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeObjectives.map((obj) => (
              <ObjectiveWithTimer key={obj.id} objective={obj} />
            ))}
          </div>

          {activeObjectives.length === 0 && (
            <Card className="p-12 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">Nenhum Objetivo Ativo</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Clique no botao acima para forcar o spawn de um boss do Cataclysm.
              </p>
              <Button onClick={() => spawnMutation.mutate()} disabled={spawnMutation.isPending}>
                {spawnMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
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
                Objetivos Concluidos
              </h2>
            </div>
            <ScrollArea className="h-[500px]">
              {completedObjectives.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  Nenhum objetivo concluido ainda
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Boss</TableHead>
                      <TableHead>Raridade</TableHead>
                      <TableHead>Pontos</TableHead>
                      <TableHead>Concluido Por</TableHead>
                      <TableHead className="text-right">Data/Hora</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedObjectives.map((obj) => (
                      <TableRow key={obj.id} data-testid={`row-completed-${obj.id}`}>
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
                        <TableCell>{getGuildName(obj.completedByGuildId)}</TableCell>
                        <TableCell className="text-right text-muted-foreground text-sm">
                          {formatDate(obj.completedAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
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
                <div key={i} className="p-4 border rounded-md" data-testid={`card-boss-${i}`}>
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <span className="font-medium">{boss.name}</span>
                    {getRarityBadge(boss.rarity)}
                  </div>
                  <p className="text-xs text-muted-foreground">{boss.description}</p>
                  <p className="text-xs font-mono text-primary mt-1">+{boss.points} pts</p>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

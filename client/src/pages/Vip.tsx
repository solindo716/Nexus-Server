import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import VipCard from "@/components/VipCard";
import StatCard from "@/components/StatCard";
import { Crown, Search, UserPlus, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Player, VipBenefit } from "@shared/schema";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface VipStats {
  totalVips: number;
  guerreiros: number;
  lordes: number;
  magos: number;
  monthlyRevenue: number;
}

export default function Vip() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTier, setFilterTier] = useState<string>("all");
  const [newVipPlayer, setNewVipPlayer] = useState("");
  const [newVipTier, setNewVipTier] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: vipStats, isLoading: statsLoading } = useQuery<VipStats>({
    queryKey: ['/api/vip-stats']
  });

  const { data: vipPlayers = [], isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ['/api/vip-players']
  });

  const { data: allPlayers = [] } = useQuery<Player[]>({
    queryKey: ['/api/players']
  });

  const { data: benefits = [] } = useQuery<VipBenefit[]>({
    queryKey: ['/api/vip-benefits']
  });

  const assignVipMutation = useMutation({
    mutationFn: async ({ playerId, tier }: { playerId: string; tier: string }) => {
      return apiRequest('POST', `/api/players/${playerId}/vip`, { tier, durationDays: 30 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vip-players'] });
      queryClient.invalidateQueries({ queryKey: ['/api/vip-stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/players'] });
      toast({
        title: "VIP Atribuído",
        description: `VIP ${newVipTier} atribuído com sucesso.`
      });
      setNewVipPlayer("");
      setNewVipTier("");
      setDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atribuir VIP.",
        variant: "destructive"
      });
    }
  });

  const removeVipMutation = useMutation({
    mutationFn: async (playerId: string) => {
      return apiRequest('DELETE', `/api/players/${playerId}/vip`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vip-players'] });
      queryClient.invalidateQueries({ queryKey: ['/api/vip-stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/players'] });
      toast({
        title: "VIP Removido",
        description: "O VIP do jogador foi removido."
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao remover VIP.",
        variant: "destructive"
      });
    }
  });

  const filteredPlayers = vipPlayers.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = filterTier === "all" || player.vipTier?.toLowerCase() === filterTier.toLowerCase();
    return matchesSearch && matchesTier;
  });

  const nonVipPlayers = allPlayers.filter(p => !p.vipTier);

  const getTierBadge = (tier: string | null) => {
    if (!tier) return null;
    const tierLower = tier.toLowerCase();
    const colors: Record<string, string> = {
      guerreiro: "bg-green-500 dark:bg-green-600 text-white border-0",
      lorde: "bg-blue-500 dark:bg-blue-600 text-white border-0",
      mago: "bg-purple-500 dark:bg-purple-600 text-white border-0"
    };
    return (
      <Badge className={`${colors[tierLower] || ''} text-xs`}>
        <Crown className="w-3 h-3 mr-1" />
        {tier}
      </Badge>
    );
  };

  const handleAssignVip = () => {
    if (!newVipPlayer || !newVipTier) {
      toast({
        title: "Erro",
        description: "Selecione o jogador e o tier.",
        variant: "destructive"
      });
      return;
    }
    assignVipMutation.mutate({ playerId: newVipPlayer, tier: newVipTier });
  };

  const handleRemoveVip = (playerId: string) => {
    removeVipMutation.mutate(playerId);
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return format(new Date(date), "dd/MM/yyyy", { locale: ptBR });
  };

  const getBenefitsForTier = (tier: string) => {
    return benefits.filter(b => b.tier.toLowerCase() === tier.toLowerCase() && b.active);
  };

  if (statsLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Gerenciamento VIP</h1>
          <p className="text-muted-foreground mt-1">Administração de benefícios VIP</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-vip">
              <UserPlus className="w-4 h-4 mr-2" />
              Adicionar VIP
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Atribuir VIP a Jogador</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Jogador</label>
                <Select value={newVipPlayer} onValueChange={setNewVipPlayer}>
                  <SelectTrigger data-testid="select-vip-player">
                    <SelectValue placeholder="Selecione o jogador" />
                  </SelectTrigger>
                  <SelectContent>
                    {nonVipPlayers.map(player => (
                      <SelectItem key={player.id} value={player.id}>
                        {player.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Tier VIP</label>
                <Select value={newVipTier} onValueChange={setNewVipTier}>
                  <SelectTrigger data-testid="select-vip-tier">
                    <SelectValue placeholder="Selecione o tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Guerreiro">VIP Guerreiro</SelectItem>
                    <SelectItem value="Lorde">VIP Lorde</SelectItem>
                    <SelectItem value="Mago">VIP Mago</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                className="w-full" 
                onClick={handleAssignVip} 
                disabled={assignVipMutation.isPending}
                data-testid="button-confirm-vip"
              >
                {assignVipMutation.isPending ? "Atribuindo..." : "Atribuir VIP"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total VIPs"
          value={vipStats?.totalVips || 0}
          icon={Crown}
        />
        <StatCard
          title="VIP Guerreiro"
          value={vipStats?.guerreiros || 0}
          icon={Users}
        />
        <StatCard
          title="VIP Lorde"
          value={vipStats?.lordes || 0}
          icon={Users}
        />
        <StatCard
          title="VIP Mago"
          value={vipStats?.magos || 0}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <VipCard
          tier="guerreiro"
          playerCount={vipStats?.guerreiros || 0}
          benefits={getBenefitsForTier("Guerreiro").map(b => b.benefit)}
        />
        <VipCard
          tier="lorde"
          playerCount={vipStats?.lordes || 0}
          benefits={getBenefitsForTier("Lorde").map(b => b.benefit)}
        />
        <VipCard
          tier="mago"
          playerCount={vipStats?.magos || 0}
          benefits={getBenefitsForTier("Mago").map(b => b.benefit)}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
          <h2 className="font-semibold flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Jogadores VIP
          </h2>
          <div className="flex items-center gap-4 flex-wrap">
            <Select value={filterTier} onValueChange={setFilterTier}>
              <SelectTrigger className="w-40" data-testid="select-filter-tier">
                <SelectValue placeholder="Filtrar tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Tiers</SelectItem>
                <SelectItem value="guerreiro">Guerreiro</SelectItem>
                <SelectItem value="lorde">Lorde</SelectItem>
                <SelectItem value="mago">Mago</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar jogadores..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-vip"
              />
            </div>
          </div>
        </div>
        <ScrollArea className="h-[400px]">
          {playersLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              Nenhum jogador VIP encontrado
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jogador</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Expira</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPlayers.map((player) => (
                  <TableRow key={player.id}>
                    <TableCell className="font-medium">{player.name}</TableCell>
                    <TableCell>{getTierBadge(player.vipTier)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(player.vipExpiresAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleRemoveVip(player.id)}
                        disabled={removeVipMutation.isPending}
                        data-testid={`button-remove-vip-${player.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
}

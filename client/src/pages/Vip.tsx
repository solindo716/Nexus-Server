import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import VipCard from "@/components/VipCard";
import StatCard from "@/components/StatCard";
import { Crown, Search, Plus, UserPlus, Trash2, Users, Coins, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockVipStats = {
  totalVips: 67,
  guerreiros: 35,
  lordes: 24,
  magos: 8,
  monthlyRevenue: 2450
};

// todo: remove mock functionality
const mockVipPlayers = [
  { id: "1", name: "xKiller_Pro", tier: "mago", since: "2024-10-15", expires: "2025-01-15" },
  { id: "2", name: "ShadowMaster", tier: "lorde", since: "2024-11-01", expires: "2025-02-01" },
  { id: "3", name: "TheWarrior", tier: "guerreiro", since: "2024-12-01", expires: "2025-01-01" },
  { id: "4", name: "DragonKnight", tier: "guerreiro", since: "2024-11-15", expires: "2025-02-15" },
  { id: "5", name: "NightBlade", tier: "lorde", since: "2024-10-20", expires: "2025-01-20" }
];

export default function Vip() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTier, setFilterTier] = useState<string>("all");
  const [newVipPlayer, setNewVipPlayer] = useState("");
  const [newVipTier, setNewVipTier] = useState<string>("");
  const { toast } = useToast();

  const filteredPlayers = mockVipPlayers.filter(player => {
    const matchesSearch = player.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = filterTier === "all" || player.tier === filterTier;
    return matchesSearch && matchesTier;
  });

  const getTierBadge = (tier: string) => {
    const colors = {
      guerreiro: "bg-green-500 text-white border-0",
      lorde: "bg-blue-500 text-white border-0",
      mago: "bg-purple-500 text-white border-0"
    };
    return (
      <Badge className={`${colors[tier as keyof typeof colors]} text-xs`}>
        <Crown className="w-3 h-3 mr-1" />
        {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </Badge>
    );
  };

  const handleAssignVip = () => {
    if (!newVipPlayer || !newVipTier) {
      toast({
        title: "Erro",
        description: "Preencha o nome do jogador e selecione um tier.",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "VIP Atribuído",
      description: `${newVipPlayer} agora é VIP ${newVipTier}.`
    });
    setNewVipPlayer("");
    setNewVipTier("");
  };

  const handleRemoveVip = (playerId: string, playerName: string) => {
    toast({
      title: "VIP Removido",
      description: `O VIP de ${playerName} foi removido.`
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Gerenciamento VIP</h1>
          <p className="text-muted-foreground mt-1">Administração de benefícios VIP</p>
        </div>
        <Dialog>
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
                <label className="text-sm font-medium mb-2 block">Nome do Jogador</label>
                <Input
                  placeholder="Digite o nome do jogador"
                  value={newVipPlayer}
                  onChange={(e) => setNewVipPlayer(e.target.value)}
                  data-testid="input-vip-player-name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Tier VIP</label>
                <Select value={newVipTier} onValueChange={setNewVipTier}>
                  <SelectTrigger data-testid="select-vip-tier">
                    <SelectValue placeholder="Selecione o tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="guerreiro">VIP Guerreiro</SelectItem>
                    <SelectItem value="lorde">VIP Lorde</SelectItem>
                    <SelectItem value="mago">VIP Mago</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleAssignVip} data-testid="button-confirm-vip">
                Atribuir VIP
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total VIPs"
          value={mockVipStats.totalVips}
          icon={Crown}
        />
        <StatCard
          title="VIP Guerreiro"
          value={mockVipStats.guerreiros}
          icon={Users}
        />
        <StatCard
          title="VIP Lorde"
          value={mockVipStats.lordes}
          icon={Users}
        />
        <StatCard
          title="VIP Mago"
          value={mockVipStats.magos}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <VipCard
          tier="guerreiro"
          playerCount={mockVipStats.guerreiros}
          onManage={() => console.log("Gerenciar Guerreiro")}
        />
        <VipCard
          tier="lorde"
          playerCount={mockVipStats.lordes}
          onManage={() => console.log("Gerenciar Lorde")}
        />
        <VipCard
          tier="mago"
          playerCount={mockVipStats.magos}
          onManage={() => console.log("Gerenciar Mago")}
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Jogador</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Desde</TableHead>
                <TableHead>Expira</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlayers.map((player) => (
                <TableRow key={player.id}>
                  <TableCell className="font-medium">{player.name}</TableCell>
                  <TableCell>{getTierBadge(player.tier)}</TableCell>
                  <TableCell className="text-muted-foreground">{player.since}</TableCell>
                  <TableCell className="text-muted-foreground">{player.expires}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleRemoveVip(player.id, player.name)}
                      data-testid={`button-remove-vip-${player.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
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

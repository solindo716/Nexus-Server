import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import StatCard from "@/components/StatCard";
import { Coins, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight, Settings, Search, Shield, ChevronUp, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockEconomyStats = {
  totalCoins: 158420000,
  dailyTransactions: 2450000,
  guildsInDebt: 3,
  averageGuildBalance: 2100000
};

// todo: remove mock functionality
const mockTransactions = [
  { id: "1", type: "nexus_reward", amount: 800000, from: "Sistema", to: "Dragões de Fogo", timestamp: "2024-12-16 14:32" },
  { id: "2", type: "daily_reward", amount: 24000, from: "Sistema", to: "xKiller_Pro", timestamp: "2024-12-16 14:15" },
  { id: "3", type: "shop_sale", amount: 150000, from: "NexusDestroyer", to: "ShadowMaster", timestamp: "2024-12-16 13:45" },
  { id: "4", type: "base_upgrade", amount: -4000000, from: "Cavaleiros do Nexus", to: "Sistema", timestamp: "2024-12-16 12:00" },
  { id: "5", type: "shield_purchase", amount: -3000000, from: "Ordem Sombria", to: "Sistema", timestamp: "2024-12-16 11:30" }
];

// todo: remove mock functionality
const mockDebts = [
  { id: "1", guild: "Guardiões", team: "Sentinelas", debt: 450000, dueDate: "2024-12-20", status: "pending" },
  { id: "2", guild: "Iniciantes", team: "Ordem do Caos", debt: 280000, dueDate: "2024-12-18", status: "overdue" },
  { id: "3", guild: "Novatos", team: "Cavaleiros Negros", debt: 120000, dueDate: "2024-12-22", status: "pending" }
];

// todo: remove mock functionality
const mockPrices = {
  baseUpgrades: [
    { level: 2, cost: 500000 },
    { level: 3, cost: 1500000 },
    { level: 4, cost: 4000000 },
    { level: 5, cost: 10000000 }
  ],
  shields: [
    { level: 1, area: "25x25x25", duration: "24h", cost: 1200000 },
    { level: 2, area: "50x50x50", duration: "48h", cost: 3000000 },
    { level: 3, area: "120x120x120", duration: "72h", cost: 8000000 }
  ]
};

export default function Economy() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const [prices, setPrices] = useState(mockPrices);

  const getTransactionTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; color: string }> = {
      nexus_reward: { label: "Recompensa Nexus", color: "bg-green-500" },
      daily_reward: { label: "Recompensa Diária", color: "bg-blue-500" },
      shop_sale: { label: "Venda na Loja", color: "bg-purple-500" },
      base_upgrade: { label: "Upgrade de Base", color: "bg-orange-500" },
      shield_purchase: { label: "Compra de Escudo", color: "bg-cyan-500" }
    };
    return labels[type] || { label: type, color: "bg-muted" };
  };

  const handleSavePrices = () => {
    toast({
      title: "Preços Atualizados",
      description: "As configurações de preços foram salvas com sucesso."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Economia</h1>
        <p className="text-muted-foreground mt-1">Gestão financeira do servidor</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Coins em Circulação"
          value={`${(mockEconomyStats.totalCoins / 1000000).toFixed(1)}M`}
          icon={Coins}
        />
        <StatCard
          title="Transações Diárias"
          value={`${(mockEconomyStats.dailyTransactions / 1000000).toFixed(2)}M`}
          icon={TrendingUp}
          trend={{ value: 8, positive: true }}
        />
        <StatCard
          title="Guildas em Dívida"
          value={mockEconomyStats.guildsInDebt}
          icon={AlertTriangle}
        />
        <StatCard
          title="Média por Guilda"
          value={`${(mockEconomyStats.averageGuildBalance / 1000000).toFixed(1)}M`}
          icon={Coins}
        />
      </div>

      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="transactions" data-testid="tab-transactions">Transações</TabsTrigger>
          <TabsTrigger value="debts" data-testid="tab-debts">Dívidas</TabsTrigger>
          <TabsTrigger value="prices" data-testid="tab-prices">Configurar Preços</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card className="overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
              <h2 className="font-semibold">Histórico de Transações</h2>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar transações..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-transactions"
                />
              </div>
            </div>
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>De</TableHead>
                    <TableHead>Para</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockTransactions.map((tx) => {
                    const typeInfo = getTransactionTypeLabel(tx.type);
                    return (
                      <TableRow key={tx.id}>
                        <TableCell>
                          <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                            {typeInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{tx.from}</TableCell>
                        <TableCell>{tx.to}</TableCell>
                        <TableCell className="text-right">
                          <span className={`font-mono font-medium flex items-center justify-end gap-1 ${tx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.amount >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {Math.abs(tx.amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground text-sm">
                          {tx.timestamp}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="debts" className="space-y-4">
          <Card className="overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="font-semibold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Guildas em Dívida
              </h2>
            </div>
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guilda</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Dívida</TableHead>
                    <TableHead className="text-right">Vencimento</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockDebts.map((debt) => (
                    <TableRow key={debt.id}>
                      <TableCell className="font-medium">{debt.guild}</TableCell>
                      <TableCell className="text-muted-foreground">{debt.team}</TableCell>
                      <TableCell className="text-right font-mono text-destructive">
                        {debt.debt.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right text-sm">{debt.dueDate}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={debt.status === "overdue" ? "destructive" : "secondary"}>
                          {debt.status === "overdue" ? "Vencida" : "Pendente"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="outline" data-testid={`button-forgive-debt-${debt.id}`}>
                          Perdoar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="prices" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <ChevronUp className="w-5 h-5" />
                Upgrades de Base
              </h3>
              <div className="space-y-4">
                {prices.baseUpgrades.map((upgrade, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Badge variant="secondary">Nível {upgrade.level}</Badge>
                    <Input
                      type="number"
                      value={upgrade.cost}
                      onChange={(e) => {
                        const newPrices = { ...prices };
                        newPrices.baseUpgrades[i].cost = parseInt(e.target.value) || 0;
                        setPrices(newPrices);
                      }}
                      className="flex-1 font-mono"
                      data-testid={`input-base-upgrade-${upgrade.level}`}
                    />
                    <span className="text-sm text-muted-foreground">coins</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Escudos de Base
              </h3>
              <div className="space-y-4">
                {prices.shields.map((shield, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="min-w-24">
                      <Badge variant="secondary">Nível {shield.level}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{shield.area} / {shield.duration}</p>
                    </div>
                    <Input
                      type="number"
                      value={shield.cost}
                      onChange={(e) => {
                        const newPrices = { ...prices };
                        newPrices.shields[i].cost = parseInt(e.target.value) || 0;
                        setPrices(newPrices);
                      }}
                      className="flex-1 font-mono"
                      data-testid={`input-shield-${shield.level}`}
                    />
                    <span className="text-sm text-muted-foreground">coins</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Button onClick={handleSavePrices} data-testid="button-save-prices">
            <Save className="w-4 h-4 mr-2" />
            Salvar Configurações
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}

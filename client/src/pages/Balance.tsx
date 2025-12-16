import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatCard from "@/components/StatCard";
import { DollarSign, TrendingUp, TrendingDown, Plus, Trash2, Edit, Server, Crown, Package, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type EntryType = 'vip' | 'item' | 'donation' | 'other';
type ExpenseType = 'hosting' | 'plugin' | 'staff' | 'marketing' | 'other';

interface RevenueEntry {
  id: string;
  type: EntryType;
  description: string;
  amount: number;
  date: string;
  recurring: boolean;
}

interface ExpenseEntry {
  id: string;
  type: ExpenseType;
  description: string;
  amount: number;
  date: string;
  recurring: boolean;
}

// todo: remove mock functionality
const mockRevenue: RevenueEntry[] = [
  { id: "r1", type: "vip", description: "VIP Mago - xKiller_Pro", amount: 49.90, date: "2024-12-15", recurring: false },
  { id: "r2", type: "vip", description: "VIP Lorde - ShadowMaster", amount: 29.90, date: "2024-12-14", recurring: false },
  { id: "r3", type: "vip", description: "VIP Guerreiro - TheWarrior", amount: 14.90, date: "2024-12-13", recurring: false },
  { id: "r4", type: "item", description: "Kit Inicial Premium", amount: 9.90, date: "2024-12-12", recurring: false },
  { id: "r5", type: "item", description: "Cosméticos Exclusivos", amount: 19.90, date: "2024-12-11", recurring: false },
  { id: "r6", type: "donation", description: "Doação - DragonKnight", amount: 25.00, date: "2024-12-10", recurring: false }
];

// todo: remove mock functionality
const mockExpenses: ExpenseEntry[] = [
  { id: "e1", type: "hosting", description: "Servidor Dedicado - OVH", amount: 180.00, date: "2024-12-01", recurring: true },
  { id: "e2", type: "hosting", description: "Proteção DDoS", amount: 50.00, date: "2024-12-01", recurring: true },
  { id: "e3", type: "plugin", description: "Licença Plugin Premium", amount: 25.00, date: "2024-12-05", recurring: true },
  { id: "e4", type: "staff", description: "Pagamento Moderadores", amount: 100.00, date: "2024-12-10", recurring: true },
  { id: "e5", type: "marketing", description: "Anúncios Discord", amount: 30.00, date: "2024-12-08", recurring: false }
];

// todo: remove mock functionality
const mockVipPricing = {
  guerreiro: { price: 14.90, duration: 30 },
  lorde: { price: 29.90, duration: 30 },
  mago: { price: 49.90, duration: 30 }
};

// todo: remove mock functionality
const mockItems = [
  { id: "i1", name: "Kit Inicial Premium", price: 9.90, active: true },
  { id: "i2", name: "Cosméticos Exclusivos", price: 19.90, active: true },
  { id: "i3", name: "Pet Companion", price: 14.90, active: true },
  { id: "i4", name: "Tag Personalizada", price: 4.90, active: false }
];

export default function Balance() {
  const [revenues, setRevenues] = useState(mockRevenue);
  const [expenses, setExpenses] = useState(mockExpenses);
  const [vipPricing, setVipPricing] = useState(mockVipPricing);
  const [items, setItems] = useState(mockItems);
  const { toast } = useToast();

  const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const monthlyRecurringExpenses = expenses.filter(e => e.recurring).reduce((sum, e) => sum + e.amount, 0);
  const balance = totalRevenue - totalExpenses;

  const getEntryTypeLabel = (type: EntryType) => {
    const labels: Record<EntryType, { label: string; color: string }> = {
      vip: { label: "VIP", color: "bg-purple-500" },
      item: { label: "Item", color: "bg-blue-500" },
      donation: { label: "Doação", color: "bg-green-500" },
      other: { label: "Outro", color: "bg-muted" }
    };
    return labels[type];
  };

  const getExpenseTypeLabel = (type: ExpenseType) => {
    const labels: Record<ExpenseType, { label: string; color: string }> = {
      hosting: { label: "Hospedagem", color: "bg-orange-500" },
      plugin: { label: "Plugin", color: "bg-cyan-500" },
      staff: { label: "Staff", color: "bg-indigo-500" },
      marketing: { label: "Marketing", color: "bg-pink-500" },
      other: { label: "Outro", color: "bg-muted" }
    };
    return labels[type];
  };

  const handleSaveConfig = () => {
    toast({
      title: "Configurações Salvas",
      description: "Os preços e itens foram atualizados."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Balanço Financeiro</h1>
        <p className="text-muted-foreground mt-1">Gestão de receitas e despesas do servidor</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Receita Total"
          value={`R$ ${totalRevenue.toFixed(2)}`}
          icon={TrendingUp}
          trend={{ value: 15, positive: true }}
        />
        <StatCard
          title="Despesas Totais"
          value={`R$ ${totalExpenses.toFixed(2)}`}
          icon={TrendingDown}
        />
        <StatCard
          title="Custos Recorrentes"
          value={`R$ ${monthlyRecurringExpenses.toFixed(2)}/mês`}
          icon={Server}
        />
        <StatCard
          title="Saldo"
          value={`R$ ${balance.toFixed(2)}`}
          icon={DollarSign}
          trend={{ value: balance >= 0 ? 100 : -100, positive: balance >= 0 }}
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-balance-overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="revenue" data-testid="tab-balance-revenue">Receitas</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-balance-expenses">Despesas</TabsTrigger>
          <TabsTrigger value="pricing" data-testid="tab-balance-pricing">Configurar Preços</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Receitas Recentes
              </h3>
              <div className="space-y-3">
                {revenues.slice(0, 5).map(rev => {
                  const typeInfo = getEntryTypeLabel(rev.type);
                  return (
                    <div key={rev.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                          {typeInfo.label}
                        </Badge>
                        <span className="text-sm">{rev.description}</span>
                      </div>
                      <span className="font-mono text-green-500">+R$ {rev.amount.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" />
                Despesas Recentes
              </h3>
              <div className="space-y-3">
                {expenses.slice(0, 5).map(exp => {
                  const typeInfo = getExpenseTypeLabel(exp.type);
                  return (
                    <div key={exp.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                          {typeInfo.label}
                        </Badge>
                        <span className="text-sm">{exp.description}</span>
                        {exp.recurring && (
                          <Badge variant="outline" className="text-xs">Mensal</Badge>
                        )}
                      </div>
                      <span className="font-mono text-red-500">-R$ {exp.amount.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Resumo por Categoria</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Crown className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium">VIPs</span>
                </div>
                <p className="text-xl font-bold font-mono">
                  R$ {revenues.filter(r => r.type === 'vip').reduce((s, r) => s + r.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">Itens</span>
                </div>
                <p className="text-xl font-bold font-mono">
                  R$ {revenues.filter(r => r.type === 'item').reduce((s, r) => s + r.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Server className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium">Hospedagem</span>
                </div>
                <p className="text-xl font-bold font-mono text-red-500">
                  -R$ {expenses.filter(e => e.type === 'hosting').reduce((s, e) => s + e.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-sm font-medium">Outros Custos</span>
                </div>
                <p className="text-xl font-bold font-mono text-red-500">
                  -R$ {expenses.filter(e => e.type !== 'hosting').reduce((s, e) => s + e.amount, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <div className="flex justify-end">
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-revenue">
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Receita
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Receita</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tipo</label>
                    <Select>
                      <SelectTrigger data-testid="select-revenue-type">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vip">VIP</SelectItem>
                        <SelectItem value="item">Item</SelectItem>
                        <SelectItem value="donation">Doação</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Descrição</label>
                    <Input placeholder="Ex: VIP Mago - Jogador" data-testid="input-revenue-description" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                    <Input type="number" step="0.01" placeholder="0.00" data-testid="input-revenue-amount" />
                  </div>
                  <Button className="w-full" data-testid="button-confirm-revenue">
                    Adicionar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="overflow-hidden">
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenues.map(rev => {
                    const typeInfo = getEntryTypeLabel(rev.type);
                    return (
                      <TableRow key={rev.id}>
                        <TableCell>
                          <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                            {typeInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{rev.description}</TableCell>
                        <TableCell className="text-right font-mono text-green-500">
                          +R$ {rev.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{rev.date}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button size="icon" variant="ghost" data-testid={`button-edit-revenue-${rev.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="ghost" data-testid={`button-delete-revenue-${rev.id}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-end">
            <Dialog>
              <DialogTrigger asChild>
                <Button data-testid="button-add-expense">
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Despesa
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Despesa</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tipo</label>
                    <Select>
                      <SelectTrigger data-testid="select-expense-type">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hosting">Hospedagem</SelectItem>
                        <SelectItem value="plugin">Plugin</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Descrição</label>
                    <Input placeholder="Ex: Servidor Dedicado" data-testid="input-expense-description" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                    <Input type="number" step="0.01" placeholder="0.00" data-testid="input-expense-amount" />
                  </div>
                  <Button className="w-full" data-testid="button-confirm-expense">
                    Adicionar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="overflow-hidden">
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-center">Recorrente</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.map(exp => {
                    const typeInfo = getExpenseTypeLabel(exp.type);
                    return (
                      <TableRow key={exp.id}>
                        <TableCell>
                          <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                            {typeInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{exp.description}</TableCell>
                        <TableCell className="text-center">
                          {exp.recurring ? (
                            <Badge variant="outline" className="text-xs">Mensal</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Único</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-500">
                          -R$ {exp.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">{exp.date}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button size="icon" variant="ghost" data-testid={`button-edit-expense-${exp.id}`}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="ghost" data-testid={`button-delete-expense-${exp.id}`}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Preços VIP
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-md">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="bg-green-500 text-white border-0">Guerreiro</Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-muted-foreground">Preço (R$)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={vipPricing.guerreiro.price}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        guerreiro: { ...vipPricing.guerreiro, price: parseFloat(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-guerreiro-price"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Duração (dias)</label>
                    <Input
                      type="number"
                      value={vipPricing.guerreiro.duration}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        guerreiro: { ...vipPricing.guerreiro, duration: parseInt(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-guerreiro-duration"
                    />
                  </div>
                </div>
              </div>
              <div className="p-4 border rounded-md">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="bg-blue-500 text-white border-0">Lorde</Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-muted-foreground">Preço (R$)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={vipPricing.lorde.price}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        lorde: { ...vipPricing.lorde, price: parseFloat(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-lorde-price"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Duração (dias)</label>
                    <Input
                      type="number"
                      value={vipPricing.lorde.duration}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        lorde: { ...vipPricing.lorde, duration: parseInt(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-lorde-duration"
                    />
                  </div>
                </div>
              </div>
              <div className="p-4 border rounded-md">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="bg-purple-500 text-white border-0">Mago</Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-muted-foreground">Preço (R$)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={vipPricing.mago.price}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        mago: { ...vipPricing.mago, price: parseFloat(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-mago-price"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Duração (dias)</label>
                    <Input
                      type="number"
                      value={vipPricing.mago.duration}
                      onChange={(e) => setVipPricing({
                        ...vipPricing,
                        mago: { ...vipPricing.mago, duration: parseInt(e.target.value) || 0 }
                      })}
                      className="font-mono"
                      data-testid="input-vip-mago-duration"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Package className="w-5 h-5" />
                Itens à Venda
              </h3>
              <Button size="sm" variant="outline" data-testid="button-add-item">
                <Plus className="w-4 h-4 mr-2" />
                Novo Item
              </Button>
            </div>
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-md">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${item.active ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                    <span>{item.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Input
                      type="number"
                      step="0.01"
                      value={item.price}
                      onChange={(e) => {
                        setItems(items.map(i =>
                          i.id === item.id ? { ...i, price: parseFloat(e.target.value) || 0 } : i
                        ));
                      }}
                      className="w-24 font-mono"
                      data-testid={`input-item-price-${item.id}`}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      data-testid={`button-delete-item-${item.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Button onClick={handleSaveConfig} data-testid="button-save-pricing">
            <Save className="w-4 h-4 mr-2" />
            Salvar Configurações
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}

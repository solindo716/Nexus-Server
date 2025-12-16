import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
import { DollarSign, TrendingUp, TrendingDown, Plus, Trash2, Server, Crown, Package, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Revenue, Expense, VipPricing, ShopItem } from "@shared/schema";

type EntryType = "vip" | "item" | "donation" | "other";
type ExpenseType = "hosting" | "plugin" | "staff" | "marketing" | "other";

export default function Balance() {
  const [revenueDialogOpen, setRevenueDialogOpen] = useState(false);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [newRevenue, setNewRevenue] = useState({ type: "", description: "", amount: "" });
  const [newExpense, setNewExpense] = useState({ type: "", description: "", amount: "", recurring: false });
  const { toast } = useToast();

  const { data: revenues = [], isLoading: revenuesLoading } = useQuery<Revenue[]>({
    queryKey: ["/api/revenues"]
  });

  const { data: expenses = [], isLoading: expensesLoading } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"]
  });

  const { data: vipPricing = [] } = useQuery<VipPricing[]>({
    queryKey: ["/api/vip-pricing"]
  });

  const { data: shopItems = [] } = useQuery<ShopItem[]>({
    queryKey: ["/api/shop-items"]
  });

  const createRevenueMutation = useMutation({
    mutationFn: async (data: { type: string; description: string; amount: number }) => {
      return apiRequest("POST", "/api/revenues", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/revenues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({ title: "Receita Adicionada", description: "A receita foi registrada com sucesso." });
      setNewRevenue({ type: "", description: "", amount: "" });
      setRevenueDialogOpen(false);
    }
  });

  const createExpenseMutation = useMutation({
    mutationFn: async (data: { type: string; description: string; amount: number; recurring: boolean }) => {
      return apiRequest("POST", "/api/expenses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({ title: "Despesa Adicionada", description: "A despesa foi registrada com sucesso." });
      setNewExpense({ type: "", description: "", amount: "", recurring: false });
      setExpenseDialogOpen(false);
    }
  });

  const deleteRevenueMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/revenues/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/revenues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({ title: "Receita Removida" });
    }
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/dashboard"] });
      toast({ title: "Despesa Removida" });
    }
  });

  const saveVipPricingMutation = useMutation({
    mutationFn: async (data: { tier: string; price: number; durationDays: number }) => {
      return apiRequest("POST", "/api/vip-pricing", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vip-pricing"] });
      toast({ title: "Preco VIP Atualizado" });
    }
  });

  const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const monthlyRecurringExpenses = expenses.filter(e => e.recurring).reduce((sum, e) => sum + e.amount, 0);
  const balance = totalRevenue - totalExpenses;

  const getEntryTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; color: string }> = {
      vip: { label: "VIP", color: "bg-purple-500" },
      item: { label: "Item", color: "bg-blue-500" },
      donation: { label: "Doacao", color: "bg-green-500" },
      other: { label: "Outro", color: "bg-muted" }
    };
    return labels[type] || labels.other;
  };

  const getExpenseTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; color: string }> = {
      hosting: { label: "Hospedagem", color: "bg-orange-500" },
      plugin: { label: "Plugin", color: "bg-cyan-500" },
      staff: { label: "Staff", color: "bg-indigo-500" },
      marketing: { label: "Marketing", color: "bg-pink-500" },
      other: { label: "Outro", color: "bg-muted" }
    };
    return labels[type] || labels.other;
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const handleAddRevenue = () => {
    if (!newRevenue.type || !newRevenue.description || !newRevenue.amount) {
      toast({ title: "Erro", description: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    createRevenueMutation.mutate({
      type: newRevenue.type,
      description: newRevenue.description,
      amount: parseFloat(newRevenue.amount)
    });
  };

  const handleAddExpense = () => {
    if (!newExpense.type || !newExpense.description || !newExpense.amount) {
      toast({ title: "Erro", description: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    createExpenseMutation.mutate({
      type: newExpense.type,
      description: newExpense.description,
      amount: parseFloat(newExpense.amount),
      recurring: newExpense.recurring
    });
  };

  if (revenuesLoading || expensesLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Balanco Financeiro</h1>
        <p className="text-muted-foreground mt-1">Gestao de receitas e despesas do servidor</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Receita Total"
          value={`R$ ${totalRevenue.toFixed(2)}`}
          icon={TrendingUp}
        />
        <StatCard
          title="Despesas Totais"
          value={`R$ ${totalExpenses.toFixed(2)}`}
          icon={TrendingDown}
        />
        <StatCard
          title="Custos Recorrentes"
          value={`R$ ${monthlyRecurringExpenses.toFixed(2)}/mes`}
          icon={Server}
        />
        <StatCard
          title="Saldo"
          value={`R$ ${balance.toFixed(2)}`}
          icon={DollarSign}
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-balance-overview">Visao Geral</TabsTrigger>
          <TabsTrigger value="revenue" data-testid="tab-balance-revenue">Receitas</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-balance-expenses">Despesas</TabsTrigger>
          <TabsTrigger value="pricing" data-testid="tab-balance-pricing">Configurar Precos</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Receitas Recentes
              </h3>
              {revenues.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Nenhuma receita registrada</p>
              ) : (
                <div className="space-y-3">
                  {revenues.slice(0, 5).map(rev => {
                    const typeInfo = getEntryTypeLabel(rev.type);
                    return (
                      <div key={rev.id} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                            {typeInfo.label}
                          </Badge>
                          <span className="text-sm truncate">{rev.description}</span>
                        </div>
                        <span className="font-mono text-green-500 whitespace-nowrap">+R$ {rev.amount.toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" />
                Despesas Recentes
              </h3>
              {expenses.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Nenhuma despesa registrada</p>
              ) : (
                <div className="space-y-3">
                  {expenses.slice(0, 5).map(exp => {
                    const typeInfo = getExpenseTypeLabel(exp.type);
                    return (
                      <div key={exp.id} className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                            {typeInfo.label}
                          </Badge>
                          <span className="text-sm truncate">{exp.description}</span>
                          {exp.recurring && (
                            <Badge variant="outline" className="text-xs">Mensal</Badge>
                          )}
                        </div>
                        <span className="font-mono text-red-500 whitespace-nowrap">-R$ {exp.amount.toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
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
                  R$ {revenues.filter(r => r.type === "vip").reduce((s, r) => s + r.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">Itens</span>
                </div>
                <p className="text-xl font-bold font-mono">
                  R$ {revenues.filter(r => r.type === "item").reduce((s, r) => s + r.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <Server className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium">Hospedagem</span>
                </div>
                <p className="text-xl font-bold font-mono text-red-500">
                  -R$ {expenses.filter(e => e.type === "hosting").reduce((s, e) => s + e.amount, 0).toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-muted/50 rounded-md">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-sm font-medium">Outros Custos</span>
                </div>
                <p className="text-xl font-bold font-mono text-red-500">
                  -R$ {expenses.filter(e => e.type !== "hosting").reduce((s, e) => s + e.amount, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={revenueDialogOpen} onOpenChange={setRevenueDialogOpen}>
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
                    <Select value={newRevenue.type} onValueChange={(v) => setNewRevenue({ ...newRevenue, type: v })}>
                      <SelectTrigger data-testid="select-revenue-type">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vip">VIP</SelectItem>
                        <SelectItem value="item">Item</SelectItem>
                        <SelectItem value="donation">Doacao</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Descricao</label>
                    <Input 
                      placeholder="Ex: VIP Mago - Jogador" 
                      value={newRevenue.description}
                      onChange={(e) => setNewRevenue({ ...newRevenue, description: e.target.value })}
                      data-testid="input-revenue-description" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00"
                      value={newRevenue.amount}
                      onChange={(e) => setNewRevenue({ ...newRevenue, amount: e.target.value })}
                      data-testid="input-revenue-amount" 
                    />
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={handleAddRevenue}
                    disabled={createRevenueMutation.isPending}
                    data-testid="button-confirm-revenue"
                  >
                    {createRevenueMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
                    <TableHead>Descricao</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Data</TableHead>
                    <TableHead className="text-right">Acoes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenues.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        Nenhuma receita registrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    revenues.map(rev => {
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
                          <TableCell className="text-right text-muted-foreground">{formatDate(rev.date)}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              size="icon" 
                              variant="ghost"
                              onClick={() => deleteRevenueMutation.mutate(rev.id)}
                              data-testid={`button-delete-revenue-${rev.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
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
                    <Select value={newExpense.type} onValueChange={(v) => setNewExpense({ ...newExpense, type: v })}>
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
                    <label className="text-sm font-medium mb-2 block">Descricao</label>
                    <Input 
                      placeholder="Ex: Servidor Dedicado"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                      data-testid="input-expense-description" 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Valor (R$)</label>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                      data-testid="input-expense-amount" 
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="recurring"
                      checked={newExpense.recurring}
                      onChange={(e) => setNewExpense({ ...newExpense, recurring: e.target.checked })}
                    />
                    <label htmlFor="recurring" className="text-sm">Recorrente (mensal)</label>
                  </div>
                  <Button 
                    className="w-full"
                    onClick={handleAddExpense}
                    disabled={createExpenseMutation.isPending}
                    data-testid="button-confirm-expense"
                  >
                    {createExpenseMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
                    <TableHead>Descricao</TableHead>
                    <TableHead className="text-center">Recorrente</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                    <TableHead className="text-right">Data</TableHead>
                    <TableHead className="text-right">Acoes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        Nenhuma despesa registrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    expenses.map(exp => {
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
                              <span className="text-xs text-muted-foreground">Unico</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-500">
                            -R$ {exp.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">{formatDate(exp.date)}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              size="icon" 
                              variant="ghost"
                              onClick={() => deleteExpenseMutation.mutate(exp.id)}
                              data-testid={`button-delete-expense-${exp.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Precos VIP
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vipPricing.map((vip) => (
                <div key={vip.id} className="p-4 border rounded-md">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className={`${vip.tier === "Guerreiro" ? "bg-green-500" : vip.tier === "Lorde" ? "bg-blue-500" : "bg-purple-500"} text-white border-0`}>
                      {vip.tier}
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-muted-foreground">Preco (R$)</label>
                      <Input
                        type="number"
                        step="0.01"
                        defaultValue={vip.price}
                        className="font-mono"
                        onBlur={(e) => {
                          const newPrice = parseFloat(e.target.value);
                          if (newPrice !== vip.price) {
                            saveVipPricingMutation.mutate({
                              tier: vip.tier,
                              price: newPrice,
                              durationDays: vip.durationDays
                            });
                          }
                        }}
                        data-testid={`input-vip-${vip.tier.toLowerCase()}-price`}
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Duracao (dias)</label>
                      <Input
                        type="number"
                        defaultValue={vip.durationDays}
                        className="font-mono"
                        onBlur={(e) => {
                          const newDuration = parseInt(e.target.value);
                          if (newDuration !== vip.durationDays) {
                            saveVipPricingMutation.mutate({
                              tier: vip.tier,
                              price: vip.price,
                              durationDays: newDuration
                            });
                          }
                        }}
                        data-testid={`input-vip-${vip.tier.toLowerCase()}-duration`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

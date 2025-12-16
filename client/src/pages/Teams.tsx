import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import TeamCard from "@/components/TeamCard";
import { Search, Plus, Users, Trophy, Zap, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockTeams = [
  { id: "1", name: "Dragões de Fogo", points: 45800, members: 38, guilds: 8, buffActive: true, createdAt: "2024-01-15" },
  { id: "2", name: "Legião Sombria", points: 38200, members: 32, guilds: 6, buffActive: true, createdAt: "2024-01-18" },
  { id: "3", name: "Sentinelas", points: 29500, members: 27, guilds: 5, buffActive: false, createdAt: "2024-01-20" },
  { id: "4", name: "Ordem do Caos", points: 18400, members: 19, guilds: 4, buffActive: false, createdAt: "2024-02-01" },
  { id: "5", name: "Cavaleiros Negros", points: 12800, members: 14, guilds: 3, buffActive: true, createdAt: "2024-02-10" }
];

export default function Teams() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<typeof mockTeams[0] | null>(null);
  const { toast } = useToast();

  const filteredTeams = mockTeams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleBuff = (teamId: string) => {
    toast({
      title: "Buff Alterado",
      description: "O status do buff foi atualizado com sucesso."
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold">Times</h1>
          <p className="text-muted-foreground mt-1">Gerenciamento de times do servidor</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button data-testid="button-create-team">
              <Plus className="w-4 h-4 mr-2" />
              Criar Time
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Time</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Nome do Time</label>
                <Input placeholder="Digite o nome do time" data-testid="input-team-name" />
              </div>
              <Button className="w-full" data-testid="button-confirm-create-team">
                Criar Time
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mockTeams.slice(0, 3).map((team, i) => (
          <TeamCard
            key={team.id}
            rank={i + 1}
            name={team.name}
            points={team.points}
            members={team.members}
            buffActive={team.buffActive}
            isLeader={i === 0}
          />
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between gap-4 flex-wrap">
          <h2 className="font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            Todos os Times
          </h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar times..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-64"
              data-testid="input-search-teams"
            />
          </div>
        </div>
        <ScrollArea className="h-[400px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead className="text-right">Pontos</TableHead>
                <TableHead className="text-right">Membros</TableHead>
                <TableHead className="text-right">Guildas</TableHead>
                <TableHead className="text-center">Buff</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTeams.map((team, index) => (
                <TableRow key={team.id}>
                  <TableCell className="font-bold text-muted-foreground">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{team.name}</span>
                      {index === 0 && (
                        <Badge variant="default" className="text-xs">
                          <Trophy className="w-3 h-3 mr-1" />
                          Líder
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">{team.points.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{team.members}</TableCell>
                  <TableCell className="text-right">{team.guilds}</TableCell>
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      variant={team.buffActive ? "default" : "outline"}
                      onClick={() => handleToggleBuff(team.id)}
                      data-testid={`button-toggle-buff-${team.id}`}
                    >
                      <Zap className="w-3 h-3" />
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="icon" variant="ghost" data-testid={`button-edit-team-${team.id}`}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" data-testid={`button-delete-team-${team.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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

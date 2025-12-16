import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Crown, Check, Users } from "lucide-react";

type VipTier = 'guerreiro' | 'lorde' | 'mago';

interface VipCardProps {
  tier: VipTier;
  playerCount: number;
  onManage?: () => void;
}

const tierConfig = {
  guerreiro: {
    name: 'VIP Guerreiro',
    color: 'bg-green-500',
    textColor: 'text-green-500',
    benefits: [
      '+2 slots de venda na loja',
      '+20% recompensas diárias',
      '1 item raro semanal',
      'XP 1.2x',
      'Fila prioritária'
    ]
  },
  lorde: {
    name: 'VIP Lorde',
    color: 'bg-blue-500',
    textColor: 'text-blue-500',
    benefits: [
      '+4 slots de venda na loja',
      '+30% recompensas diárias',
      '2 itens raros semanais',
      'XP 1.5x',
      'Tag colorida no chat',
      'Bônus ao destruir Nexus'
    ]
  },
  mago: {
    name: 'VIP Mago',
    color: 'bg-purple-500',
    textColor: 'text-purple-500',
    benefits: [
      '+6 slots de venda na loja',
      '+80% recompensas diárias',
      '3 itens raros semanais',
      'XP 1.8x',
      'Maior bônus de Nexus',
      'Área VIP especial'
    ]
  }
};

export default function VipCard({ tier, playerCount, onManage }: VipCardProps) {
  const config = tierConfig[tier];

  return (
    <Card className="p-6 flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-md ${config.color}`}>
          <Crown className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold">{config.name}</h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="w-3 h-3" />
            {playerCount} jogadores
          </p>
        </div>
      </div>

      <ul className="space-y-2 flex-1 mb-4">
        {config.benefits.map((benefit, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <Check className={`w-4 h-4 mt-0.5 ${config.textColor}`} />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      <Button variant="outline" onClick={onManage} data-testid={`button-manage-vip-${tier}`}>
        Gerenciar
      </Button>
    </Card>
  );
}

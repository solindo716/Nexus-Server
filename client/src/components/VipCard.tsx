import { Card } from "@/components/ui/card";
import { Crown, Check, Users } from "lucide-react";

type VipTier = 'guerreiro' | 'lorde' | 'mago';

interface VipCardProps {
  tier: VipTier;
  playerCount: number;
  benefits?: string[];
}

const tierConfig = {
  guerreiro: {
    name: 'VIP Guerreiro',
    color: 'bg-green-500 dark:bg-green-600',
    textColor: 'text-green-500 dark:text-green-400',
    defaultBenefits: [
      '+2 slots de venda na loja',
      '+20% nas recompensas diarias',
      '1 item raro semanal',
      'XP 1.2x',
      'Fila prioritaria',
      'Acesso a area VIP no spawn'
    ]
  },
  lorde: {
    name: 'VIP Lorde',
    color: 'bg-blue-500 dark:bg-blue-600',
    textColor: 'text-blue-500 dark:text-blue-400',
    defaultBenefits: [
      '+4 slots de venda',
      '+30% nas recompensas diarias',
      '2 itens raros semanais',
      'XP 1.5x',
      'Tag colorida no chat',
      'Bonus de coins ao destruir Nexus'
    ]
  },
  mago: {
    name: 'VIP Mago',
    color: 'bg-purple-500 dark:bg-purple-600',
    textColor: 'text-purple-500 dark:text-purple-400',
    defaultBenefits: [
      '+6 slots de venda',
      '+80% nas recompensas diarias',
      '3 itens raros semanais',
      'XP 1.8x',
      'Maior bonus de coins ao destruir Nexus',
      'Area VIP especial no spawn'
    ]
  }
};

export default function VipCard({ tier, playerCount, benefits }: VipCardProps) {
  const config = tierConfig[tier];
  const displayBenefits = benefits && benefits.length > 0 ? benefits : config.defaultBenefits;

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

      <ul className="space-y-2 flex-1">
        {displayBenefits.map((benefit, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <Check className={`w-4 h-4 mt-0.5 ${config.textColor}`} />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

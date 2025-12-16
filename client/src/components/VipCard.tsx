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
      'Tag colorida no chat',
      '/fly em areas seguras',
      'Kit cosmetico diario',
      'Prioridade na fila',
      '1 home extra'
    ]
  },
  lorde: {
    name: 'VIP Lorde',
    color: 'bg-blue-500 dark:bg-blue-600',
    textColor: 'text-blue-500 dark:text-blue-400',
    defaultBenefits: [
      'Todos os beneficios Guerreiro',
      'Particulas personalizadas',
      'Pets cosmeticos',
      '2 homes extras',
      'Comando /hat'
    ]
  },
  mago: {
    name: 'VIP Mago',
    color: 'bg-purple-500 dark:bg-purple-600',
    textColor: 'text-purple-500 dark:text-purple-400',
    defaultBenefits: [
      'Todos os beneficios Lorde',
      'Todos os cosmeticos',
      '5 homes extras',
      'Prefixo personalizado',
      'Acesso antecipado a eventos',
      'Canal exclusivo Discord'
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

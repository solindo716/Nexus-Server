import ActivityLog from '../ActivityLog';

export default function ActivityLogExample() {
  const events = [
    {
      id: '1',
      type: 'nexus_destroyed' as const,
      message: 'Nexus da guilda "Sombras" foi destruído',
      timestamp: 'há 5 min',
      details: 'Atacante: Dragões de Fogo (+800 pts)'
    },
    {
      id: '2',
      type: 'objective_complete' as const,
      message: 'Objetivo Épico concluído: Netherite Golem',
      timestamp: 'há 12 min',
      details: 'Concluído por: Cavaleiros do Nexus (+250 pts)'
    },
    {
      id: '3',
      type: 'reward_claimed' as const,
      message: 'xKiller_Pro resgatou recompensa diária',
      timestamp: 'há 18 min'
    }
  ];

  return <ActivityLog events={events} maxHeight="300px" />;
}

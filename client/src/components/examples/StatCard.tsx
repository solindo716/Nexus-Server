import StatCard from '../StatCard';
import { Users } from 'lucide-react';

export default function StatCardExample() {
  return (
    <StatCard
      title="Jogadores Online"
      value={142}
      subtitle="de 200 slots"
      icon={Users}
      trend={{ value: 12, positive: true }}
    />
  );
}

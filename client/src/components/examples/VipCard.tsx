import VipCard from '../VipCard';

export default function VipCardExample() {
  return (
    <VipCard
      tier="mago"
      playerCount={24}
      onManage={() => console.log('Gerenciar VIP Mago')}
    />
  );
}

import TeamCard from '../TeamCard';

export default function TeamCardExample() {
  return (
    <TeamCard
      rank={1}
      name="Dragões de Fogo"
      points={45800}
      members={38}
      buffActive={true}
      isLeader={true}
    />
  );
}

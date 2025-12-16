import GuildCard from '../GuildCard';

export default function GuildCardExample() {
  return (
    <GuildCard
      name="Cavaleiros do Nexus"
      team="Dragões de Fogo"
      level={4}
      members={12}
      coins={2450000}
      nexusHealth={7200}
      maxNexusHealth={9000}
      shieldActive={true}
    />
  );
}

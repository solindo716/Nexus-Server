import PlayerRankingTable from '../PlayerRankingTable';

export default function PlayerRankingTableExample() {
  const players = [
    { id: '1', name: 'xKiller_Pro', level: 105, kills: 1247, deaths: 312, points: 4675, guild: 'Cavaleiros do Nexus' },
    { id: '2', name: 'ShadowMaster', level: 89, kills: 1102, deaths: 445, points: 3285, guild: 'Dragões de Fogo' },
    { id: '3', name: 'NexusDestroyer', level: 76, kills: 987, deaths: 523, points: 2320, guild: 'Legião Sombria' },
    { id: '4', name: 'TheWarrior', level: 45, kills: 756, deaths: 612, points: 720, guild: 'Sentinelas' },
    { id: '5', name: 'NoobSlayer99', level: 12, kills: 234, deaths: 189, points: 225, guild: 'Iniciantes' }
  ];

  return <PlayerRankingTable players={players} title="Top Kills" sortBy="kills" />;
}

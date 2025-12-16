import ObjectiveCard from '../ObjectiveCard';

export default function ObjectiveCardExample() {
  return (
    <ObjectiveCard
      mobName="Ender Guardian"
      rarity="lendario"
      points={750}
      location="End Islands (x:1240, z:-890)"
      timeRemaining="12:45"
      healthPercent={68}
    />
  );
}

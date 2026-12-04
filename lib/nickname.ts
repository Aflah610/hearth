const ADJ = ["Calm", "Gentle", "Kind", "Quiet", "Bright", "Warm", "Brave", "Soft", "Steady", "Hopeful", "Sunny", "Patient"];
const NOUN = ["Otter", "Sparrow", "Maple", "River", "Willow", "Lantern", "Robin", "Pebble", "Fern", "Harbor", "Meadow", "Owl"];

/** Anonymous name shown to other users instead of the Pi username. */
export function randomNickname(): string {
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  return `${pick(ADJ)} ${pick(NOUN)} ${Math.floor(10 + Math.random() * 90)}`;
}

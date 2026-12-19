const GAME_NAMES: string[] = [
  "Rizz", "Aura", "Sigma", "Clutch", "Flex", "Slay", "Stan", "Ghost", "Hype", "Bet",
  "Main", "Glowup", "Lowkey", "Valid", "Based", "Delulu", "Manifest", "Era", "Core", "Vibe",
  "Cooked", "Glaze", "Mog", "Mew", "Pookie", "Glitch", "Pixel", "Cyber", "Static", "Flux",
  "Pulse", "Echo", "Prism", "Zenith", "Onyx", "Chrome", "Velocity", "Drift", "Synth", "Byte",
  "Link", "Grid", "Sync", "Mode", "Fade", "Bloom", "Nitro", "Volt", "Logic", "Macro",
  "Frag", "Spawn", "Loot", "Quest", "Guild", "Realm", "Tier", "Buff", "Nerf", "Crit",
  "Dash", "Surge", "Spark", "Apex", "Prime", "Ultra", "Hyper", "Fury", "Rogue", "Elite",
  "Vortex", "Chaos", "Havoc", "Titan", "Myth", "Nova", "Luna", "Sol", "Orion", "Comet",
  "Ash", "Ember", "Frost", "Gale", "Storm", "Mist", "Raven", "Lynx", "Viper", "Cobra",
  "Ace", "Jax", "Nix", "Vyx", "Zade", "Kai", "Jinx", "Neo", "Zen", "Xenon"
];

/**
 * Returns a random name from the curated list.
 * @param {string[]} [excludedNames] - Optional array of names to exclude.
 * @returns {string} A single random name.
 */
export const getRandomName = (excludedNames: string[] = []): string => {
  // Filter out names that are already taken (case-insensitive check)
  const availableNames = GAME_NAMES.filter(
    name => !excludedNames.some(taken => taken.toLowerCase() === name.toLowerCase())
  );

  // If all names are taken (unlikely), fall back to the full list
  const sourceList = availableNames.length > 0 ? availableNames : GAME_NAMES;

  const randomIndex = Math.floor(Math.random() * sourceList.length);
  let name = sourceList[randomIndex];

  // If we fell back to full list and it's still taken, append a number
  if (availableNames.length === 0 && excludedNames.length > 0) {
    name = `${name}${Math.floor(Math.random() * 100)}`;
  }

  return name;
};

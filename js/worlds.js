export const WORLDS = [
  { id: 1, name: "Amber Sun Temple", subject: "math", skill: "Addition & Counting", relic: "Sunstone Tally", gear: "Sunstone Compass", landmark: "temple", sky: 0x7dd3fc, ground: 0x4ade80, cave: 0x64748b, accent: 0xf59e0b },
  { id: 2, name: "Tally Stone Cave", subject: "math", skill: "Subtraction & Difference", relic: "Canyon Abacus", gear: "Tally Satchel", landmark: "cave", sky: 0x93c5fd, ground: 0x65a30d, cave: 0x475569, accent: 0xfbbf24 },
  { id: 3, name: "Nest Cluster Sanctuary", subject: "math", skill: "Multiplication Groups", relic: "Clutch Matrix", gear: "Nest Lantern", landmark: "temple", sky: 0x67e8f9, ground: 0x34d399, cave: 0x52525b, accent: 0xf97316 },
  { id: 4, name: "Basalt Share Grotto", subject: "math", skill: "Division & Fair Shares", relic: "Split Quartz", gear: "Gem Scoop", landmark: "cave", sky: 0xa5f3fc, ground: 0x22c55e, cave: 0x334155, accent: 0xeab308 },
  { id: 5, name: "Pattern Geyser Altar", subject: "math", skill: "Number Patterns", relic: "Pulse Prism", gear: "Rhythm Bell", landmark: "temple", sky: 0xbae6fd, ground: 0x10b981, cave: 0x57534e, accent: 0xf59e0b },

  { id: 6, name: "Whispering Fern Temple", subject: "reading", skill: "Vocabulary & Synonyms", relic: "Lexicon Leaf", gear: "Scroll Strap", landmark: "temple", sky: 0x86efac, ground: 0x16a34a, cave: 0x4d7c0f, accent: 0x4ade80 },
  { id: 7, name: "Rune Scroll Cavern", subject: "reading", skill: "Context Clues", relic: "Ancient Papyrus", gear: "Rune Magnifier", landmark: "cave", sky: 0x6ee7b7, ground: 0x15803d, cave: 0x3f6212, accent: 0x2dd4bf },
  { id: 8, name: "Echoing Canyon Shrine", subject: "reading", skill: "Prefixes & Roots", relic: "Root Stone", gear: "Word Cloak", landmark: "temple", sky: 0xa7f3d0, ground: 0x22c55e, cave: 0x365314, accent: 0x34d399 },
  { id: 9, name: "Storyteller Bluff Cave", subject: "reading", skill: "Main Idea & Details", relic: "Lore Feather", gear: "Story Pouch", landmark: "cave", sky: 0x99f6e4, ground: 0x166534, cave: 0x475569, accent: 0x4ade80 },
  { id: 10, name: "Moonlit Reed Sanctum", subject: "reading", skill: "Grammar & Clues", relic: "Verse Crystal", gear: "Reed Flute", landmark: "temple", sky: 0xc7d2fe, ground: 0x15803d, cave: 0x334155, accent: 0x818cf8 },

  { id: 11, name: "Fossil Cliff Temple", subject: "science", skill: "Fossils & Rock Layers", relic: "Trilobite Core", gear: "Fossil Brush", landmark: "temple", sky: 0x7dd3fc, ground: 0x84cc16, cave: 0x57534e, accent: 0x38bdf8 },
  { id: 12, name: "Ember Caldera Grotto", subject: "science", skill: "Earth & Heat", relic: "Magma Shard", gear: "Thermal Visor", landmark: "cave", sky: 0xfdba74, ground: 0x4d7c0f, cave: 0x292524, accent: 0xf97316 },
  { id: 13, name: "Canopy Mist Shrine", subject: "science", skill: "Water Cycle", relic: "Cloud Droplet", gear: "Dew Poncho", landmark: "temple", sky: 0x93c5fd, ground: 0x22c55e, cave: 0x475569, accent: 0x60a5fa },
  { id: 14, name: "Herbivore Hollow Cave", subject: "science", skill: "Ecosystems", relic: "Spore Pod", gear: "Botany Pack", landmark: "cave", sky: 0x86efac, ground: 0x4ade80, cave: 0x3f6212, accent: 0x10b981 },
  { id: 15, name: "Starlight Crater Temple", subject: "science", skill: "Gravity & Sky", relic: "Comet Seed", gear: "Star Charm", landmark: "temple", sky: 0x1e1b4b, ground: 0x1e3a2f, cave: 0x312e81, accent: 0xc084fc },

  { id: 16, name: "Compass Cairn Shrine", subject: "social", skill: "Directions & Maps", relic: "Trail Compass", gear: "Cartographer Map", landmark: "temple", sky: 0xfde68a, ground: 0x65a30d, cave: 0x57534e, accent: 0xf59e0b },
  { id: 17, name: "Barter Creek Cavern", subject: "social", skill: "Trade & Goods", relic: "Trade Token", gear: "Merchant Sack", landmark: "cave", sky: 0x67e8f9, ground: 0x22c55e, cave: 0x475569, accent: 0x14b8a6 },
  { id: 18, name: "Council Stone Temple", subject: "social", skill: "Community Fairness", relic: "Accord Seal", gear: "Council Sash", landmark: "temple", sky: 0xe9d5ff, ground: 0x3f6212, cave: 0x52525b, accent: 0xc084fc },
  { id: 19, name: "Heritage Mesa Cave", subject: "social", skill: "History & Artifacts", relic: "Chronicle Slate", gear: "Archivist Hat", landmark: "cave", sky: 0xfed7aa, ground: 0x84cc16, cave: 0x44403c, accent: 0xfb923c },
  { id: 20, name: "Pangaea Horizon Sanctum", subject: "social", skill: "World Geography", relic: "Pangaea Crown", gear: "Explorer Crown", landmark: "temple", sky: 0xbae6fd, ground: 0x16a34a, cave: 0x334155, accent: 0xfacc15 }
];

export const WORLD_RADIUS = 26;

export function generateQuestionForWorld(world, gradeIndex, stepNum) {
  const seed = world.id * 13 + stepNum * 7 + gradeIndex * 5;
  if (world.subject === "math") {
    const a = (seed % 9) + 2 + gradeIndex;
    const b = (seed % 5) + 2;
    const ans = a + b;
    return {
      prompt: `[Math • ${world.skill}] Step ${stepNum}/5: ${a} temple stones + ${b} cave stones = ?`,
      choices: [String(ans), String(ans + 2), String(Math.max(1, ans - 1))],
      ansIdx: 0,
      hint: `Count ${b} more steps starting from ${a}.`
    };
  }
  if (world.subject === "reading") {
    const bank = [
      ["calm", "peaceful", "stormy", "loud"],
      ["ancient", "very old", "brand new", "tiny"],
      ["curious", "eager to learn", "sleepy", "angry"],
      ["discover", "find out", "hide", "lose"]
    ];
    const [word, right, w1, w2] = bank[(world.id + stepNum) % bank.length];
    return {
      prompt: `[Reading • ${world.skill}] Step ${stepNum}/5: Which word is closest in meaning to "${word}"?`,
      choices: [right, w1, w2],
      ansIdx: 0,
      hint: `Think about how "${word}" fits inside ${world.name}.`
    };
  }
  if (world.subject === "science") {
    const bank = [
      ["Sedimentary rock", "Which rock type often preserves ancient fossils?", "Glass", "Pure steam"],
      ["Sunlight and water", "What do green valley ferns use to grow?", "Sand and smoke", "Stone only"],
      ["Evaporation", "Warm sun turning pond water into vapor is called:", "Freezing", "Rusting"]
    ];
    const [right, q, w1, w2] = bank[(world.id + stepNum) % bank.length];
    return {
      prompt: `[Science • ${world.skill}] Step ${stepNum}/5: ${q}`,
      choices: [right, w1, w2],
      ansIdx: 0,
      hint: `Think about nature and earth science in ${world.name}.`
    };
  }
  const bank = [
    ["East", "Turning 90° clockwise from North faces which direction?", "West", "South"],
    ["Bartering", "Trading goods directly without money is called:", "Volcanism", "Gravity"],
    ["Map legend", "Which map feature explains symbols and trails?", "Page index", "Sound level"]
  ];
  const [right, q, w1, w2] = bank[(world.id + stepNum) % bank.length];
  return {
    prompt: `[Social Studies • ${world.skill}] Step ${stepNum}/5: ${q}`,
    choices: [right, w1, w2],
    ansIdx: 0,
    hint: `Think about maps and community helpers in ${world.name}.`
  };
}
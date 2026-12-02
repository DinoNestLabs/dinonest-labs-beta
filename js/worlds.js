import * as THREE from 'three';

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

export const BUILDER_ELEMENTS = [
  { id: "river", icon: "🌊", label: "River Stream" },
  { id: "temple", icon: "🏛️", label: "Ancient Temple" },
  { id: "mountain", icon: "⛰️", label: "Mountain Peak" },
  { id: "volcano", icon: "🌋", label: "Glowing Volcano" },
  { id: "tree", icon: "🌴", label: "Jurassic Palm" },
  { id: "grass", icon: "🌿", label: "Tall Fern Grass" },
  { id: "flowers", icon: "🌺", label: "Flower Patch" },
  { id: "rocks", icon: "🪨", label: "River Boulders" },
  { id: "cave", icon: "🕳️", label: "Crystal Cave" },
  { id: "sun", icon: "☀️", label: "Golden Sun Orb" },
  { id: "moon", icon: "🌙", label: "Crescent Moon" },
  { id: "amber", icon: "🔶", label: "Amber Cluster" }
];

export function createWorldElementMesh(type, x = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  if (type === "river") {
    const water = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 12.0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.1 })
    );
    water.position.y = 0.06;
    water.receiveShadow = true;
    g.add(water);
  } else if (type === "temple") {
    const stone = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.5, 3.6), stone);
    base.position.y = 0.25;
    g.add(base);
    [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.8, 12), stone);
      col.position.set(px, 1.8, pz);
      col.castShadow = true;
      g.add(col);
    });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.9;
    g.add(roof);
  } else if (type === "mountain") {
    const mtn = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 7.5, 7),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
    );
    mtn.position.y = 3.75;
    mtn.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 2.2, 7),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    cap.position.y = 6.4;
    g.add(mtn, cap);
  } else if (type === "volcano") {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 7.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.9 })
    );
    cone.position.y = 3.6;
    const lava = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.4, 0.5, 16),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    lava.position.y = 7.1;
    g.add(cone, lava);
  } else if (type === "tree") {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.4, 3.4, 10),
      new THREE.MeshStandardMaterial({ color: 0x92400e })
    );
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a });
    for (let i = 0; i < 5; i++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.3, 6), leafMat);
      frond.position.y = 3.5;
      frond.rotation.z = 1.05;
      frond.rotation.y = (i * Math.PI * 2) / 5;
      g.add(frond);
    }
  } else if (type === "grass") {
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 5), bladeMat);
      b.position.set(Math.cos(a) * 0.7, 0.55, Math.sin(a) * 0.7);
      g.add(b);
    }
  } else if (type === "flowers") {
    const colors = [0xff758f, 0xfbbf24, 0xc77dff, 0x38bdf8];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45), new THREE.MeshStandardMaterial({ color: 0x15803d }));
      stem.position.set(Math.cos(a) * 0.65, 0.22, Math.sin(a) * 0.65);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshStandardMaterial({ color: colors[i % colors.length] }));
      bloom.position.set(Math.cos(a) * 0.65, 0.48, Math.sin(a) * 0.65);
      g.add(stem, bloom);
    }
  } else if (type === "rocks") {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
    [[0, 0.45, 0, 0.85], [0.85, 0.3, 0.4, 0.55], [-0.7, 0.32, 0.5, 0.6]].forEach(([rx, ry, rz, s]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
      rock.position.set(rx, ry, rz);
      rock.castShadow = true;
      g.add(rock);
    });
  } else if (type === "cave") {
    const cave = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0x334155, side: THREE.DoubleSide })
    );
    cave.scale.set(1.2, 1.0, 1.3);
    g.add(cave);
  } else if (type === "sun") {
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.3, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    sun.position.y = 7.5;
    g.add(sun);
  } else if (type === "moon") {
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.32, 12, 24, Math.PI * 1.3),
      new THREE.MeshBasicMaterial({ color: 0xe0e7ff })
    );
    moon.position.y = 7.8;
    g.add(moon);
  } else {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 })
    );
    crystal.position.y = 0.85;
    g.add(crystal);
  }

  return g;
}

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

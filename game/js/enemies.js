// EMBERDECK bestiary: 24 enemy kinds in 6 families of 3, plus 3 act
// bosses with phase changes. Portraits are drawn from these shape/colour/
// prop fields in render.js, so every kind has its own face on screen.
//
// intent cycle entries: { kind: attack|block|buff|debuff|summon, amount, hits, label }

function foe(id, name, family, hp, shape, body, accent, prop, cycle) {
  return { id, name, family, hp, shape, body, accent, prop, cycle };
}

export const ENEMIES = [
  // Sootlings: small, quick, annoying in packs.
  foe("soot-pup", "Soot Pup", "Sootlings", 22, "round", "#5a4632", "#ffb347", "ears",
    [{ kind: "attack", amount: 5 }, { kind: "attack", amount: 7 }, { kind: "block", amount: 6 }]),
  foe("ash-mite", "Ash Mite", "Sootlings", 18, "round", "#6e5a44", "#ffd27a", "antennae",
    [{ kind: "attack", amount: 4, hits: 2 }, { kind: "debuff", amount: 1, label: "Weak" }, { kind: "attack", amount: 6 }]),
  foe("cinder-imp", "Cinder Imp", "Sootlings", 26, "horned", "#7a3b22", "#ff8c42", "horns",
    [{ kind: "attack", amount: 8 }, { kind: "buff", amount: 2, label: "Strength" }, { kind: "attack", amount: 6 }]),
  // Kilnfolk: kiln-fired clay people, slow and hard.
  foe("kiln-pot", "Kiln Pot", "Kilnfolk", 38, "pot", "#9c5a33", "#f2c14e", "lid",
    [{ kind: "block", amount: 10 }, { kind: "attack", amount: 9 }, { kind: "attack", amount: 11 }]),
  foe("brick-brute", "Brick Brute", "Kilnfolk", 52, "blocky", "#8a4a2e", "#e8cfa3", "brow",
    [{ kind: "attack", amount: 12 }, { kind: "attack", amount: 8, hits: 2 }, { kind: "buff", amount: 3, label: "Strength" }]),
  foe("glaze-witch", "Glaze Witch", "Kilnfolk", 34, "tall", "#4e6e5d", "#a8e6c9", "hat",
    [{ kind: "debuff", amount: 2, label: "Vulnerable" }, { kind: "attack", amount: 10 }, { kind: "block", amount: 12 }]),
  // Bellows beasts: they breathe fire in patterns.
  foe("bellows-boar", "Bellows Boar", "Bellows Beasts", 44, "round", "#6b3d2a", "#ff6b35", "snout",
    [{ kind: "buff", amount: 2, label: "Strength" }, { kind: "attack", amount: 13 }, { kind: "attack", amount: 7, hits: 2 }]),
  foe("smoke-stag", "Smoke Stag", "Bellows Beasts", 40, "tall", "#4a4a55", "#cfd8dc", "antlers",
    [{ kind: "attack", amount: 9 }, { kind: "debuff", amount: 1, label: "Weak" }, { kind: "attack", amount: 14 }]),
  foe("forge-tortoise", "Forge Tortoise", "Bellows Beasts", 64, "shell", "#556b2f", "#ffb347", "shell",
    [{ kind: "block", amount: 16 }, { kind: "attack", amount: 10 }, { kind: "block", amount: 10 }, { kind: "attack", amount: 15 }]),
  // Paper ghosts: fragile, tricky, burn bright.
  foe("paper-ghost", "Paper Ghost", "Paper Ghosts", 24, "ghost", "#e8ddc8", "#8a6d3b", "fold",
    [{ kind: "attack", amount: 7 }, { kind: "debuff", amount: 1, label: "Weak" }, { kind: "attack", amount: 9 }]),
  foe("lantern-wraith", "Lantern Wraith", "Paper Ghosts", 32, "ghost", "#d9a441", "#fff3c4", "lantern",
    [{ kind: "attack", amount: 6, hits: 2 }, { kind: "buff", amount: 2, label: "Strength" }, { kind: "attack", amount: 11 }]),
  foe("origami-crane", "Origami Crane", "Paper Ghosts", 28, "bird", "#f2ead8", "#c0392b", "wings",
    [{ kind: "attack", amount: 8 }, { kind: "attack", amount: 5, hits: 3 }, { kind: "block", amount: 8 }]),
  // Iron choir: singing armour with no one inside.
  foe("iron-quire", "Iron Quire", "Iron Choir", 46, "helm", "#5d6d7e", "#f2c14e", "helm",
    [{ kind: "attack", amount: 10 }, { kind: "block", amount: 12 }, { kind: "attack", amount: 13 }]),
  foe("bell-knight", "Bell Knight", "Iron Choir", 58, "helm", "#7d6608", "#ffe08a", "bell",
    [{ kind: "attack", amount: 14 }, { kind: "debuff", amount: 2, label: "Vulnerable" }, { kind: "attack", amount: 9, hits: 2 }]),
  foe("choir-of-nails", "Choir of Nails", "Iron Choir", 42, "spiky", "#4a4a4a", "#d5d8dc", "nails",
    [{ kind: "attack", amount: 5, hits: 3 }, { kind: "buff", amount: 3, label: "Strength" }, { kind: "attack", amount: 12 }]),
  // Deep embers: late-act horrors from under the forge.
  foe("magma-mole", "Magma Mole", "Deep Embers", 54, "round", "#3b2a20", "#ff5722", "claws",
    [{ kind: "attack", amount: 13 }, { kind: "block", amount: 14 }, { kind: "attack", amount: 16 }]),
  foe("obsidian-fox", "Obsidian Fox", "Deep Embers", 48, "fox", "#23232b", "#ff8c42", "ears",
    [{ kind: "attack", amount: 9, hits: 2 }, { kind: "debuff", amount: 2, label: "Weak" }, { kind: "attack", amount: 17 }]),
  foe("slag-golem", "Slag Golem", "Deep Embers", 78, "blocky", "#4e342e", "#ffab40", "cracks",
    [{ kind: "attack", amount: 15 }, { kind: "attack", amount: 11, hits: 2 }, { kind: "buff", amount: 4, label: "Strength" }, { kind: "attack", amount: 19 }]),
  // Ashen court: courtiers who duel with your own discarded cards.
  foe("ash-duelist", "Ash Duelist", "Ashen Court", 44, "tall", "#3d405b", "#e07a5f", "blade",
    [{ kind: "attack", amount: 10 }, { kind: "attack", amount: 6, hits: 2 }, { kind: "block", amount: 12 }]),
  foe("cinder-jester", "Cinder Jester", "Ashen Court", 36, "round", "#7f5539", "#ffd166", "horns",
    [{ kind: "debuff", amount: 1, label: "Weak" }, { kind: "attack", amount: 5, hits: 3 }, { kind: "buff", amount: 2, label: "Strength" }]),
  foe("velvet-ember", "Velvet Ember", "Ashen Court", 50, "ghost", "#5e503f", "#ffb4a2", "lantern",
    [{ kind: "attack", amount: 12 }, { kind: "block", amount: 14 }, { kind: "attack", amount: 15 }]),
  // Furnace wilds: beasts that live inside the forge fire itself.
  foe("ember-elk", "Ember Elk", "Furnace Wilds", 56, "tall", "#6d3b1f", "#ff9e57", "antlers",
    [{ kind: "buff", amount: 3, label: "Strength" }, { kind: "attack", amount: 14 }, { kind: "attack", amount: 9, hits: 2 }]),
  foe("ash-badger", "Ash Badger", "Furnace Wilds", 40, "round", "#54473a", "#f4e1c1", "claws",
    [{ kind: "attack", amount: 7, hits: 2 }, { kind: "attack", amount: 11 }, { kind: "block", amount: 10 }]),
  foe("kiln-serpent", "Kiln Serpent", "Furnace Wilds", 62, "spiky", "#7a2e1d", "#ffc46b", "cracks",
    [{ kind: "attack", amount: 13 }, { kind: "debuff", amount: 2, label: "Vulnerable" }, { kind: "attack", amount: 17 }]),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export const ENEMY_FAMILIES = [...new Set(ENEMIES.map((e) => e.family))];

// Act pools: which kinds can appear where (elites draw from the next act).
export const ACT_POOLS = [
  ["soot-pup", "ash-mite", "cinder-imp", "kiln-pot", "paper-ghost", "bellows-boar"],
  ["brick-brute", "glaze-witch", "smoke-stag", "lantern-wraith", "iron-quire", "origami-crane", "forge-tortoise"],
  ["bell-knight", "choir-of-nails", "magma-mole", "obsidian-fox", "slag-golem", "forge-tortoise", "iron-quire", "ash-duelist", "cinder-jester", "velvet-ember", "ember-elk", "ash-badger", "kiln-serpent"],
];

// 3 act bosses, each with 3 phases keyed to HP fraction.
export const BOSSES = [
  {
    id: "mother-of-coals", name: "MOTHER OF COALS", act: 1, hp: 105,
    shape: "tall", body: "#6e2b1a", accent: "#ffb347", prop: "crown",
    phases: [
      { at: 1.0, label: "Phase 1/3 · Simmering", cycle: [{ kind: "attack", amount: 11 }, { kind: "summon", amount: 1, label: "Soot Pup" }, { kind: "block", amount: 14 }] },
      { at: 0.66, label: "Phase 2/3 · Boiling", cycle: [{ kind: "attack", amount: 8, hits: 2 }, { kind: "buff", amount: 2, label: "Strength" }, { kind: "attack", amount: 15 }] },
      { at: 0.33, label: "Phase 3/3 · White Heat", cycle: [{ kind: "attack", amount: 19 }, { kind: "attack", amount: 10, hits: 2 }, { kind: "debuff", amount: 2, label: "Vulnerable" }] },
    ],
  },
  {
    id: "the-bell-founder", name: "THE BELL FOUNDER", act: 2, hp: 150,
    shape: "helm", body: "#5d4a1f", accent: "#ffe08a", prop: "bell",
    phases: [
      { at: 1.0, label: "Phase 1/3 · Casting", cycle: [{ kind: "block", amount: 20 }, { kind: "attack", amount: 14 }, { kind: "debuff", amount: 2, label: "Weak" }] },
      { at: 0.66, label: "Phase 2/3 · Tolling", cycle: [{ kind: "attack", amount: 10, hits: 2 }, { kind: "attack", amount: 18 }, { kind: "buff", amount: 3, label: "Strength" }] },
      { at: 0.33, label: "Phase 3/3 · Cracked Bell", cycle: [{ kind: "attack", amount: 24 }, { kind: "attack", amount: 12, hits: 2 }, { kind: "block", amount: 16 }] },
    ],
  },
  {
    id: "the-unburnt-king", name: "THE UNBURNT KING", act: 3, hp: 205,
    shape: "horned", body: "#2b2b33", accent: "#ff6b35", prop: "crown",
    phases: [
      { at: 1.0, label: "Phase 1/3 · Cold Throne", cycle: [{ kind: "attack", amount: 16 }, { kind: "summon", amount: 1, label: "Paper Ghost" }, { kind: "debuff", amount: 2, label: "Vulnerable" }] },
      { at: 0.66, label: "Phase 2/3 · Ember Court", cycle: [{ kind: "attack", amount: 12, hits: 2 }, { kind: "buff", amount: 3, label: "Strength" }, { kind: "attack", amount: 22 }] },
      { at: 0.33, label: "Phase 3/3 · Last Ember", cycle: [{ kind: "attack", amount: 28 }, { kind: "attack", amount: 14, hits: 2 }, { kind: "attack", amount: 20 }] },
    ],
  },
];

export function bossForAct(act) {
  return BOSSES[act - 1];
}

export function phaseForBoss(bossDef, hp) {
  const frac = hp / bossDef.hp;
  let phase = bossDef.phases[0];
  for (const p of bossDef.phases) if (frac <= p.at) phase = p;
  return phase;
}

export function intentLabel(intent, strength) {
  if (intent.kind === "attack") {
    const per = intent.amount + strength;
    return intent.hits > 1 ? `⚔ ${per}×${intent.hits}` : `⚔ ${per}`;
  }
  if (intent.kind === "block") return `🛡 ${intent.amount}`;
  if (intent.kind === "buff") return `⬆ +${intent.amount} ${intent.label}`;
  if (intent.kind === "debuff") return `⬇ ${intent.label} ${intent.amount}`;
  if (intent.kind === "summon") return `✚ summons ${intent.label}`;
  return intent.kind;
}

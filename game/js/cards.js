// EMBERDECK card library: 36 collectible cards in 3 rarities, plus the
// starter deck. Every card's numbers here are the numbers combat uses,
// and the codex screen renders this same table, so counts stay true.
//
// fx keys combat.js understands:
//   dmg (per hit), hits, aoe, block, draw, energy, burn, weak, vuln,
//   strength, heal, thorns, retain, exhaust, armNext (extra arming),
//   purgeNext (remove cards from the next enemy's hand), gold

export const CARD_RARITIES = ["common", "uncommon", "rare"];

function card(id, name, cost, type, rarity, text, fx, art) {
  return { id, name, cost, type, rarity, text, fx, art };
}

export const CARDS = [
  // ---- commons: the honest workhorses (14) ----
  card("ember-jab", "Ember Jab", 1, "attack", "common", "Deal 7 damage.", { dmg: 7 }, "flame"),
  card("ash-guard", "Ash Guard", 1, "skill", "common", "Gain 8 Block.", { block: 8 }, "shield"),
  card("cinder-cut", "Cinder Cut", 1, "attack", "common", "Deal 5 damage. Apply 2 Burn.", { dmg: 5, burn: 2 }, "flame"),
  card("soot-step", "Soot Step", 0, "skill", "common", "Gain 4 Block. Draw 1 card.", { block: 4, draw: 1 }, "boot"),
  card("kindle", "Kindle", 0, "skill", "common", "Gain 1 Energy. Exhaust.", { energy: 1, exhaust: true }, "spark"),
  card("heavy-slag", "Heavy Slag", 2, "attack", "common", "Deal 14 damage.", { dmg: 14 }, "hammer"),
  card("smoke-veil", "Smoke Veil", 1, "skill", "common", "Apply 2 Weak to ALL enemies.", { weak: 2, aoe: true }, "smoke"),
  card("coal-heart", "Coal Heart", 1, "skill", "common", "Heal 4 HP. Exhaust.", { heal: 4, exhaust: true }, "heart"),
  card("twin-sparks", "Twin Sparks", 1, "attack", "common", "Deal 4 damage twice.", { dmg: 4, hits: 2 }, "spark"),
  card("iron-bark", "Iron Bark", 1, "skill", "common", "Gain 6 Block. Gain 2 Thorns.", { block: 6, thorns: 2 }, "shield"),
  card("grit", "Grit", 0, "skill", "common", "Draw 2 cards. Exhaust.", { draw: 2, exhaust: true }, "eye"),
  card("poke-the-fire", "Poke the Fire", 1, "attack", "common", "Deal 6 damage. Draw 1 card.", { dmg: 6, draw: 1 }, "flame"),
  card("banked-coals", "Banked Coals", 1, "skill", "common", "Gain 5 Block. Retain Block next turn.", { block: 5, retain: true }, "shield"),
  card("sting", "Sting", 0, "attack", "common", "Deal 4 damage.", { dmg: 4 }, "blade"),
  // ---- uncommons: the plans (14) ----
  card("wildfire", "Wildfire", 2, "attack", "uncommon", "Deal 9 damage to ALL enemies. Apply 3 Burn to ALL.", { dmg: 9, burn: 3, aoe: true }, "flame"),
  card("furnace-skin", "Furnace Skin", 2, "power", "uncommon", "Gain 3 Strength.", { strength: 3 }, "heart"),
  card("cold-shoulder", "Cold Shoulder", 1, "skill", "uncommon", "Gain 10 Block. Remove 1 card from the next enemy's hand.", { block: 10, purgeNext: 1 }, "shield"),
  card("feint", "Feint", 1, "attack", "uncommon", "Deal 6 damage. Apply 2 Vulnerable.", { dmg: 6, vuln: 2 }, "blade"),
  card("bellows", "Bellows", 1, "skill", "uncommon", "Draw 3 cards.", { draw: 3 }, "smoke"),
  card("molten-lash", "Molten Lash", 2, "attack", "uncommon", "Deal 8 damage twice. Apply 1 Weak.", { dmg: 8, hits: 2, weak: 1 }, "blade"),
  card("ember-ward", "Ember Ward", 1, "power", "uncommon", "Gain 4 Thorns for this fight.", { thorns: 4 }, "shield"),
  card("second-wind", "Second Wind", 1, "skill", "uncommon", "Heal 7 HP. Draw 1 card.", { heal: 7, draw: 1 }, "heart"),
  card("ashen-pact", "Ashen Pact", 0, "skill", "uncommon", "Gain 2 Energy. Arm the next enemy with 1 extra card.", { energy: 2, armNext: 1, exhaust: true }, "spark"),
  card("glass-knife", "Glass Knife", 1, "attack", "uncommon", "Deal 12 damage. Exhaust.", { dmg: 12, exhaust: true }, "blade"),
  card("slow-burn", "Slow Burn", 1, "skill", "uncommon", "Apply 6 Burn.", { burn: 6 }, "flame"),
  card("shield-wall", "Shield Wall", 2, "skill", "uncommon", "Gain 16 Block.", { block: 16 }, "shield"),
  card("pickpocket", "Pickpocket", 1, "attack", "uncommon", "Deal 7 damage. Gain 12 gold.", { dmg: 7, gold: 12 }, "eye"),
  card("echo-strike", "Echo Strike", 1, "attack", "uncommon", "Deal 5 damage. It arms the next enemy twice as hard.", { dmg: 5, armNext: 1 }, "blade"),
  // ---- rares: the run-defining swings (8) ----
  card("inferno", "INFERNO", 3, "attack", "rare", "Deal 22 damage to ALL enemies. Apply 5 Burn to ALL.", { dmg: 22, burn: 5, aoe: true }, "flame"),
  card("phoenix-rite", "Phoenix Rite", 2, "skill", "rare", "Heal 14 HP. Clear the next enemy's whole hand. Exhaust.", { heal: 14, purgeNext: 99, exhaust: true }, "heart"),
  card("anvil-drop", "Anvil Drop", 3, "attack", "rare", "Deal 30 damage.", { dmg: 30 }, "hammer"),
  card("unburnt", "The Unburnt", 2, "power", "rare", "Gain 5 Strength. Gain 6 Thorns.", { strength: 5, thorns: 6 }, "heart"),
  card("time-ash", "Time in Ash", 1, "skill", "rare", "Draw 4 cards. Gain 1 Energy.", { draw: 4, energy: 1 }, "eye"),
  card("mirror-flame", "Mirror Flame", 2, "attack", "rare", "Deal damage equal to your Block.", { dmgFromBlock: true }, "flame"),
  card("last-ember", "Last Ember", 0, "attack", "rare", "Deal 3 damage for each card arming the next enemy.", { dmgPerArmed: 3 }, "spark"),
  card("forge-god", "Forge God's Fist", 3, "attack", "rare", "Deal 12 damage three times.", { dmg: 12, hits: 3 }, "hammer"),
  // ---- v4 expansion: restraint tools and greed traps (12) ----
  card("held-breath", "Held Breath", 0, "skill", "common", "Gain 5 Block. Remove 1 card from the next enemy's hand.", { block: 5, purgeNext: 1, exhaust: true }, "smoke"),
  card("quiet-hands", "Quiet Hands", 1, "skill", "common", "Draw 2 cards. Remove 1 card from the next enemy's hand.", { draw: 2, purgeNext: 1 }, "eye"),
  card("ember-tithe", "Ember Tithe", 1, "attack", "common", "Deal 8 damage. Gain 8 gold.", { dmg: 8, gold: 8 }, "flame"),
  card("slag-shield", "Slag Shield", 1, "skill", "common", "Gain 9 Block. Gain 1 Thorns.", { block: 9, thorns: 1 }, "shield"),
  card("spark-thief", "Spark Thief", 0, "attack", "uncommon", "Deal 3 damage. Gain 1 Energy.", { dmg: 3, energy: 1 }, "spark"),
  card("ashen-choir", "Ashen Choir", 2, "power", "uncommon", "Gain 2 Strength. Gain 2 Thorns.", { strength: 2, thorns: 2 }, "heart"),
  card("kiln-breath", "Kiln Breath", 2, "attack", "uncommon", "Deal 7 damage to ALL enemies. Apply 2 Weak to ALL.", { dmg: 7, weak: 2, aoe: true }, "smoke"),
  card("mercy-cut", "Mercy Cut", 1, "attack", "uncommon", "Deal 9 damage. Heal 3 HP.", { dmg: 9, heal: 3 }, "blade"),
  card("banked-inferno", "Banked Inferno", 2, "attack", "rare", "Deal 16 damage. Apply 4 Burn.", { dmg: 16, burn: 4 }, "flame"),
  card("empty-handed", "Empty-Handed", 1, "skill", "rare", "Clear the next enemy's whole hand. Draw 2 cards. Exhaust.", { purgeNext: 99, draw: 2, exhaust: true }, "eye"),
  card("kings-ransom", "King's Ransom", 2, "skill", "rare", "Gain 60 gold. Arm the next enemy with 2 extra cards.", { gold: 60, armNext: 2, exhaust: true }, "spark"),
  card("final-bell", "Final Bell", 3, "attack", "rare", "Deal 10 damage to ALL enemies twice.", { dmg: 10, hits: 2, aoe: true }, "hammer"),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function countCardsByRarity(rarity) {
  return CARDS.filter((c) => c.rarity === rarity).length;
}

// The 10-card starter deck every run begins with.
export const STARTER_DECK = [
  "ember-jab", "ember-jab", "ember-jab", "ember-jab",
  "ash-guard", "ash-guard", "ash-guard", "ash-guard",
  "cinder-cut", "soot-step",
];

// What a played card hands the NEXT enemy, by type. This is the one rule:
// restraint is a weapon, because your best turns arm what comes next.
export function armValueOf(cardDef) {
  if (cardDef.type === "attack") return { kind: "attack", amount: 2 + Math.floor((cardDef.fx.dmg || 6) / 6) };
  if (cardDef.type === "power") return { kind: "strength", amount: 1 };
  return { kind: "block", amount: 4 + (cardDef.fx.block ? Math.floor(cardDef.fx.block / 3) : 0) };
}

export function describeArm(cardDef) {
  const arm = armValueOf(cardDef);
  if (arm.kind === "attack") return `next foe +${arm.amount} dmg`;
  if (arm.kind === "strength") return "next foe +1 Strength";
  return `next foe +${arm.amount} Block`;
}

// Upgrade: +numbers, name gains a star. Returns a fresh definition.
export function upgradedCard(cardDef) {
  if (cardDef.upgraded) return cardDef;
  const fx = { ...cardDef.fx };
  if (fx.dmg) fx.dmg += 3;
  if (fx.block) fx.block += 3;
  if (fx.burn) fx.burn += 2;
  if (fx.heal) fx.heal += 3;
  if (fx.draw) fx.draw += 1;
  return { ...cardDef, id: cardDef.id + "+", name: cardDef.name + " +", fx, upgraded: true, baseId: cardDef.id };
}

export function cardDefOf(instance) {
  const base = CARD_BY_ID[instance.baseId || instance.id.replace(/\+$/, "")];
  return instance.upgraded ? upgradedCard(base) : base;
}

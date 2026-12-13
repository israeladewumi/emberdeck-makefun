// EMBERDECK progression tables: 12 relics, 6 potions, 12 events,
// 120 medals and 3 ascensions. combat.js / main.js apply these effects;
// the codex and map screens render the same tables.

function relic(id, name, icon, text, fx) {
  return { id, name, icon, text, fx };
}

export const RELICS = [
  relic("ember-locket", "Ember Locket", "♥", "+12 Max HP.", { maxHp: 12 }),
  relic("brass-bellows", "Brass Bellows", "≋", "+1 Energy on turn 1 of each fight.", { firstTurnEnergy: 1 }),
  relic("ashen-coin", "Ashen Coin", "◉", "+40% gold from fights.", { goldBonus: 0.4 }),
  relic("soot-mirror", "Soot Mirror", "◇", "Start each fight with 8 Block.", { startBlock: 8 }),
  relic("kindling-charm", "Kindling Charm", "✦", "Draw +1 card on turn 1.", { firstTurnDraw: 1 }),
  relic("iron-ration", "Iron Ration", "▣", "Heal 6 HP after each fight.", { healAfterFight: 6 }),
  relic("forge-hammer", "Forge Hammer", "⚒", "Start each fight with 1 Strength.", { startStrength: 1 }),
  relic("cinder-cloak", "Cinder Cloak", "♨", "Your Burn deals +1 per stack.", { burnBonus: 1 }),
  relic("merchant-seal", "Merchant's Seal", "§", "Shop prices 25% lower.", { shopDiscount: 0.25 }),
  relic("thorn-crown", "Thorn Crown", "♛", "Start each fight with 3 Thorns.", { startThorns: 3 }),
  relic("bankers-glove", "Banker's Glove", "✋", "Block is retained between turns.", { retainBlock: true }),
  relic("phoenix-feather", "Phoenix Feather", "🪶", "Once per run, revive at 30% HP instead of dying.", { revive: true }),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

function potion(id, name, icon, text, fx) {
  return { id, name, icon, text, fx };
}

export const POTIONS = [
  potion("fire-flask", "Fire Flask", "🧪", "Deal 15 damage to ALL enemies.", { dmg: 15, aoe: true }),
  potion("stone-skin", "Stone Skin", "🧪", "Gain 18 Block.", { block: 18 }),
  potion("swift-ash", "Swift Ash", "🧪", "Draw 3 cards, gain 1 Energy.", { draw: 3, energy: 1 }),
  potion("healing-ember", "Healing Ember", "🧪", "Heal 16 HP.", { heal: 16 }),
  potion("weakening-smoke", "Weakening Smoke", "🧪", "Apply 3 Weak to ALL enemies.", { weak: 3, aoe: true }),
  potion("giants-brew", "Giant's Brew", "🧪", "Gain 3 Strength.", { strength: 3 }),
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// 12 map events: each a choice with a real cost and a real prize.
export const EVENTS = [
  { id: "shrine", title: "Shrine of Banked Coals", body: "A shrine still warm. Offer blood, or take its heat?",
    choices: [{ label: "Offer 8 HP → gain a relic", fx: { hp: -8, relic: true } }, { label: "Take the heat → heal 12", fx: { hp: 12 } }] },
  { id: "wandering-smith", title: "The Wandering Smith", body: "She will sharpen one card, for a fair price.",
    choices: [{ label: "Pay 60 gold → upgrade a random card", fx: { gold: -60, upgrade: true } }, { label: "Walk on", fx: {} }] },
  { id: "ash-gambler", title: "Ash Gambler", body: "Double or nothing, friend. The coals decide.",
    choices: [{ label: "Bet 50 gold (50% to win 130)", fx: { gamble: 50 } }, { label: "Keep your gold", fx: {} }] },
  { id: "burnt-library", title: "Burnt Library", body: "One shelf survived. Its pages still smoulder.",
    choices: [{ label: "Study → add a rare card", fx: { rareCard: true } }, { label: "Rest among ashes → heal 10", fx: { hp: 10 } }] },
  { id: "coal-thief", title: "The Coal Thief", body: "A sootling has your purse. Chase it into the dark?",
    choices: [{ label: "Chase → lose 6 HP, gain 90 gold", fx: { hp: -6, gold: 90 } }, { label: "Let it go", fx: {} }] },
  { id: "old-forge", title: "The Old Forge", body: "The anvil remembers every deck it ever armed.",
    choices: [{ label: "Forge → remove a card from your deck", fx: { removeCard: true } }, { label: "Melt coins → +70 gold, lose 4 HP", fx: { gold: 70, hp: -4 } }] },
  { id: "ember-well", title: "Ember Well", body: "Drink deep, or bottle the glow for later?",
    choices: [{ label: "Drink → +6 Max HP", fx: { maxHp: 6 } }, { label: "Bottle it → gain 2 potions", fx: { potions: 2 } }] },
  { id: "paper-confession", title: "Paper Confession", body: "A ghost wants the truth about your last fight.",
    choices: [{ label: "Confess → clear the next enemy's hand, heal 8", fx: { purgeNext: 99, hp: 8 } }, { label: "Lie → gain 45 gold", fx: { gold: 45 } }] },
  { id: "bell-tower", title: "The Cracked Bell", body: "Ring it and something will answer. Something always does.",
    choices: [{ label: "Ring → gain a relic, next foe +3 Strength", fx: { relic: true, armStrength: 3 } }, { label: "Leave it silent", fx: {} }] },
  { id: "slag-market", title: "Slag Market", body: "Everything here is half-melted and half price.",
    choices: [{ label: "Buy a potion for 30 gold", fx: { gold: -30, potions: 1 } }, { label: "Sell a card for 55 gold", fx: { gold: 55, removeCard: true } }] },
  { id: "restless-coals", title: "Restless Coals", body: "They whisper the next enemy's name, over and over.",
    choices: [{ label: "Listen → remove 2 cards from its hand", fx: { purgeNext: 2 } }, { label: "Scatter them → +1 Strength next fight", fx: { nextStrength: 1 } }] },
  { id: "kings-ashes", title: "The King's Ashes", body: "Even kings burn down to a hand of cards.",
    choices: [{ label: "Take his crown → +150 gold, lose 10 HP", fx: { gold: 150, hp: -10 } }, { label: "Bow and heal 14", fx: { hp: 14 } }] },
];

// 120 medals: 12 families x 10 tiers (5 base tiers + 5 mastery tiers at
// double thresholds). main.js checks these against run stats.
const MEDAL_FAMILIES = [
  ["Ember", "damageDealt", [100, 300, 700, 1500, 3000], "damage dealt in a run"],
  ["Wall", "blockGained", [50, 150, 350, 800, 1600], "Block gained in a run"],
  ["Restraint", "fightsWonLight", [1, 3, 6, 10, 15], "fights won arming the next foe with 2 or fewer cards"],
  ["Arsonist", "burnApplied", [10, 30, 70, 150, 300], "Burn applied in a run"],
  ["Hoard", "goldEarned", [100, 300, 600, 1100, 1800], "gold earned in a run"],
  ["Collector", "cardsCollected", [14, 18, 22, 27, 33], "cards in your deck"],
  ["Relic Hunter", "relicsHeld", [1, 3, 5, 8, 11], "relics held at once"],
  ["Bossbane", "bossesSlain", [1, 2, 3, 3, 3], "act bosses slain (tiers 4-5 need Ascension)"],
  ["Untouched", "flawlessFights", [1, 2, 4, 7, 11], "fights won without losing HP"],
  ["Sprinter", "fastFights", [1, 3, 5, 8, 12], "fights won in 3 turns or fewer"],
  ["Survivor", "roomsCleared", [5, 12, 20, 30, 42], "rooms cleared in a run"],
  ["Ascendant", "ascensionWins", [1, 1, 2, 3, 3], "ascension level beaten"],
];

export const MEDALS = MEDAL_FAMILIES.flatMap(([family, stat, tiers, what]) =>
  [...tiers, ...tiers.map((need) => need * 2)].map((need, i) => ({
    id: `${family.toLowerCase().replace(/ /g, "-")}-${i + 1}`,
    family, tier: i + 1, stat, need,
    label: `${family} ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][i]}`,
    text: `${need} ${what}`,
  }))
);

export function earnedMedals(stats, ascensionBeaten = 0) {
  const values = { ...stats, ascensionWins: ascensionBeaten };
  return MEDALS.filter((m) => (values[m.stat] || 0) >= m.need);
}

// 3 ascensions: harder runs for players who beat the King.
export const ASCENSIONS = [
  { level: 1, name: "Ascension I · Hotter Coals", text: "Enemies +15% HP.", enemyHpMul: 1.15, enemyDmg: 0, startHpCut: 0 },
  { level: 2, name: "Ascension II · Sharper Teeth", text: "Enemies +15% HP and +2 damage.", enemyHpMul: 1.15, enemyDmg: 2, startHpCut: 0 },
  { level: 3, name: "Ascension III · The Long Burn", text: "Enemies +30% HP, +3 damage, you start at -10 HP.", enemyHpMul: 1.3, enemyDmg: 3, startHpCut: 10 },
];

export function ascensionFor(level) {
  return ASCENSIONS.find((a) => a.level === level) || { level: 0, name: "No Ascension", enemyHpMul: 1, enemyDmg: 0, startHpCut: 0 };
}

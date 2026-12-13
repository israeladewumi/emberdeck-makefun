// EMBERDECK combat: energy, hand, block, statuses, enemy intents, and
// the one rule - every card you play is dealt into the NEXT enemy's hand,
// so the next fight starts with that enemy already armed by your choices.

import { CARD_BY_ID, cardDefOf, armValueOf } from "./cards.js";
import { ENEMY_BY_ID, ACT_POOLS, bossForAct, phaseForBoss } from "./enemies.js";
import { RELIC_BY_ID } from "./relics.js";
import { makeRng, shuffle, pick, rngInt } from "./map.js";

export function newRunStats() {
  return {
    damageDealt: 0, blockGained: 0, burnApplied: 0, goldEarned: 0,
    fightsWon: 0, fightsWonLight: 0, flawlessFights: 0, fastFights: 0,
    roomsCleared: 0, bossesSlain: 0, cardsPlayed: 0, cardsCollected: 10,
    relicsHeld: 0, elitesSlain: 0, potionsUsed: 0,
  };
}

export function relicFx(run, key) {
  let total = 0;
  for (const id of run.relics) total += RELIC_BY_ID[id].fx[key] || 0;
  return total;
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

function makeEnemy(def, run, scale) {
  const hp = Math.round(def.hp * scale * run.ascension.enemyHpMul);
  return {
    def, name: def.name, hp, maxHp: hp, block: 0,
    strength: 0, weak: 0, vuln: 0, burn: 0,
    cycleAt: 0, isBoss: Boolean(def.phases), phaseLabel: "",
    intent: null, armedBy: [],
  };
}

export function currentCycle(enemy) {
  if (enemy.isBoss) return phaseForBoss(enemy.def, enemy.hp).cycle;
  return enemy.def.cycle;
}

export function refreshIntent(enemy) {
  const cycle = currentCycle(enemy);
  enemy.intent = cycle[enemy.cycleAt % cycle.length];
  if (enemy.isBoss) enemy.phaseLabel = phaseForBoss(enemy.def, enemy.hp).label;
  return enemy.intent;
}

// The armed hand: cards played last fight buff this fight's enemies.
export function applyArmedHand(enemies, armedCards, log) {
  if (!armedCards.length || !enemies.length) return;
  const lead = enemies[0];
  for (const cardId of armedCards) {
    const def = CARD_BY_ID[cardId.replace(/\+$/, "")];
    if (!def) continue;
    const arm = armValueOf(def);
    // Armed Strength caps at +4: a huge turn still hurts, never one-shots.
    if (arm.kind === "attack" || arm.kind === "strength") lead.strength = Math.min(4, lead.strength + 1);
    else lead.block += arm.amount;
    lead.armedBy.push(def.name);
  }
  const atk = armedCards.filter((id) => CARD_BY_ID[id.replace(/\+$/, "")]?.type === "attack").length;
  log.push(`${lead.name} opens armed by ${armedCards.length} of your cards (+${atk} Strength from attacks).`);
}

export function startCombat(run, roomKind) {
  const rng = makeRng(run.seed + run.roomCount * 7919 + run.act * 104729);
  const enemies = [];
  if (roomKind === "boss") {
    enemies.push(makeEnemy(bossForAct(run.act), run, 1));
  } else if (roomKind === "elite") {
    const pool = ACT_POOLS[Math.min(2, run.act)]; // elites draw a tier up
    enemies.push(makeEnemy(ENEMY_BY_ID[pick(rng, pool)], run, 1.35));
    if (rng() < 0.5) enemies.push(makeEnemy(ENEMY_BY_ID[pick(rng, ACT_POOLS[run.act - 1])], run, 1));
  } else {
    const pool = ACT_POOLS[run.act - 1];
    const count = run.floor < 2 ? 1 : 1 + (rng() < 0.62 ? 1 : 0) + (rng() < 0.18 ? 1 : 0);
    for (let i = 0; i < count; i++) enemies.push(makeEnemy(ENEMY_BY_ID[pick(rng, pool)], run, 1));
  }
  const combat = {
    kind: roomKind,
    enemies,
    drawPile: shuffle(rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: relicFx(run, "startBlock"),
    strength: relicFx(run, "startStrength") + (run.nextStrength || 0),
    thorns: relicFx(run, "startThorns"),
    retainBlock: hasRelic(run, "bankers-glove"),
    playedThisFight: [], log: [], floaters: [],
    hpAtStart: run.hp, over: false, won: false, rng,
  };
  run.nextStrength = 0;
  applyArmedHand(enemies, run.armedNext, combat.log);
  if (run.armStrength) { enemies[0].strength += run.armStrength; run.armStrength = 0; }
  run.armedNext = [];
  for (const e of enemies) refreshIntent(e);
  startPlayerTurn(run, combat);
  return combat;
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = shuffle(combat.rng, combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function startPlayerTurn(run, combat) {
  combat.turn += 1;
  if (!combat.retainBlock && combat.turn > 1) combat.block = 0;
  combat.energy = combat.maxEnergy + (combat.turn === 1 ? relicFx(run, "firstTurnEnergy") : 0);
  drawCards(run, combat, 5 + (combat.turn === 1 ? relicFx(run, "firstTurnDraw") : 0));
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

function dealToEnemy(run, combat, enemy, raw) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  run.stats.damageDealt += dmg;
  combat.floaters.push({ target: enemy, text: dmg > 0 ? `-${dmg}` : "blocked", kind: "damage" });
  return dmg;
}

export function damagePlayer(run, combat, raw, source) {
  let dmg = raw;
  if (source && source.weak > 0) dmg = Math.floor(dmg * 0.75);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  combat.floaters.push({ target: "player", text: dmg > 0 ? `-${dmg}` : "blocked", kind: "hurt" });
  if (source && combat.thorns > 0 && source.hp > 0) dealToEnemy(run, combat, source, combat.thorns);
  return dmg;
}

// Play hand[index] at target (default: first living enemy). Returns false
// when the card cannot be afforded. THE RULE lives here: the played card
// is recorded, and when the fight ends it arms the next enemy.
export function playCard(run, combat, index, target) {
  const instance = combat.hand[index];
  if (!instance || combat.over) return false;
  const def = cardDefOf(instance);
  if (def.cost > combat.energy) return false;
  combat.energy -= def.cost;
  combat.hand.splice(index, 1);
  const fx = def.fx;
  const foes = fx.aoe ? livingEnemies(combat) : [target && target.hp > 0 ? target : livingEnemies(combat)[0]].filter(Boolean);

  let dmg = fx.dmg || 0;
  if (fx.dmgFromBlock) dmg = combat.block;
  if (fx.dmgPerArmed) dmg = fx.dmgPerArmed * combat.playedThisFight.length;
  if (dmg > 0) {
    for (const foe of foes) {
      for (let hit = 0; hit < (fx.hits || 1); hit++) {
        if (foe.hp > 0) dealToEnemy(run, combat, foe, dmg + combat.strength);
      }
    }
  }
  if (fx.block) { combat.block += fx.block; run.stats.blockGained += fx.block; }
  if (fx.burn) for (const foe of foes) { foe.burn += fx.burn; run.stats.burnApplied += fx.burn; }
  if (fx.weak) for (const foe of foes) foe.weak += fx.weak;
  if (fx.vuln) for (const foe of foes) foe.vuln += fx.vuln;
  if (fx.strength) combat.strength += fx.strength;
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(run, combat, fx.draw);
  if (fx.retain) combat.retainBlock = true;
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  if (fx.purgeNext) {
    const cut = Math.min(fx.purgeNext, combat.playedThisFight.length);
    combat.playedThisFight.splice(0, cut);
    combat.log.push(`${def.name} claws ${cut} card(s) back out of the next enemy's hand.`);
  }
  // The one rule, plus any extra arming the card itself demands.
  combat.playedThisFight.push(instance.baseId || instance.id);
  for (let i = 0; i < (fx.armNext || 0); i++) combat.playedThisFight.push(instance.baseId || instance.id);
  run.stats.cardsPlayed += 1;
  if (fx.exhaust) combat.exhaustPile.push(instance);
  else combat.discard.push(instance);
  checkCombatEnd(run, combat);
  return true;
}

export function usePotion(run, combat, potionDef) {
  const fx = potionDef.fx;
  const foes = fx.aoe ? livingEnemies(combat) : livingEnemies(combat).slice(0, 1);
  if (fx.dmg) for (const foe of foes) dealToEnemy(run, combat, foe, fx.dmg);
  if (fx.block) { combat.block += fx.block; run.stats.blockGained += fx.block; }
  if (fx.weak) for (const foe of foes) foe.weak += fx.weak;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.strength) combat.strength += fx.strength;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(run, combat, fx.draw);
  run.stats.potionsUsed += 1;
  combat.log.push(`You drink ${potionDef.name}. Potions never arm the next enemy.`);
  checkCombatEnd(run, combat);
}

export function endPlayerTurn(run, combat) {
  if (combat.over) return;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  for (const enemy of livingEnemies(combat)) {
    // Burn ticks before the enemy acts, then fades by one.
    if (enemy.burn > 0) {
      dealToEnemy(run, combat, enemy, enemy.burn + relicFx(run, "burnBonus"));
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const intent = enemy.intent;
    if (intent.kind === "attack") {
      for (let hit = 0; hit < (intent.hits || 1); hit++) {
        damagePlayer(run, combat, intent.amount + enemy.strength + run.ascension.enemyDmg, enemy);
        if (run.hp <= 0) break;
      }
    } else if (intent.kind === "block") enemy.block += intent.amount;
    else if (intent.kind === "buff") enemy.strength += intent.amount;
    else if (intent.kind === "debuff") {
      if (intent.label === "Weak") combat.weakTurns = (combat.weakTurns || 0) + intent.amount;
      else combat.vulnTurns = (combat.vulnTurns || 0) + intent.amount;
      combat.log.push(`${enemy.name} marks you: ${intent.label} ${intent.amount}.`);
    } else if (intent.kind === "summon") {
      const pool = ACT_POOLS[run.act - 1];
      const minion = makeEnemy(ENEMY_BY_ID[pool[0]], run, 0.8);
      refreshIntent(minion);
      combat.enemies.push(minion);
      combat.log.push(`${enemy.name} summons a ${minion.name}!`);
    }
    enemy.cycleAt += 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    refreshIntent(enemy);
    if (run.hp <= 0) break;
  }
  if (run.hp <= 0 && hasRelic(run, "phoenix-feather") && !run.revived) {
    run.revived = true;
    run.hp = Math.ceil(run.maxHp * 0.3);
    combat.log.push("The Phoenix Feather burns: you rise at 30% HP!");
  }
  checkCombatEnd(run, combat);
  if (!combat.over) startPlayerTurn(run, combat);
}

export function checkCombatEnd(run, combat) {
  if (combat.over) return;
  if (run.hp <= 0) { combat.over = true; combat.won = false; return; }
  if (!livingEnemies(combat).length) {
    combat.over = true;
    combat.won = true;
    // THE RULE: everything you played is dealt to the next enemy.
    run.armedNext = [...combat.playedThisFight];
    run.stats.fightsWon += 1;
    if (combat.playedThisFight.length <= 2) run.stats.fightsWonLight += 1;
    if (run.hp >= combat.hpAtStart) run.stats.flawlessFights += 1;
    if (combat.turn <= 3) run.stats.fastFights += 1;
    if (combat.kind === "elite") run.stats.elitesSlain += 1;
    if (combat.kind === "boss") run.stats.bossesSlain += 1;
    const baseGold = combat.kind === "boss" ? 90 : combat.kind === "elite" ? 55 : 18 + rngInt(combat.rng, 16);
    const gold = Math.round(baseGold * (1 + relicFx(run, "goldBonus")));
    run.gold += gold;
    run.stats.goldEarned += gold;
    combat.goldWon = gold;
    const heal = relicFx(run, "healAfterFight");
    if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  }
}

// Score with its arithmetic shown on the HUD, exactly as computed here.
export function computeScore(run) {
  const parts = {
    rooms: run.stats.roomsCleared * 8000,
    bosses: run.stats.bossesSlain * 100000,
    elites: run.stats.elitesSlain * 24000,
    damage: run.stats.damageDealt * 120,
    gold: run.stats.goldEarned * 80,
    medals: run.medalsEarned * 15000,
    hpLeft: Math.max(0, run.hp) * 500,
    ascension: run.ascension.level * 80000,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { parts, total };
}

export function scoreMathLine(run) {
  const { parts, total } = computeScore(run);
  const n = (v) => v.toLocaleString("en-GB");
  const terms = [
    ["rooms", parts.rooms], ["bosses", parts.bosses], ["elites", parts.elites],
    ["damage", parts.damage], ["gold", parts.gold], ["medals", parts.medals],
    ["HP", parts.hpLeft], ["ascension", parts.ascension],
  ].filter(([, v]) => v > 0).map(([k, v]) => `${k} ${n(v)}`);
  return `SCORE ${n(total)} = ${terms.join(" + ")}`;
}

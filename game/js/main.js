// EMBERDECK main: run state, screens (title, map, combat, reward, shop,
// rest, event, codex, victory/defeat) and the staged screenshot states.
// THE RULE: every card you play is dealt into the NEXT enemy's hand.

import { CARDS, CARD_BY_ID, STARTER_DECK, cardDefOf } from "./cards.js";
import { ENEMY_BY_ID, bossForAct } from "./enemies.js";
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID, EVENTS, earnedMedals, ascensionFor } from "./relics.js";
import { buildRunMap, reachableRooms, makeRng, shuffle, pick, ACT_NAMES } from "./map.js";
import {
  newRunStats, startCombat, playCard, endPlayerTurn, usePotion,
  livingEnemies, computeScore, relicFx, hasRelic, refreshIntent,
} from "./combat.js";
import {
  W, H, INK, PARCHMENT, EMBER, GOLD, panel, text, fitText, wrapText, roundRect,
  drawBackdrop, drawEnemyPortrait, drawPlayer, drawCard, drawTopHud,
  drawRelicShelf, drawArmedTray, drawHpBar, drawIntentBadge, drawMap, drawCodex,
  drawCombatChips, drawFloaters, drawBossPhaseBar, drawPotionFlask,
} from "./render.js";
import { Input } from "./input.js";
import { ensureAudio, toggleMute, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
document.getElementById("fallback")?.remove();

export function newRun(seed = 20261212, ascensionLevel = 0) {
  const ascension = ascensionFor(ascensionLevel);
  const run = {
    seed, act: 1, floor: 0, roomCount: 0, currentRoomId: null,
    hp: 80 - ascension.startHpCut, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, baseId: id, upgraded: false })),
    relics: [], potions: ["fire-flask"], armedNext: [],
    ascension, ascensionBeaten: 0, revived: false,
    nextStrength: 0, armStrength: 0, medalsEarned: 0,
    stats: newRunStats(), maps: buildRunMap(seed),
  };
  return run;
}

const game = {
  screen: "title",
  run: newRun(),
  combat: null,
  reward: null, shop: null, event: null, message: "",
  selectedTarget: null, codexFrom: "map", t: 0,
  ascensionChoice: 0,
};

function refreshMedals() {
  game.run.stats.cardsCollected = game.run.deck.length;
  game.run.stats.relicsHeld = game.run.relics.length;
  game.run.medalsEarned = earnedMedals(game.run.stats, game.run.ascensionBeaten).length;
}

function gainRelic(run, rng) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) { run.gold += 80; return "80 gold (relic shelf full)"; }
  const relic = pick(rng, pool);
  run.relics.push(relic.id);
  if (relic.fx.maxHp) { run.maxHp += relic.fx.maxHp; run.hp += relic.fx.maxHp; }
  refreshMedals();
  return relic.name;
}

function randomCardReward(rng, forceRarity) {
  const roll = rng();
  const rarity = forceRarity || (roll < 0.62 ? "common" : roll < 0.9 ? "uncommon" : "rare");
  return pick(rng, CARDS.filter((c) => c.rarity === rarity));
}

function enterRoom(room) {
  const run = game.run;
  run.currentRoomId = room.id;
  run.floor = room.floor;
  run.roomCount += 1;
  const rng = makeRng(run.seed + run.roomCount * 31337);
  if (room.kind === "fight" || room.kind === "elite" || room.kind === "boss") {
    game.combat = startCombat(run, room.kind);
    game.screen = "combat";
    game.message = game.combat.log[0] || "";
  } else if (room.kind === "rest") {
    game.screen = "rest";
  } else if (room.kind === "shop") {
    const discount = 1 - relicFx(run, "shopDiscount");
    game.shop = {
      cards: [0, 1, 2].map(() => {
        const def = randomCardReward(rng);
        return { def, price: Math.round((def.rarity === "rare" ? 160 : def.rarity === "uncommon" ? 90 : 55) * discount), sold: false };
      }),
      relicPrice: Math.round(150 * discount), relicSold: false,
      potionPrice: Math.round(45 * discount), potionSold: false,
      removePrice: Math.round(75 * discount), removed: false,
    };
    game.screen = "shop";
  } else if (room.kind === "treasure") {
    const name = gainRelic(run, rng);
    game.message = `Treasure! You take the ${name}.`;
    finishRoom();
  } else {
    game.event = pick(rng, EVENTS);
    game.screen = "event";
  }
  refreshMedals();
}

function finishRoom() {
  const run = game.run;
  const floors = run.maps[run.act - 1];
  const room = floors.flat().find((r) => r.id === run.currentRoomId);
  if (room) room.done = true;
  run.stats.roomsCleared += 1;
  refreshMedals();
  if (room && room.kind === "boss") {
    if (run.act >= 3) {
      run.ascensionBeaten = Math.max(run.ascensionBeaten, run.ascension.level);
      refreshMedals();
      game.screen = "victory";
      sfx.win();
      return;
    }
    run.act += 1;
    run.currentRoomId = null;
    run.floor = 0;
    run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.25));
    game.message = `${ACT_NAMES[run.act - 1]} — the road climbs. Healed 25%.`;
  }
  game.screen = "map";
}

function combatFinished() {
  const run = game.run;
  const combat = game.combat;
  if (!combat.won) {
    game.screen = "defeat";
    sfx.lose();
    return;
  }
  sfx.win();
  const rng = makeRng(run.seed + run.roomCount * 5557);
  const choices = [randomCardReward(rng), randomCardReward(rng), randomCardReward(rng)];
  game.reward = {
    choices, gold: combat.goldWon || 0,
    relic: combat.kind === "elite" || combat.kind === "boss" ? gainRelic(run, rng) : null,
    potion: rng() < 0.4 ? pick(rng, POTIONS) : null,
    armed: run.armedNext.length,
  };
  if (game.reward.potion && run.potions.length < 3) run.potions.push(game.reward.potion.id);
  game.screen = "reward";
  refreshMedals();
}

function applyEventFx(fx) {
  const run = game.run;
  const rng = makeRng(run.seed + run.roomCount * 9991);
  const notes = [];
  if (fx.hp) { run.hp = Math.min(run.maxHp, run.hp + fx.hp); notes.push(`${fx.hp > 0 ? "+" : ""}${fx.hp} HP`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) { game.message = "Not enough gold."; return false; }
    run.gold += fx.gold;
    if (fx.gold > 0) run.stats.goldEarned += fx.gold;
    notes.push(`${fx.gold > 0 ? "+" : ""}${fx.gold} gold`);
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) { game.message = "Not enough gold to bet."; return false; }
    run.gold -= fx.gamble;
    if (rng() < 0.5) { run.gold += 130; run.stats.goldEarned += 130; notes.push("the coals smile: +130 gold"); }
    else notes.push("the coals take your bet");
  }
  if (fx.relic) notes.push(`relic: ${gainRelic(run, rng)}`);
  if (fx.rareCard) {
    const def = randomCardReward(rng, "rare");
    run.deck.push({ id: def.id, baseId: def.id, upgraded: false });
    notes.push(`added ${def.name}`);
  }
  if (fx.upgrade) {
    const plain = run.deck.filter((c) => !c.upgraded);
    if (plain.length) { pick(rng, plain).upgraded = true; notes.push("a card is sharpened (+)"); }
  }
  if (fx.removeCard && run.deck.length > 5) {
    const idx = run.deck.findIndex((c) => c.baseId === "ember-jab" || c.baseId === "ash-guard");
    run.deck.splice(idx >= 0 ? idx : 0, 1);
    notes.push("a card leaves your deck");
  }
  if (fx.potions) {
    for (let i = 0; i < fx.potions && run.potions.length < 3; i++) run.potions.push(pick(rng, POTIONS).id);
    notes.push("potions bottled");
  }
  if (fx.purgeNext) {
    const cut = Math.min(fx.purgeNext, run.armedNext.length);
    run.armedNext.splice(0, cut);
    notes.push(`next foe disarmed of ${cut} cards`);
  }
  if (fx.armStrength) { run.armStrength += fx.armStrength; notes.push("the next foe hears the bell"); }
  if (fx.nextStrength) { run.nextStrength += fx.nextStrength; notes.push("+1 Strength next fight"); }
  game.message = notes.length ? notes.join(" · ") : "You walk on.";
  if (run.hp <= 0) { game.screen = "defeat"; return true; }
  finishRoom();
  return true;
}

// ---------- drawing screens ----------

function button(regions, x, y, w, h, label, action, extra = {}, colour = "#7a2e1d") {
  panel(ctx, x, y, w, h, colour, GOLD);
  text(ctx, label, x + w / 2, y + h / 2 + 1, 17, "#fff8ea", "center", true);
  regions.push({ x, y, w, h, action, ...extra });
}

function drawTitle(regions) {
  drawBackdrop(ctx, 1, game.t);
  drawPlayer(ctx, 300, 400, 1.5);
  drawEnemyPortrait(ctx, bossForAct(3), 980, 390, 1.55);
  text(ctx, "EMBERDECK", W / 2, 120, 84, GOLD, "center", true);
  text(ctx, "THE CARDS YOU PLAY ARM THE NEXT ENEMY", W / 2, 178, 27, "#fff8ea", "center", true);
  text(ctx, "Win big now, and the next foe opens holding your best cards. Restraint is a weapon.", W / 2, 214, 18, "#e8cfa3", "center");
  panel(ctx, 340, 248, 600, 118);
  const lines = [
    "36 cards in 3 rarities · 18 enemy kinds in 6 families · 3 bosses x 3 phases",
    "3 acts · 45 branching rooms · 12 relics · 6 potions · 12 events · 60 medals",
    "3 ascensions for those who beat the Unburnt King",
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 282 + i * 32, 17.5, PARCHMENT, "center", true));
  button(regions, 490, 404, 300, 58, "▶  START THE RUN", "start");
  [0, 1, 2, 3].forEach((level) => {
    const x = 400 + level * 124;
    button(regions, x, 486, 112, 42, level === 0 ? "Normal" : `Asc. ${["", "I", "II", "III"][level]}`,
      "ascension", { level }, game.ascensionChoice === level ? "#a85a2a" : "rgba(43,26,16,0.85)");
  });
  text(ctx, "click cards to play · 1-9 keys · E end turn · C codex · M mute", W / 2, 566, 15, "#e8cfa3", "center");
  text(ctx, "a roguelike deckbuilder about the price of a big turn", W / 2, 596, 15, "#ffb98a", "center");
}

function drawCombat(regions) {
  const run = game.run;
  const combat = game.combat;
  drawBackdrop(ctx, run.act, game.t);
  drawTopHud(ctx, run);
  drawRelicShelf(ctx, run);
  drawArmedTray(ctx, run, combat);
  const foes = livingEnemies(combat);
  // boss / elite banner
  if (combat.kind !== "fight") {
    const boss = foes.find((e) => e.isBoss);
    text(ctx, boss ? `${boss.name} — ${boss.phaseLabel}` : "♞ ELITE FIGHT — a relic waits",
      470, 92, 21, "#ff9a7a", "center", true);
  } else {
    text(ctx, `${ACT_NAMES[run.act - 1]} · floor ${run.floor + 1}/15 · turn ${combat.turn}`, 470, 92, 17, "#e8cfa3", "center", true);
  }
  // player
  drawPlayer(ctx, 190, 322, 1.12);
  text(ctx, "EMBER-KEEPER", 190, 438, 15, "#fff8ea", "center", true);
  drawHpBar(ctx, 100, 452, 180, run.hp, run.maxHp, combat.block);
  const playerStatus = [
    combat.strength ? `STR ${combat.strength}` : "",
    combat.thorns ? `Thorns ${combat.thorns}` : "",
    combat.retainBlock ? "Block retained" : "",
  ].filter(Boolean).join(" · ");
  if (playerStatus) text(ctx, playerStatus, 190, 486, 13.5, "#ffd68c", "center", true);
  // energy orbs
  for (let i = 0; i < Math.max(combat.maxEnergy, combat.energy); i++) {
    ctx.fillStyle = i < combat.energy ? EMBER : "rgba(60,40,26,0.9)";
    ctx.beginPath(); ctx.arc(128 + i * 42, 526, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, "◆", 128 + i * 42, 527, 15, "#fff", "center", true);
  }
  text(ctx, `ENERGY ${combat.energy}`, 190, 556, 14, GOLD, "center", true);
  // potions
  run.potions.forEach((id, i) => {
    const x = 18 + i * 64, y = 622;
    panel(ctx, x, y, 56, 56, "rgba(43,26,16,0.9)", GOLD);
    drawPotionFlask(ctx, id, x + 28, y + 19);
    text(ctx, POTION_BY_ID[id].name.split(" ")[0], x + 28, y + 43, 10, PARCHMENT, "center", true);
    regions.push({ x, y, w: 56, h: 56, action: "potion", index: i });
  });
  // enemies
  const slots = foes.length === 1 ? [720] : foes.length === 2 ? [580, 860] : [500, 720, 940];
  foes.forEach((enemy, i) => {
    const cx = slots[i] || 720;
    const scale = enemy.isBoss ? 1.5 : 1.12;
    // boss intent sits beside the crown, never on it
    drawIntentBadge(ctx, enemy, enemy.isBoss ? cx + 208 : cx, enemy.isBoss ? 222 : 212);
    drawEnemyPortrait(ctx, enemy.def, cx, 338, scale, enemy.hp < enemy.maxHp * 0.4);
    text(ctx, enemy.name, cx, 440, enemy.isBoss ? 19 : 16, "#fff8ea", "center", true);
    drawHpBar(ctx, cx - 95, 454, 190, enemy.hp, enemy.maxHp, enemy.block);
    if (enemy.armedBy.length) {
      const shown = enemy.armedBy.slice(0, 2).join(", ");
      const extra = enemy.armedBy.length - 2;
      panel(ctx, cx - 132, 476, 264, 21, "rgba(74,20,14,0.92)", "#c0392b");
      fitText(ctx, `⚠ armed by your ${shown}${extra > 0 ? ` +${extra} more` : ""}`,
        cx, 487, 254, 12.5, "#ffb98a", "center", true);
    }
    regions.push({ x: cx - 95, y: 250, w: 190, h: 250, action: "target", enemy });
  });
  drawCombatChips(ctx, run, combat);
  const bossFoe = foes.find((e) => e.isBoss);
  if (bossFoe) drawBossPhaseBar(ctx, bossFoe, 461, 188);
  drawFloaters(ctx, combat, slots);
  // log line
  if (game.message) fitText(ctx, game.message, 470, 122, 820, 14.5, "#ffd68c", "center", true);
  // piles + end turn
  panel(ctx, 1086, 622, 168, 56, "rgba(43,26,16,0.9)");
  text(ctx, `🂠 draw ${combat.drawPile.length} · discard ${combat.discard.length}`, 1170, 642, 14, PARCHMENT, "center", true);
  text(ctx, `exhausted ${combat.exhaustPile.length} · deck ${run.deck.length}`, 1170, 664, 13, "#e8cfa3", "center");
  button(regions, 1086, 540, 168, 58, "END TURN ⏎", "endTurn", {}, "#922b21");
  text(ctx, "intents shown: plan around them", 1170, 612, 12.5, "#e8cfa3", "center");
  // hand
  const hand = combat.hand;
  const cardW = 148, gap = Math.min(158, (900 - cardW) / Math.max(1, hand.length - 1 || 1));
  const startX = 640 - ((hand.length - 1) * gap + cardW) / 2;
  hand.forEach((instance, i) => {
    const def = cardDefOf(instance);
    const x = startX + i * gap;
    const hovered = input.hover && input.hover.action === "card" && input.hover.index === i;
    drawCard(ctx, instance, x, 502, cardW, 208, { affordable: def.cost <= combat.energy, lift: hovered });
    text(ctx, String(i + 1), x + cardW - 14, 518, 13, "#6e4525", "center", true);
    regions.push({ x, y: 502, w: cardW, h: 208, action: "card", index: i });
  });
  if (!hand.length) text(ctx, "hand empty — end the turn", 640, 596, 17, "#e8cfa3", "center", true);
}

function drawReward(regions) {
  const run = game.run;
  const reward = game.reward;
  drawBackdrop(ctx, run.act, game.t);
  drawTopHud(ctx, run);
  drawArmedTray(ctx, run, null);
  text(ctx, "VICTORY — CHOOSE A CARD", 470, 120, 34, GOLD, "center", true);
  text(ctx, `+${reward.gold} gold${reward.relic ? ` · relic: ${reward.relic}` : ""}${reward.potion ? ` · potion: ${reward.potion.name}` : ""}`,
    470, 158, 18, PARCHMENT, "center", true);
  text(ctx, reward.armed
    ? `⚠ but the next enemy now holds ${reward.armed} of your cards`
    : "a restrained win: the next enemy holds nothing of yours",
    470, 188, 17, "#ff9a7a", "center", true);
  reward.choices.forEach((def, i) => {
    const x = 150 + i * 230;
    drawCard(ctx, { id: def.id, baseId: def.id }, x, 240, 190, 268);
    regions.push({ x, y: 240, w: 190, h: 268, action: "rewardCard", index: i });
  });
  button(regions, 360, 548, 220, 52, "Skip the card", "rewardSkip");
  drawRelicShelf(ctx, run);
}

function drawRest(regions) {
  const run = game.run;
  drawBackdrop(ctx, run.act, game.t);
  drawTopHud(ctx, run);
  drawPlayer(ctx, 640, 330, 1.5);
  text(ctx, "🔥 REST BY THE BANKED COALS", W / 2, 128, 34, GOLD, "center", true);
  text(ctx, `HP ${run.hp}/${run.maxHp} · next foe armed with ${run.armedNext.length} cards`, W / 2, 168, 17, PARCHMENT, "center");
  button(regions, 330, 520, 280, 60, `Sleep: heal ${Math.ceil(run.maxHp * 0.3)} HP`, "restHeal");
  button(regions, 670, 520, 280, 60, "Sharpen: upgrade a card", "restUpgrade");
}

function drawShop(regions) {
  const run = game.run;
  const shop = game.shop;
  drawBackdrop(ctx, run.act, game.t);
  drawTopHud(ctx, run);
  text(ctx, "◉ THE SLAG SHOP", W / 2, 104, 36, GOLD, "center", true);
  text(ctx, `you carry ${run.gold} gold · prices include your relics`, W / 2, 140, 16, PARCHMENT, "center");
  shop.cards.forEach((item, i) => {
    const x = 120 + i * 250;
    if (!item.sold) {
      drawCard(ctx, { id: item.def.id, baseId: item.def.id }, x, 180, 180, 254);
      button(regions, x + 20, 452, 140, 44, `Buy ${item.price}◉`, "shopCard", { index: i },
        run.gold >= item.price ? "#7a2e1d" : "rgba(60,40,26,0.9)");
    } else text(ctx, "SOLD", x + 90, 300, 26, "#ff9a7a", "center", true);
  });
  const side = [
    ["shopRelic", shop.relicSold ? "Relic SOLD" : `Random relic ${shop.relicPrice}◉`, shop.relicPrice, shop.relicSold],
    ["shopPotion", shop.potionSold ? "Potion SOLD" : `Potion ${shop.potionPrice}◉`, shop.potionPrice, shop.potionSold],
    ["shopRemove", shop.removed ? "Card removed" : `Remove a card ${shop.removePrice}◉`, shop.removePrice, shop.removed],
  ];
  side.forEach(([action, label, price, done], i) => {
    button(regions, 920, 190 + i * 86, 300, 62, label, action, {},
      done || run.gold < price ? "rgba(60,40,26,0.9)" : "#7a2e1d");
  });
  if (game.message) text(ctx, game.message, W / 2, 540, 16, "#ffd68c", "center", true);
  button(regions, 520, 586, 240, 54, "Leave the shop →", "leave");
  drawRelicShelf(ctx, run);
}

function drawEvent(regions) {
  const run = game.run;
  const event = game.event;
  drawBackdrop(ctx, run.act, game.t);
  drawTopHud(ctx, run);
  panel(ctx, 290, 150, 700, 360);
  text(ctx, `?  ${event.title}`, W / 2, 206, 30, GOLD, "center", true);
  wrapText(ctx, event.body, W / 2, 262, 600, 19, PARCHMENT, 26);
  text(ctx, `HP ${run.hp}/${run.maxHp} · gold ${run.gold} · next foe armed with ${run.armedNext.length} cards`,
    W / 2, 330, 15, "#ffb98a", "center", true);
  event.choices.forEach((choice, i) => {
    button(regions, 390, 378 + i * 72, 500, 56, choice.label, "eventChoice", { index: i });
  });
  if (game.message) text(ctx, game.message, W / 2, 570, 16, "#ffd68c", "center", true);
}

function drawEnd(regions, won) {
  const run = game.run;
  drawBackdrop(ctx, 3, game.t);
  drawTopHud(ctx, run);
  if (won) drawPlayer(ctx, 640, 330, 1.7);
  else drawEnemyPortrait(ctx, bossForAct(run.act), 640, 330, 1.6);
  text(ctx, won ? "♛ THE UNBURNT KING FALLS" : "THE EMBERS GO OUT", W / 2, 120, 42, GOLD, "center", true);
  const { parts, total } = computeScore(run);
  panel(ctx, 390, 452, 500, 168);
  const lines = [
    `rooms ${run.stats.roomsCleared}/45 · bosses ${run.stats.bossesSlain}/3 · elites ${run.stats.elitesSlain}`,
    `damage ${run.stats.damageDealt} · gold earned ${run.stats.goldEarned} · medals ${run.medalsEarned}/60`,
    `deck ${run.deck.length} cards · relics ${run.relics.length}/12 · HP left ${Math.max(0, run.hp)}`,
    `SCORE ${total.toLocaleString("en-GB")} (rooms ${parts.rooms.toLocaleString("en-GB")} + bosses ${parts.bosses.toLocaleString("en-GB")} + medals ${parts.medals.toLocaleString("en-GB")} + …)`,
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 486 + i * 34, 16.5, PARCHMENT, "center", true));
  button(regions, 500, 642, 280, 52, won ? "Run it hotter (Ascension +1)" : "▶  NEW RUN", "restart");
}

function render() {
  const regions = [];
  refreshMedals();
  if (game.screen === "title") drawTitle(regions);
  else if (game.screen === "map") {
    const floors = game.run.maps[game.run.act - 1];
    const reachable = reachableRooms(floors, game.run.currentRoomId).map((r) => r.id);
    regions.push(...drawMap(ctx, game.run, floors, reachable, input.hover?.room?.id));
    if (game.message) text(ctx, game.message, W / 2, 700, 15, "#ffd68c", "center", true);
  } else if (game.screen === "combat") drawCombat(regions);
  else if (game.screen === "reward") drawReward(regions);
  else if (game.screen === "rest") drawRest(regions);
  else if (game.screen === "shop") drawShop(regions);
  else if (game.screen === "event") drawEvent(regions);
  else if (game.screen === "codex") {
    drawCodex(ctx, game.run);
    regions.push({ x: 0, y: 0, w: W, h: H, action: "codexBack" });
  } else if (game.screen === "victory") drawEnd(regions, true);
  else if (game.screen === "defeat") drawEnd(regions, false);
  input.setRegions(regions);
}

// ---------- actions ----------

function handleAction(region) {
  ensureAudio();
  const run = game.run;
  const rng = makeRng(run.seed + run.roomCount * 424243 + game.t * 7);
  switch (region.action) {
    case "key": {
      const key = region.key;
      if (key === "m") { game.message = toggleMute() ? "muted" : "sound on"; }
      else if (key === "c") {
        if (game.screen === "codex") game.screen = game.codexFrom;
        else if (["map", "combat", "title"].includes(game.screen)) { game.codexFrom = game.screen === "title" ? "map" : game.screen; game.screen = "codex"; }
      } else if (game.screen === "combat" && /^[1-9]$/.test(key)) {
        playHandCard(Number(key) - 1);
      } else if (game.screen === "combat" && (key === "e" || key === "enter")) {
        doEndTurn();
      } else if (game.screen === "title" && key === "enter") startRun();
      break;
    }
    case "ascension": game.ascensionChoice = region.level; break;
    case "start": startRun(); break;
    case "restart":
      if (game.screen === "victory") game.ascensionChoice = Math.min(3, game.ascensionChoice + 1);
      startRun();
      break;
    case "room": game.message = ""; enterRoom(region.room); break;
    case "target": game.selectedTarget = region.enemy; game.message = `targeting ${region.enemy.name}`; break;
    case "card": playHandCard(region.index); break;
    case "potion": {
      const id = run.potions[region.index];
      if (id && game.combat && !game.combat.over) {
        run.potions.splice(region.index, 1);
        usePotion(run, game.combat, POTION_BY_ID[id]);
        sfx.card();
        if (game.combat.over) combatFinished();
      }
      break;
    }
    case "endTurn": doEndTurn(); break;
    case "rewardCard": {
      const def = game.reward.choices[region.index];
      run.deck.push({ id: def.id, baseId: def.id, upgraded: false });
      game.message = `${def.name} joins your deck (${run.deck.length} cards).`;
      sfx.gold();
      finishRoom();
      break;
    }
    case "rewardSkip": game.message = "You keep the deck lean."; finishRoom(); break;
    case "restHeal":
      run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.3));
      game.message = `Rested. HP ${run.hp}/${run.maxHp}.`;
      finishRoom();
      break;
    case "restUpgrade": {
      const plain = run.deck.filter((c) => !c.upgraded);
      if (plain.length) {
        const chosen = pick(rng, plain);
        chosen.upgraded = true;
        game.message = `${cardDefOf(chosen).name} sharpened at the coals.`;
      }
      finishRoom();
      break;
    }
    case "shopCard": {
      const item = game.shop.cards[region.index];
      if (!item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push({ id: item.def.id, baseId: item.def.id, upgraded: false });
        game.message = `Bought ${item.def.name}.`;
        sfx.gold();
      }
      break;
    }
    case "shopRelic":
      if (!game.shop.relicSold && run.gold >= game.shop.relicPrice) {
        run.gold -= game.shop.relicPrice;
        game.shop.relicSold = true;
        game.message = `Relic: ${gainRelic(run, rng)}`;
        sfx.relic();
      }
      break;
    case "shopPotion":
      if (!game.shop.potionSold && run.gold >= game.shop.potionPrice && run.potions.length < 3) {
        run.gold -= game.shop.potionPrice;
        game.shop.potionSold = true;
        const potion = pick(rng, POTIONS);
        run.potions.push(potion.id);
        game.message = `Bottled ${potion.name}.`;
      }
      break;
    case "shopRemove":
      if (!game.shop.removed && run.gold >= game.shop.removePrice && run.deck.length > 5) {
        run.gold -= game.shop.removePrice;
        game.shop.removed = true;
        const idx = run.deck.findIndex((c) => c.baseId === "ember-jab" || c.baseId === "ash-guard");
        const [gone] = run.deck.splice(idx >= 0 ? idx : 0, 1);
        game.message = `${cardDefOf(gone).name} leaves the deck.`;
      }
      break;
    case "leave": game.message = ""; finishRoom(); break;
    case "eventChoice": applyEventFx(game.event.choices[region.index].fx); break;
    case "codexBack": game.screen = game.codexFrom; break;
  }
  refreshMedals();
  render();
}

function startRun() {
  game.run = newRun(20261212 + Math.floor(game.t), game.ascensionChoice);
  game.combat = null;
  game.message = "Act I: pick a lit room. Remember — your cards arm the next enemy.";
  game.screen = "map";
  refreshMedals();
}

function playHandCard(index) {
  const combat = game.combat;
  if (!combat || combat.over) return;
  const before = livingEnemies(combat).reduce((n, e) => n + e.hp, 0);
  if (playCard(game.run, combat, index, game.selectedTarget)) {
    const after = livingEnemies(combat).reduce((n, e) => n + e.hp, 0);
    if (after < before) sfx.hit(); else sfx.card();
    game.message = combat.log[combat.log.length - 1] || "";
    if (combat.over) combatFinished();
  } else {
    game.message = "Not enough energy for that card.";
  }
}

function doEndTurn() {
  const combat = game.combat;
  if (!combat || combat.over) return;
  const hpBefore = game.run.hp;
  endPlayerTurn(game.run, combat);
  if (game.run.hp < hpBefore) sfx.hurt(); else sfx.turn();
  game.message = combat.log[combat.log.length - 1] || `Turn ${combat.turn}: the tray holds ${combat.playedThisFight.length} armed cards.`;
  if (combat.over) combatFinished();
}

const input = new Input(canvas);
input.onAction = handleAction;

// ---------- staged screenshot states (real systems, late-run states) ----------

function stageRun(act, floor, hp, gold, relicIds, deckExtra, stats) {
  const run = newRun(20261212, act === 3 ? 2 : 0);
  run.act = act;
  run.floor = floor;
  run.roomCount = (act - 1) * 15 + floor;
  run.maxHp = 84;
  run.hp = hp;
  run.gold = gold;
  run.relics = [...relicIds];
  for (const id of deckExtra) run.deck.push({ id, baseId: id, upgraded: id.endsWith("+") });
  run.deck = run.deck.map((c) => ({ ...c, baseId: c.baseId.replace(/\+$/, ""), id: c.id.replace(/\+$/, "") }));
  Object.assign(run.stats, stats);
  run.potions = ["fire-flask", "stone-skin", "swift-ash"];
  game.run = run;
  refreshMedals();
  return run;
}

function stageCombat(stage) {
  if (stage === 1) {
    // Cover: Act II elite, the tray already loaded, intents readable.
    const run = stageRun(2, 9, 57, 214,
      ["ember-locket", "brass-bellows", "soot-mirror", "forge-hammer", "cinder-cloak"],
      ["wildfire", "feint", "bellows", "shield-wall", "slow-burn", "glass-knife", "second-wind", "molten-lash"],
      { damageDealt: 842, blockGained: 388, burnApplied: 46, goldEarned: 612, fightsWon: 11, fightsWonLight: 4, flawlessFights: 3, fastFights: 5, roomsCleared: 24, bossesSlain: 1, elitesSlain: 2, cardsPlayed: 63 });
    run.armedNext = ["ember-jab", "ash-guard", "cinder-cut", "twin-sparks"];
    game.combat = startCombat(run, "elite");
    const combat = game.combat;
    combat.turn = 3;
    combat.energy = 2;
    combat.block = 11;
    combat.strength = 2;
    combat.hand = ["wildfire", "feint", "shield-wall", "twin-sparks", "kindle"]
      .map((id) => ({ id, baseId: id, upgraded: false }));
    combat.playedThisFight = ["ember-jab", "cinder-cut", "ash-guard", "poke-the-fire"];
    combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.62);
    combat.enemies[0].burn = 4;
    combat.enemies[0].block = 6;
    if (combat.enemies.length === 1) {
      const def = ENEMY_BY_ID["iron-quire"];
      const minion = {
        def, name: def.name, hp: Math.floor(def.hp * 0.7), maxHp: def.hp, block: 4,
        strength: 1, weak: 0, vuln: 2, burn: 0, cycleAt: 1, isBoss: false,
        phaseLabel: "", intent: null, armedBy: [],
      };
      refreshIntent(minion);
      combat.enemies.push(minion);
    }
    combat.floaters = [
      { target: combat.enemies[0], text: "-18", kind: "damage" },
      { target: combat.enemies[1], text: "-9", kind: "damage" },
    ];
    game.message = "Your last fight armed this elite — restraint is a weapon.";
    game.screen = "combat";
  } else if (stage === 4) {
    // Finale: Act III boss, phase 3, low HP, medals nearly complete.
    const run = stageRun(3, 14, 23, 388,
      ["ember-locket", "brass-bellows", "ashen-coin", "soot-mirror", "kindling-charm", "iron-ration", "forge-hammer", "thorn-crown"],
      ["inferno", "anvil-drop", "unburnt", "time-ash", "wildfire", "feint", "shield-wall", "phoenix-rite", "mirror-flame", "last-ember", "forge-god", "bellows"],
      { damageDealt: 2610, blockGained: 1210, burnApplied: 188, goldEarned: 1540, fightsWon: 31, fightsWonLight: 11, flawlessFights: 8, fastFights: 10, roomsCleared: 44, bossesSlain: 2, elitesSlain: 6, cardsPlayed: 171 });
    run.armedNext = ["inferno", "ember-jab", "ash-guard"];
    game.combat = startCombat(run, "boss");
    const combat = game.combat;
    const boss = combat.enemies[0];
    boss.hp = Math.floor(boss.maxHp * 0.28);
    boss.burn = 7;
    boss.strength = 4;
    boss.cycleAt = 0;
    refreshIntent(boss);
    combat.turn = 6;
    combat.energy = 3;
    combat.block = 14;
    combat.strength = 5;
    combat.thorns = 6;
    combat.hand = ["last-ember", "inferno", "shield-wall", "time-ash", "anvil-drop"]
      .map((id) => ({ id, baseId: id, upgraded: id === "inferno" }));
    combat.playedThisFight = ["wildfire", "feint", "ember-jab", "ash-guard", "cinder-cut", "twin-sparks"];
    boss.block = 6;
    combat.floaters = [
      { target: boss, text: "-22", kind: "damage" },
      { target: boss, text: "BURN 7", kind: "damage" },
    ];
    game.message = "Phase 3: the King holds 6 of your cards. Finish him with restraint — or don't.";
    game.screen = "combat";
  }
}

function stageMap() {
  const run = stageRun(3, 6, 61, 296,
    ["ember-locket", "ashen-coin", "soot-mirror", "iron-ration", "merchant-seal", "bankers-glove"],
    ["wildfire", "feint", "bellows", "shield-wall", "inferno", "time-ash", "glass-knife", "second-wind", "molten-lash", "slow-burn"],
    { damageDealt: 1730, blockGained: 760, burnApplied: 104, goldEarned: 1015, fightsWon: 22, fightsWonLight: 7, flawlessFights: 5, fastFights: 7, roomsCleared: 36, bossesSlain: 2, elitesSlain: 4, cardsPlayed: 118 });
  run.armedNext = ["wildfire", "ember-jab", "ash-guard", "feint", "cinder-cut"];
  const floors = run.maps[2];
  // Mark the road walked so far, stand on floor 6.
  let current = floors[0][1];
  for (let floor = 0; floor <= 6; floor++) {
    current.done = true;
    run.currentRoomId = current.id;
    if (floor === 6) break;
    const nextId = current.next[Math.min(1, current.next.length - 1)];
    const next = floors.flat().find((r) => r.id === nextId);
    if (next) current = next;
  }
  game.message = "Act III: choose a lit road — the King waits at the top.";
  game.screen = "map";
}

function stageCodex() {
  stageRun(2, 9, 57, 214,
    ["ember-locket", "brass-bellows", "soot-mirror", "forge-hammer", "cinder-cloak", "thorn-crown"],
    ["wildfire", "feint", "bellows", "shield-wall", "slow-burn", "glass-knife", "second-wind", "molten-lash", "inferno", "time-ash"],
    { damageDealt: 842, blockGained: 388, burnApplied: 46, goldEarned: 612, fightsWon: 11, fightsWonLight: 4, flawlessFights: 3, fastFights: 5, roomsCleared: 24, bossesSlain: 1, elitesSlain: 2, cardsPlayed: 63 });
  game.codexFrom = "map";
  game.screen = "codex";
}

const params = new URLSearchParams(location.search);
const stage = Number(params.get("stage") || 0);
if (stage === 1 || stage === 4) stageCombat(stage);
else if (stage === 2) stageMap();
else if (stage === 3) stageCodex();
refreshMedals();
render();

// Gentle ember drift; static when a screenshot stage is requested.
if (!stage) {
  setInterval(() => { game.t += 0.4; render(); }, 120);
}

// Exposed for headless playtests (not used by the page itself).
window.emberdeck = { game, newRun, enterRoom, handleAction, CARDS, RELICS };

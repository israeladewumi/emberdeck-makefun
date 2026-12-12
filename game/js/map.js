// EMBERDECK run map: 3 acts, each a branching web of 15 floors of rooms
// (45 rooms a run) ending in the act boss. Seeded RNG only: the same seed
// always deals the same road, so screenshots and playtests reproduce.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rngInt(rng, n) {
  return Math.floor(rng() * n);
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rngInt(rng, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(rng, arr) {
  return arr[rngInt(rng, arr.length)];
}

export const ACT_NAMES = ["Act I · The Coal Road", "Act II · The Bell Foundry", "Act III · The Unburnt Court"];
export const FLOORS_PER_ACT = 15;
export const ROOMS_PER_RUN = FLOORS_PER_ACT * 3;

export const ROOM_KINDS = {
  fight: { icon: "⚔", label: "Fight", colour: "#c0392b" },
  elite: { icon: "♞", label: "Elite", colour: "#7d3c98" },
  event: { icon: "?", label: "Event", colour: "#2e86c1" },
  rest: { icon: "🔥", label: "Rest", colour: "#e67e22" },
  shop: { icon: "◉", label: "Shop", colour: "#b7950b" },
  treasure: { icon: "✦", label: "Treasure", colour: "#229954" },
  boss: { icon: "♛", label: "Boss", colour: "#922b21" },
};

function roomKindFor(rng, floor) {
  if (floor === FLOORS_PER_ACT - 1) return "boss";
  if (floor === 0) return "fight";
  if (floor === 7) return "treasure";
  if (floor === FLOORS_PER_ACT - 2) return rng() < 0.6 ? "rest" : "shop";
  const roll = rng();
  if (roll < 0.46) return "fight";
  if (roll < 0.58) return "elite";
  if (roll < 0.76) return "event";
  if (roll < 0.86) return "rest";
  if (roll < 0.95) return "shop";
  return "treasure";
}

// One act: 15 floors, 3-4 rooms a floor (boss floor has 1), edges forward.
export function buildActMap(rng, act) {
  const floors = [];
  for (let floor = 0; floor < FLOORS_PER_ACT; floor++) {
    const width = floor === FLOORS_PER_ACT - 1 ? 1 : 3 + (rng() < 0.4 ? 1 : 0);
    const rooms = [];
    for (let col = 0; col < width; col++) {
      rooms.push({
        id: `a${act}-f${floor}-c${col}`,
        act, floor, col,
        kind: roomKindFor(rng, floor),
        next: [], done: false,
        jitter: rng() * 0.5 - 0.25,
      });
    }
    floors.push(rooms);
  }
  for (let floor = 0; floor < FLOORS_PER_ACT - 1; floor++) {
    const here = floors[floor];
    const there = floors[floor + 1];
    for (const room of here) {
      const targets = new Set();
      const home = Math.round((room.col / Math.max(1, here.length - 1)) * (there.length - 1));
      targets.add(Math.min(there.length - 1, Math.max(0, home)));
      if (rng() < 0.55) targets.add(Math.min(there.length - 1, Math.max(0, home + (rng() < 0.5 ? -1 : 1))));
      room.next = [...targets].sort((a, b) => a - b).map((c) => there[c].id);
    }
    // No orphan rooms: every room ahead has a road into it.
    for (const room of there) {
      if (!here.some((r) => r.next.includes(room.id))) {
        const from = here[Math.min(here.length - 1, room.col)];
        from.next = [...new Set([...from.next, room.id])];
      }
    }
  }
  return floors;
}

export function buildRunMap(seed) {
  const rng = makeRng(seed);
  return [1, 2, 3].map((act) => buildActMap(rng, act));
}

export function findRoom(floors, id) {
  for (const floor of floors) for (const room of floor) if (room.id === id) return room;
  return null;
}

// Rooms the player may enter next: floor 0 at act start, else the roads
// out of the room they just cleared.
export function reachableRooms(floors, currentRoomId) {
  if (!currentRoomId) return floors[0];
  const current = findRoom(floors, currentRoomId);
  if (!current) return [];
  return current.next.map((id) => findRoom(floors, id)).filter(Boolean);
}

export function countRooms(floors) {
  return floors.reduce((n, floor) => n + floor.length, 0);
}

export function countKind(floors, kind) {
  return floors.flat().filter((r) => r.kind === kind).length;
}

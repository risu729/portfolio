import { expect, test } from "bun:test";
import { createSquirrel, jump, step } from "../public/hop.js";

/** A repeatable random source (mulberry32). */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test.each([
  { width: 1280, height: 800 },
  { width: 320, height: 480 },
  // Smaller than the squirrel.
  { width: 60, height: 60 },
])("stays inside a $width x $height room and keeps hopping", (room) => {
  const random = seeded(729);
  const squirrel = createSquirrel(room, 100, random);
  let jumps = 0;
  for (let i = 0; i < 60 * 60; i += 1) {
    step(squirrel, room, 1 / 60, random);
    if (squirrel.landed === 0) {
      jumps += 1;
    }
    expect(squirrel.y).toBeLessThanOrEqual(room.height);
    expect(squirrel.x).toBeGreaterThanOrEqual(squirrel.size / 2);
    if (room.width > squirrel.size) {
      expect(squirrel.x).toBeLessThanOrEqual(room.width - squirrel.size / 2);
      expect(squirrel.y).toBeGreaterThanOrEqual(squirrel.size);
    }
  }
  expect(jumps).toBeGreaterThan(10);
});

test("a full jump brings the head to the ceiling", () => {
  const room = { width: 1000, height: 700 };
  const squirrel = createSquirrel(room, 100, seeded(1));
  jump(squirrel, room, 1, seeded(1));
  let top = room.height;
  while (squirrel.vy < 0) {
    step(squirrel, room, 1 / 1000, seeded(1));
    top = Math.min(top, squirrel.y - squirrel.size);
  }
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThan(5);
});

test.each([700, 400, 150])("a somersault that starts at y = %d ends upright", (y) => {
  const room = { width: 1000, height: 700 };
  // 0 makes every jump a somersault.
  const squirrel = createSquirrel(room, 100, () => 0);
  squirrel.y = y;
  jump(squirrel, room, 1, () => 0);
  expect(squirrel.spin).not.toBe(0);
  let angle = 0;
  do {
    ({ angle } = squirrel);
    step(squirrel, room, 1 / 1000, () => 0);
  } while (squirrel.landed !== 0);
  expect(Math.abs(angle)).toBeCloseTo(2 * Math.PI, 1);
});

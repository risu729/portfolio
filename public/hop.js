/**
 * @typedef {object} Room
 * @property {number} width
 * @property {number} height
 */

/**
 * A squirrel. `x` is its center and `y` its feet, in CSS pixels from the top left.
 * @typedef {object} Squirrel
 * @property {number} size Width and height of the box it bounces with.
 * @property {number} x
 * @property {number} y
 * @property {number} vx
 * @property {number} vy
 * @property {number} angle Radians.
 * @property {number} spin Radians per second.
 * @property {number} landed Seconds since it last touched the floor.
 */

export const GRAVITY = 1800;

/**
 * Jump so that the head covers `reach` (0 to 1) of the way to the ceiling.
 * @param {Squirrel} squirrel
 * @param {Room} room
 * @param {number} reach
 * @param {() => number} random
 */
export const jump = (squirrel, room, reach, random) => {
  const height = Math.max(squirrel.y - squirrel.size, 0) * reach;
  squirrel.vy = -Math.sqrt(2 * GRAVITY * height);
  const fall = height + room.height - squirrel.y;
  const airtime = -squirrel.vy / GRAVITY + Math.sqrt((2 * fall) / GRAVITY);
  const speed = 60 + random() * 260;
  // Mostly keep going the same way.
  const direction = (squirrel.vx < 0 ? -1 : 1) * (random() < 0.2 ? -1 : 1);
  squirrel.vx = direction * speed;
  // Sometimes turn one somersault, which ends upright on landing.
  squirrel.spin = airtime > 0.6 && random() < 0.35 ? (direction * 2 * Math.PI) / airtime : 0;
  squirrel.angle = 0;
  squirrel.landed = 0;
};

/**
 * @param {Room} room
 * @param {number} size
 * @param {() => number} random
 * @returns {Squirrel}
 */
export const createSquirrel = (room, size, random) => ({
  size,
  x: size / 2 + random() * Math.max(room.width - size, 0),
  y: room.height,
  vx: random() < 0.5 ? -1 : 1,
  vy: 0,
  angle: 0,
  spin: 0,
  landed: 0,
});

/**
 * Advance one squirrel by `dt` seconds.
 * @param {Squirrel} squirrel
 * @param {Room} room
 * @param {number} dt
 * @param {() => number} random
 */
export const step = (squirrel, room, dt, random) => {
  squirrel.vy += GRAVITY * dt;
  squirrel.x += squirrel.vx * dt;
  squirrel.y += squirrel.vy * dt;
  squirrel.angle += squirrel.spin * dt;
  squirrel.landed += dt;

  const half = squirrel.size / 2;
  if (squirrel.x < half) {
    squirrel.x = half;
    squirrel.vx = Math.abs(squirrel.vx);
  } else if (squirrel.x > room.width - half) {
    squirrel.x = Math.max(room.width - half, half);
    squirrel.vx = -Math.abs(squirrel.vx);
  }
  if (squirrel.y < squirrel.size) {
    squirrel.y = squirrel.size;
    squirrel.vy = Math.abs(squirrel.vy);
  }
  if (squirrel.y >= room.height) {
    squirrel.y = room.height;
    // Small hops are common and high ones rare.
    jump(squirrel, room, 0.08 + 0.85 * random() ** 2, random);
  }
};

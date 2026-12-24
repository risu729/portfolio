import { createSquirrel, jump, step } from "./hop.js";

/** @typedef {import("./hop.js").Squirrel} Squirrel */

const canvas = document.querySelector("canvas");
const context = canvas?.getContext("2d");
if (!canvas || !context) {
  throw new Error("The page has no canvas to draw on.");
}

const image = new Image();
image.src = "/risu.png";
await image.decode();

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const room = { width: 0, height: 0 };
/** @type {Squirrel[]} */
const squirrels = [];

/** @param {Squirrel} squirrel */
const draw = (squirrel) => {
  const { size, x, y, angle, landed, vx } = squirrel;
  // Stretch on takeoff and settle back within a quarter of a second.
  const stretch = calm.matches ? 0 : 0.18 * Math.max(0, 1 - landed / 0.25);
  const height = (size * image.naturalHeight) / image.naturalWidth;

  // The shadow stays on the floor and fades as the squirrel rises.
  const near = Math.max(0, 1 - (room.height - y) / (size * 3));
  context.fillStyle = `rgb(29 15 10 / ${0.22 * near})`;
  context.beginPath();
  context.ellipse(x, room.height - 2, size * 0.3 * near, size * 0.045 * near, 0, 0, 2 * Math.PI);
  context.fill();

  context.save();
  context.translate(x, y - (height * (1 + stretch)) / 2);
  context.rotate(angle);
  // The icon looks to the left.
  context.scale((vx > 0 ? -1 : 1) * (1 - stretch), 1 + stretch);
  context.drawImage(image, -size / 2, -height / 2, size, height);
  context.restore();
};

const render = () => {
  context.clearRect(0, 0, room.width, room.height);
  for (const squirrel of squirrels) {
    draw(squirrel);
  }
};

const resize = () => {
  const ratio = window.devicePixelRatio;
  room.width = canvas.clientWidth;
  room.height = canvas.clientHeight;
  canvas.width = Math.round(room.width * ratio);
  canvas.height = Math.round(room.height * ratio);
  context.scale(ratio, ratio);

  const count = Math.min(8, Math.max(3, Math.round(room.width / 180)));
  squirrels.length = Math.min(squirrels.length, count);
  while (squirrels.length < count) {
    const size = Math.min(room.width * 0.3, room.height * 0.22, 80 + Math.random() * 80);
    squirrels.push(createSquirrel(room, size, Math.random));
  }
  for (const squirrel of squirrels) {
    squirrel.x = Math.min(squirrel.x, Math.max(room.width - squirrel.size / 2, squirrel.size / 2));
    // Nobody hops in calm mode, so everyone sits on the floor.
    squirrel.y = calm.matches ? room.height : Math.min(squirrel.y, room.height);
  }
  render();
};

let last = 0;
let frame = 0;
/** @param {number} now */
const tick = (now) => {
  // A background tab stops the frames; do not jump ahead when it comes back.
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  for (const squirrel of squirrels) {
    step(squirrel, room, dt, Math.random);
  }
  render();
  frame = requestAnimationFrame(tick);
};

const start = () => {
  cancelAnimationFrame(frame);
  if (calm.matches) {
    for (const squirrel of squirrels) {
      squirrel.y = room.height;
      squirrel.angle = 0;
    }
    render();
    return;
  }
  last = performance.now();
  frame = requestAnimationFrame(tick);
};

// Poke a squirrel to make it leap to the top.
window.addEventListener("pointerdown", (event) => {
  if (calm.matches || (event.target instanceof Element && event.target.closest("a"))) {
    return;
  }
  const poked = squirrels.findLast(
    ({ size, x, y }) =>
      Math.abs(event.clientX - x) < size / 2 && Math.abs(event.clientY - (y - size / 2)) < size / 2,
  );
  if (poked) {
    jump(poked, room, 1, Math.random);
  }
});

// The canvas keeps its CSS size when only the pixel ratio changes, for example on
// another monitor.
const watchRatio = () => {
  matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
    "change",
    () => {
      resize();
      watchRatio();
    },
    { once: true },
  );
};

new ResizeObserver(resize).observe(canvas);
watchRatio();
calm.addEventListener("change", start);
resize();
start();

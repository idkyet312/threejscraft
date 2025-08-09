const TICK_RATE = 20; // TPS
const STEP_MS = Math.floor(1000 / TICK_RATE);

let ticks = 0;
let last = Date.now();

function loop() {
  const now = Date.now();
  if (now - last >= STEP_MS) {
    last += STEP_MS;
    ticks++;
    if (ticks % TICK_RATE === 0) {
      // log once per second
      // eslint-disable-next-line no-console
      console.log(`[server] tps ~${TICK_RATE}, ticks=${ticks}`);
    }
  }
  setImmediate(loop);
}

// start
loop();

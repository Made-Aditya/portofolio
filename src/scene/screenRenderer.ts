/**
 * Zero-allocation pixel-art 2D canvas renderers for the 3D Voxel Desk's
 * Main Monitor (128x80) and Side Laptop (96x64), featuring a crisp pixel-grid
 * dissolve when morphing between Creative Design (0) and IT (1) modes.
 */

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

export interface ScreenBuffers {
  monitorCanvas: HTMLCanvasElement;
  monitorCtx: CanvasRenderingContext2D;
  creativeBuf: HTMLCanvasElement;
  creativeCtx: CanvasRenderingContext2D;
  itBuf: HTMLCanvasElement;
  itCtx: CanvasRenderingContext2D;

  laptopCanvas: HTMLCanvasElement;
  laptopCtx: CanvasRenderingContext2D;
  laptopCreativeBuf: HTMLCanvasElement;
  laptopCreativeCtx: CanvasRenderingContext2D;
  laptopItBuf: HTMLCanvasElement;
  laptopItCtx: CanvasRenderingContext2D;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

export function createScreenBuffers(): ScreenBuffers {
  const [monitorCanvas, monitorCtx] = makeCanvas(128, 80);
  const [creativeBuf, creativeCtx] = makeCanvas(128, 80);
  const [itBuf, itCtx] = makeCanvas(128, 80);

  const [laptopCanvas, laptopCtx] = makeCanvas(96, 64);
  const [laptopCreativeBuf, laptopCreativeCtx] = makeCanvas(96, 64);
  const [laptopItBuf, laptopItCtx] = makeCanvas(96, 64);

  return {
    monitorCanvas,
    monitorCtx,
    creativeBuf,
    creativeCtx,
    itBuf,
    itCtx,
    laptopCanvas,
    laptopCtx,
    laptopCreativeBuf,
    laptopCreativeCtx,
    laptopItBuf,
    laptopItCtx,
  };
}

function drawCreativeMonitor(ctx: CanvasRenderingContext2D, time: number): void {
  // Crisp gallery-white graphic design studio app
  ctx.fillStyle = '#FAFBF7';
  ctx.fillRect(0, 0, 128, 80);

  // Bold editorial black top app bar with vibrant zine dots
  ctx.fillStyle = '#111513';
  ctx.fillRect(0, 0, 128, 10);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(4, 3, 4, 4);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(10, 3, 4, 4);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(16, 3, 4, 4);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(22, 3, 4, 4);

  // Left brush/type toolbar
  ctx.fillStyle = '#EEF5EA';
  ctx.fillRect(0, 10, 16, 70);
  const tools = ['#16C768', '#2563EB', '#EC4899', '#F59E0B', '#111513'];
  for (let i = 0; i < tools.length; i++) {
    ctx.fillStyle = tools[i];
    ctx.fillRect(4, 15 + i * 10, 8, 7);
  }

  // Pure white poster artboard with crisp black frame
  ctx.fillStyle = '#111513';
  ctx.fillRect(19, 13, 84, 62);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(20, 14, 82, 60);

  // Poster top mixed-font typography pixel blocks (homage to reference header)
  ctx.fillStyle = '#111513';
  ctx.fillRect(24, 18, 12, 8);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(39, 18, 14, 8);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(56, 18, 11, 8);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(70, 18, 14, 8);
  ctx.fillStyle = '#111513';
  ctx.fillRect(87, 18, 11, 8);

  // Vibrant emerald orb + layered geometric poster hills
  const orbY = 38 + Math.round(Math.sin(time * 1.6) * 2);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(74, orbY - 7, 16, 16);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(26, 33, 14, 10);

  ctx.fillStyle = '#2563EB';
  ctx.fillRect(22, 48, 78, 12);
  ctx.fillRect(32, 42, 24, 7);

  ctx.fillStyle = '#EC4899';
  ctx.fillRect(22, 57, 78, 15);
  ctx.fillRect(56, 51, 32, 8);

  // Animated green vector stroke & pixel stylus cursor
  const nibX = 48 + Math.round(Math.cos(time * 2.2) * 18);
  const nibY = 41 + Math.round(Math.sin(time * 2.9) * 9);
  ctx.fillStyle = '#111513';
  ctx.fillRect(30, 39, Math.max(8, nibX - 26), 2);
  ctx.fillStyle = '#111513';
  ctx.fillRect(nibX, nibY, 3, 3);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(nibX + 2, nibY - 4, 4, 4);

  // Right vibrant swatch inspector
  ctx.fillStyle = '#EEF5EA';
  ctx.fillRect(105, 10, 23, 70);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(109, 16, 15, 10);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(109, 29, 15, 10);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(109, 42, 15, 10);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(109, 55, 15, 10);
}

const CODE_WIDTHS = [34, 22, 42, 18, 38, 28, 44, 16, 30, 36];
const CODE_INDENTS = [0, 6, 6, 12, 6, 0, 6, 12, 12, 0];
const CODE_COLORS = [
  '#38BDF8',
  '#818CF8',
  '#22D3EE',
  '#EAF2FF',
  '#38BDF8',
  '#6366F1',
  '#34D399',
  '#7DD3FC',
  '#818CF8',
  '#38BDF8',
];

function drawItMonitor(ctx: CanvasRenderingContext2D, time: number): void {
  // Deep blue-black IDE
  ctx.fillStyle = '#070C18';
  ctx.fillRect(0, 0, 128, 80);

  // Top IDE tab bar
  ctx.fillStyle = '#0F1B33';
  ctx.fillRect(0, 0, 128, 9);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(20, 0, 28, 2);
  ctx.fillStyle = '#6366F1';
  ctx.fillRect(4, 3, 4, 3);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(10, 3, 4, 3);

  // File tree sidebar
  ctx.fillStyle = '#0B1326';
  ctx.fillRect(0, 9, 20, 71);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i === 2 ? '#38BDF8' : '#334E7B';
    ctx.fillRect(4, 15 + i * 8, 11 - (i % 3) * 2, 3);
  }

  // Scrolling syntax-highlighted code lines
  const scrollStep = Math.floor(time * 2.2);
  for (let row = 0; row < 9; row++) {
    const idx = (row + scrollStep) % CODE_WIDTHS.length;
    const y = 14 + row * 7;
    // Line number pixel
    ctx.fillStyle = '#263B63';
    ctx.fillRect(23, y, 3, 3);
    // Code token
    ctx.fillStyle = CODE_COLORS[idx];
    ctx.fillRect(29 + CODE_INDENTS[idx], y, CODE_WIDTHS[idx], 3);
  }

  // Blinking block cursor
  if (Math.floor(time * 3) % 2 === 0) {
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(58, 56, 4, 5);
  }

  // Right system architecture / telemetry pane
  ctx.fillStyle = '#0B1428';
  ctx.fillRect(88, 9, 40, 71);
  ctx.fillStyle = '#192D52';
  ctx.fillRect(88, 9, 1, 71);

  // Node topology boxes
  const pulse = Math.floor(time * 4) % 3;
  ctx.fillStyle = pulse === 0 ? '#22D3EE' : '#38BDF8';
  ctx.fillRect(95, 18, 8, 8);
  ctx.fillStyle = pulse === 1 ? '#22D3EE' : '#6366F1';
  ctx.fillRect(113, 28, 8, 8);
  ctx.fillStyle = pulse === 2 ? '#34D399' : '#38BDF8';
  ctx.fillRect(98, 42, 8, 8);

  // Connecting pixel traces
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(103, 21, 12, 2);
  ctx.fillRect(116, 23, 2, 6);
  ctx.fillRect(102, 34, 12, 2);
  ctx.fillRect(101, 34, 2, 8);

  // Bottom CPU/Net bars
  for (let b = 0; b < 5; b++) {
    const barH = 6 + ((Math.floor(time * 5) + b * 3) % 12);
    ctx.fillStyle = b % 2 === 0 ? '#38BDF8' : '#6366F1';
    ctx.fillRect(94 + b * 6, 74 - barH, 4, barH);
  }
}

function drawCreativeLaptop(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 96, 64);
  ctx.fillStyle = '#16C768';
  ctx.fillRect(0, 0, 96, 9);

  // Vibrant font & color moodboard tiles
  const swatches = ['#16C768', '#2563EB', '#EC4899', '#F59E0B'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = swatches[i];
    const lift = i === Math.floor(time * 1.9) % 4 ? -2 : 0;
    ctx.fillRect(7 + i * 21, 16 + lift, 17, 22);
  }
  ctx.fillStyle = '#111513';
  ctx.fillRect(8, 45, 58, 4);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(8, 52, 34, 3);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(46, 52, 22, 3);
}

function drawItLaptop(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.fillStyle = '#060A14';
  ctx.fillRect(0, 0, 96, 64);
  ctx.fillStyle = '#101E38';
  ctx.fillRect(0, 0, 96, 8);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(5, 3, 16, 2);

  // Terminal prompt lines
  const tick = Math.floor(time * 2.5);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#34D399';
    ctx.fillRect(6, 13 + i * 8, 4, 3);
    ctx.fillStyle = i % 2 === 0 ? '#7DD3FC' : '#9BB0D1';
    const len = 24 + ((tick + i * 11) % 46);
    ctx.fillRect(13, 13 + i * 8, len, 3);
  }
}

function compositePixelDissolve(
  outCtx: CanvasRenderingContext2D,
  creativeCanvas: HTMLCanvasElement,
  itCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  morph: number
): void {
  if (morph <= 0.02) {
    outCtx.drawImage(creativeCanvas, 0, 0);
    return;
  }
  if (morph >= 0.98) {
    outCtx.drawImage(itCanvas, 0, 0);
    return;
  }

  outCtx.drawImage(creativeCanvas, 0, 0);
  const block = 4;
  const cols = Math.ceil(w / block);
  const rows = Math.ceil(h / block);
  const threshold = morph * 16;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const bayer = BAYER_4X4[(r % 4) * 4 + (c % 4)];
      if (bayer < threshold) {
        const sx = c * block;
        const sy = r * block;
        outCtx.drawImage(itCanvas, sx, sy, block, block, sx, sy, block, block);
      }
    }
  }
}

export function renderScreensFrame(
  buffers: ScreenBuffers,
  time: number,
  morph: number
): void {
  if (morph < 0.99) {
    drawCreativeMonitor(buffers.creativeCtx, time);
    drawCreativeLaptop(buffers.laptopCreativeCtx, time);
  }
  if (morph > 0.01) {
    drawItMonitor(buffers.itCtx, time);
    drawItLaptop(buffers.laptopItCtx, time);
  }

  compositePixelDissolve(
    buffers.monitorCtx,
    buffers.creativeBuf,
    buffers.itBuf,
    128,
    80,
    morph
  );
  compositePixelDissolve(
    buffers.laptopCtx,
    buffers.laptopCreativeBuf,
    buffers.laptopItBuf,
    96,
    64,
    morph
  );
}

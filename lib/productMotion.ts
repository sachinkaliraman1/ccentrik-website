export const PRODUCT_PIN_QUERY = "(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";
export const PRODUCT_HOLD = .42;
export const PRODUCT_MOVE = .78;
export const PRODUCT_TOP = 108;
export const PRODUCT_GAP = 18;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

export function productLayout(width: number, height: number, cardHeight: number, count: number) {
  const small = (width - PRODUCT_GAP * (count - 1)) / count / width;
  const shelfHeight = cardHeight * small;
  const bigY = PRODUCT_TOP + shelfHeight + 24;
  const big = Math.min(1, (height - bigY - 52) / cardHeight);
  const story = count * (PRODUCT_HOLD + PRODUCT_MOVE) * height;
  return { width, height, cardHeight, count, small, shelfHeight, bigY, big, story, endHeight: PRODUCT_TOP + shelfHeight + 32 };
}

export function productFrame(layout: ReturnType<typeof productLayout>, scroll: number, index: number) {
  const { width, height, cardHeight, count, small, big: defaultBig, bigY } = layout;
  const big = index === 0 ? Math.min(1, (height - PRODUCT_TOP - 52) / cardHeight) : defaultBig;
  const time = scroll / height;
  const progress = (i: number) => clamp01((time - i * (PRODUCT_HOLD + PRODUCT_MOVE) - PRODUCT_HOLD) / PRODUCT_MOVE);
  const move = progress(index);
  const arrive = index === 0 ? 1 : progress(index - 1);
  const flight = ease(move);
  const arc = Math.sin(Math.PI * move);
  const scale = lerp(big, small, flight);
  const targetX = index * (width * small + PRODUCT_GAP);
  const startX = (width - width * big) / 2;
  const x = lerp(startX, targetX, flight);
  const startY = index === 0 ? PRODUCT_TOP : bigY + (1 - arrive) ** 2 * height * .6;
  const y = lerp(startY, PRODUCT_TOP, flight) - arc * 34;
  return { x, y, scale, move, arrive, tiltX: (1 - arrive) * 14 + arc * 7, tiltY: arc * (index - (count - 1) / 2) * -10, opacity: clamp01(arrive * 3) * (1 - clamp01((move - .8) / .2)), dockOpacity: clamp01((move - .82) / .18) };
}

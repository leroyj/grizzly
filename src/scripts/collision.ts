export type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * Axis-aligned bounding-box overlap. Edges that merely touch are not an
 * overlap, matching the original half-open comparison.
 */
export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Build the collision box for one sprite-sheet frame. Sprite sheets are
 * horizontal, so the visible width is the image width divided by the frame
 * count.
 */
export function spriteBox(
  x: number,
  y: number,
  imageWidth: number,
  imageHeight: number,
  frameCount: number,
): Box {
  return {
    x,
    y,
    width: imageWidth / frameCount,
    height: imageHeight,
  };
}

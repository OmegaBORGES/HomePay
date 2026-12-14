import type { Point } from "@/domain/floor-plan-geometry.ts";

export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point {
  const matrix = svg.getScreenCTM();
  if (!matrix) {
    return { x: 0, y: 0 };
  }
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

export function labelFontSize(width: number, height: number): number {
  return Math.max(width, height) / 55;
}

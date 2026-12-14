import type { PointerEvent, ReactNode, RefObject } from "react";

type PlanCanvasProps = {
  imageUrl: string | undefined;
  width: number;
  height: number;
  svgRef?: RefObject<SVGSVGElement | null>;
  cursor?: string;
  imageOpacity?: number;
  onPointerDown?: (event: PointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (event: PointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (event: PointerEvent<SVGSVGElement>) => void;
  children?: ReactNode;
};

export function PlanCanvas({ imageUrl, width, height, svgRef, cursor, imageOpacity = 1, onPointerDown, onPointerMove, onPointerUp, children }: PlanCanvasProps) {
  return (
    <div className="overflow-auto rounded-xl border border-stone-200 bg-white">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full touch-none select-none"
        style={{ cursor, minWidth: 480 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        role="application"
        aria-label="Planta do imóvel"
      >
        <rect x={0} y={0} width={width} height={height} fill="#fafaf9" />
        {imageUrl ? <image href={imageUrl} x={0} y={0} width={width} height={height} opacity={imageOpacity} preserveAspectRatio="none" /> : null}
        {children}
      </svg>
    </div>
  );
}

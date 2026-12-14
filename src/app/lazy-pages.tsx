import { Suspense, lazy } from "react";
import { LoadingState } from "@/components/ui/feedback.tsx";

const FloorPlanPage = lazy(() => import("@/features/floor-plan/FloorPlanPage.tsx").then((module) => ({ default: module.FloorPlanPage })));
const FurniturePage = lazy(() => import("@/features/furniture/FurniturePage.tsx").then((module) => ({ default: module.FurniturePage })));
const Viewer3DPage = lazy(() => import("@/features/viewer3d/Viewer3DPage.tsx").then((module) => ({ default: module.Viewer3DPage })));

export function LazyFloorPlanPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <FloorPlanPage />
    </Suspense>
  );
}

export function LazyFurniturePage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <FurniturePage />
    </Suspense>
  );
}

export function LazyViewer3DPage() {
  return (
    <Suspense fallback={<LoadingState label="Carregando visualização 3D..." />}>
      <Viewer3DPage />
    </Suspense>
  );
}

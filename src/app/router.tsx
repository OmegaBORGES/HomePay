import { createBrowserRouter } from "react-router";
import { AssistantPage, PropertyAssistantPage } from "@/features/assistant/AssistantPage.tsx";
import { LoginPage } from "@/features/auth/LoginPage.tsx";
import { PropertyDashboardPage } from "@/features/dashboard/PropertyDashboardPage.tsx";
import { HomePage } from "@/features/home/HomePage.tsx";
import { GuidePage } from "@/features/learn/GuidePage.tsx";
import { LearnPage } from "@/features/learn/LearnPage.tsx";
import { MediaPage } from "@/features/media/MediaPage.tsx";
import { PaymentPlanPage } from "@/features/payment-plan/PaymentPlanPage.tsx";
import { PaymentsPage } from "@/features/payments/PaymentsPage.tsx";
import { PropertiesPage } from "@/features/properties/PropertiesPage.tsx";
import { PropertyLayout } from "@/features/properties/PropertyLayout.tsx";
import { PropertySettingsPage } from "@/features/properties/PropertySettingsPage.tsx";
import { FinancingSimulatorPage } from "@/features/simulators/FinancingSimulatorPage.tsx";
import { McmvSimulatorPage } from "@/features/simulators/McmvSimulatorPage.tsx";
import { AppShell } from "./AppShell.tsx";
import { LazyFloorPlanPage, LazyFurniturePage, LazyViewer3DPage } from "./lazy-pages.tsx";
import { RequireAuth } from "./RequireAuth.tsx";
import { NotFoundPage, RouteError } from "./RouteError.tsx";

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "aprender", element: <LearnPage /> },
      { path: "aprender/:guideSlug", element: <GuidePage /> },
      { path: "simuladores/financiamento", element: <FinancingSimulatorPage /> },
      { path: "simuladores/minha-casa-minha-vida", element: <McmvSimulatorPage /> },
      { path: "entrar", element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "imoveis", element: <PropertiesPage /> },
          { path: "assistente", element: <AssistantPage /> },
          {
            path: "imoveis/:propertyId",
            element: <PropertyLayout />,
            children: [
              { index: true, element: <PropertyDashboardPage /> },
              { path: "configuracao", element: <PropertySettingsPage /> },
              { path: "plano", element: <PaymentPlanPage /> },
              { path: "pagamentos", element: <PaymentsPage /> },
              { path: "planta", element: <LazyFloorPlanPage /> },
              { path: "moveis", element: <LazyFurniturePage /> },
              { path: "3d", element: <LazyViewer3DPage /> },
              { path: "midia", element: <MediaPage /> },
              { path: "assistente", element: <PropertyAssistantPage /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

import { errorResponse, jsonResponse, responseFromError } from "./http.ts";
import { handleChat } from "./routes/chat.ts";
import { handleLayoutSuggestion } from "./routes/layout-suggestion.ts";
import { handleReceiptExtraction } from "./routes/receipt-extraction.ts";

type RouteHandler = (request: Request, env: Env) => Promise<Response>;

const ROUTES: Record<string, RouteHandler> = {
  "GET /api/health": async () => jsonResponse({ status: "ok" }),
  "POST /api/chat": handleChat,
  "POST /api/layouts/suggest": handleLayoutSuggestion,
  "POST /api/receipts/extract": handleReceiptExtraction,
};

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const route = ROUTES[`${request.method} ${pathname}`];
    if (!route) {
      return errorResponse("Rota não encontrada.", 404);
    }
    try {
      return await route(request, env);
    } catch (error) {
      return responseFromError(error);
    }
  },
} satisfies ExportedHandler<Env>;

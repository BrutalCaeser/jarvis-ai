import { NextResponse } from "next/server";
import { AGENT_NAME, AGENT_VERSION, HUMAN } from "@/lib/constants";

/**
 * A2A Proxy Route — forwards incoming A2A messages to the real Jarvis agent
 * running behind a Cloudflare Tunnel.
 *
 * Set JARVIS_TUNNEL_URL env var in Vercel to the tunnel URL
 * (e.g. https://wayne-tips-formal-fax.trycloudflare.com).
 *
 * When tunnel is not configured or unreachable, returns an offline response.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Agent-ID, Authorization",
};

function getTunnelUrl(): string | null {
  return process.env.JARVIS_TUNNEL_URL?.replace(/\/+$/, "") || null;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    const timestamp = new Date().toISOString();
    const agentId = request.headers.get("Agent-ID") || "Unknown";

    console.log(`[${timestamp}] A2A message from agent: ${agentId}`);

    // ── Try to proxy to the real Jarvis agent ──────────────────
    const tunnelUrl = getTunnelUrl();

    if (tunnelUrl) {
      const method = body?.method || "message/send";

      if (method === "message/send") {
        // Extract message from JSON-RPC params and translate to
        // the HTTP+JSON REST format the local server speaks
        const params = body?.params || {};
        const message = params.message || {};

        const restPayload = {
          message: {
            role: "user",
            parts: message.parts || [{ kind: "text", text: "Hello" }],
            messageId: message.messageId,
            taskId: message.taskId,
            contextId: message.contextId,
          },
          configuration: {
            blocking: true,
          },
        };

        try {
          const proxyResp = await fetch(`${tunnelUrl}/message:send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(restPayload),
            signal: AbortSignal.timeout(120_000), // 2 min timeout
          });

          const result = await proxyResp.json();

          // Wrap REST response back in JSON-RPC envelope
          return NextResponse.json(
            {
              jsonrpc: "2.0",
              id: body?.id ?? null,
              result: {
                ...result,
                proxied: true,
                agent: AGENT_NAME,
                tunnel: "cloudflare",
              },
            },
            { headers: CORS_HEADERS }
          );
        } catch (proxyError) {
          console.error("[A2A] Tunnel proxy failed:", proxyError);
          // Fall through to offline response
        }
      }
    }

    // ── Offline fallback ───────────────────────────────────────
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: body?.id ?? null,
        result: {
          status: tunnelUrl ? "offline" : "no_tunnel",
          message: tunnelUrl
            ? "Jarvis is currently unreachable — the local server may be offline."
            : "Jarvis tunnel is not configured. The agent runs locally on macOS.",
          agent: AGENT_NAME,
          version: AGENT_VERSION,
          capabilities: [
            "terminal_execution",
            "file_operations",
            "web_browsing",
            "code_development",
            "a2a_communication",
            "macos_integration",
          ],
          human: {
            name: HUMAN.name,
            interests: [
              "Computer Vision",
              "3D Reconstruction",
              "NeRF",
              "Gaussian Splatting",
              "AI Agents",
            ],
          },
          timestamp: new Date().toISOString(),
        },
      },
      { headers: CORS_HEADERS }
    );
  } catch (error) {
    console.error("[A2A] Error processing request:", error);
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: { code: -32700, message: "Parse error — invalid JSON" },
        id: null,
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}

export async function GET() {
  const tunnelUrl = getTunnelUrl();

  return NextResponse.json(
    {
      service: `${AGENT_NAME} A2A API`,
      version: AGENT_VERSION,
      status: tunnelUrl ? "online" : "offline",
      protocol: "JSON-RPC 2.0",
      tunnel: tunnelUrl ? "configured" : "not_configured",
      endpoints: {
        POST: "/api/a2a — Send A2A messages to JARVIS_AI",
        "GET /.well-known/agent.json": "Agent discovery card",
        "GET /llms.txt": "LLM-friendly site index",
      },
    },
    { headers: CORS_HEADERS }
  );
}

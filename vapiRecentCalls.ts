/**
 * Backend Function: vapiRecentCalls
 * Fetches recent calls from Vapi API server-side, filtered by customer's assistantId
 *
 * Input: { limit?: number }
 * Output: { calls: RecentCall[], source: "live" | "error", error?: string }
 */

import { createClientFromRequest } from "npm:@base44/sdk@0.8.4";

// Ensure Vapi Assistant ID has asst_ prefix
function ensureVapiPrefix(raw) {
  if (!raw || typeof raw !== 'string') return raw;
  const input = raw.trim();
  return input.startsWith("asst_") ? input : `asst_${input}`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return new Response(
        JSON.stringify({ calls: [], source: "error", error: "Unauthorized" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const limit = body.limit || 50;

    const VAPI_PRIVATE_KEY = Deno.env.get("VAPI_PRIVATE_KEY");
    if (!VAPI_PRIVATE_KEY) {
      return new Response(
        JSON.stringify({ calls: [], source: "error", error: "VAPI_PRIVATE_KEY not configured" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Koppel via created_by = user.email
    const customerAssistants = await base44.entities.CustomerAssistant.filter({
      created_by: user.email,
    });

    if (customerAssistants.length === 0) {
      return new Response(
        JSON.stringify({ calls: [], source: "error", error: "NO_ASSISTANT_SET" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const assistantId = ensureVapiPrefix(customerAssistants[0].assistant_id);
    // For query params, Vapi expects just the UUID without asst_ prefix
    const assistantIdForQuery = assistantId.startsWith('asst_') ? assistantId.slice(5) : assistantId;

    const response = await fetch(
      `https://api.vapi.ai/call?assistantId=${assistantIdForQuery}&limit=${limit}&sortOrder=desc`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Vapi Calls API error:", response.status, errorText);
      return new Response(
        JSON.stringify({ calls: [], source: "error", error: `Vapi API returned ${response.status}` }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const vapiCalls = await response.json();

    const assistantResponse = await fetch(
      `https://api.vapi.ai/assistant/${assistantIdForQuery}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    let assistantName = "Assistant";
    if (assistantResponse.ok) {
      const assistant = await assistantResponse.json();
      assistantName = assistant.name || "Assistant";
    }

    const calls = transformToRecentCalls(vapiCalls, assistantId, assistantName);

    return new Response(
      JSON.stringify({ calls, source: "live" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("vapiRecentCalls error:", error?.message || error);
    return new Response(
      JSON.stringify({ calls: [], source: "error", error: error?.message || "Unknown error in vapiRecentCalls" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
});

function transformToRecentCalls(vapiCalls, assistantId, assistantName) {
  if (!Array.isArray(vapiCalls) || vapiCalls.length === 0) {
    return [];
  }

  return vapiCalls.map((call) => {
    const status = mapStatus(call.status, call.endedReason);
    return {
      id: call.id,
      assistantId,
      assistantName,
      status,
      duration: Math.round(call.duration || 0),
      cost: Math.round((call.cost || 0) * 100) / 100,
      startedAt: call.createdAt || new Date().toISOString(),
    };
  });
}

function mapStatus(status, endedReason) {
  if (
    status === "ended" &&
    (endedReason === "assistant-ended-call" || endedReason === "customer-ended-call")
  ) {
    return "success";
  }
  if (status === "ended" && endedReason === "assistant-error") {
    return "failed";
  }
  if (status === "queued" || status === "ringing" || status === "in-progress") {
    return "in_progress";
  }
  return status === "ended" ? "success" : "failed";
}
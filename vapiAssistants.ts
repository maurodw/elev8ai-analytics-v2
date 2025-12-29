/**
 * Backend Function: vapiAssistants
 * Fetches assistant stats from Vapi API server-side, filtered by customer's assistantId
 *
 * Output: { assistants: AssistantStat[], source: "live" | "error", error?: string }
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
  JSON.stringify({
    assistants: [],
    source: "error",
    error: "Unauthorized",
  }),
  { status: 200, headers: { "Content-Type": "application/json" } }
);
    }

    const VAPI_PRIVATE_KEY = Deno.env.get("VAPI_PRIVATE_KEY");

    if (!VAPI_PRIVATE_KEY) {
  return new Response(
    JSON.stringify({
      assistants: [],
      source: "error",
      error: "VAPI_PRIVATE_KEY not configured",
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );

    }

    // Koppel via created_by = user.email
    const customerAssistants = await base44.entities.CustomerAssistant.filter({
      created_by: user.email,
    });

    if (customerAssistants.length === 0) {
      return new Response(
  JSON.stringify({
    assistants: [],
    source: "error",
    error: "NO_ASSISTANT_SET",
  }),
  { status: 200, headers: { "Content-Type": "application/json" } }
);

    }

    const assistantId = ensureVapiPrefix(customerAssistants[0].assistant_id);
    // For query params, Vapi expects just the UUID without asst_ prefix
    const assistantIdForQuery = assistantId.startsWith('asst_') ? assistantId.slice(5) : assistantId;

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

    if (!assistantResponse.ok) {
      const errorText = await assistantResponse.text();
      console.error("Vapi Assistant API error:", assistantResponse.status, errorText);
      return new Response(
  JSON.stringify({
    assistants: [],
    source: "error",
    error: "Unauthorized",
  }),
  { status: 200, headers: { "Content-Type": "application/json" } }
);
    }

    const assistant = await assistantResponse.json();

    const callsResponse = await fetch(
      `https://api.vapi.ai/call?assistantId=${assistantIdForQuery}&limit=1000`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    let calls = [];
    if (callsResponse.ok) {
      calls = await callsResponse.json();
    }

    const assistantStats = transformToAssistantStats(assistant, calls);

    return new Response(
  JSON.stringify({
    assistants: [assistantStats],
    source: "live",
  }),
  { status: 200, headers: { "Content-Type": "application/json" } }
);

  } catch (error) {
    console.error("vapiAssistants error:", error?.message || error);
    return new Response(
  JSON.stringify({
    assistants: [],
    source: "error",
    error: error?.message || "Unknown error in vapiAssistants",
  }),
  { status: 200, headers: { "Content-Type": "application/json" } }
);
  }
});

function transformToAssistantStats(assistant, calls) {
  const callCount = Array.isArray(calls) ? calls.length : 0;

  const successfulCalls = Array.isArray(calls)
    ? calls.filter(
        (c) => c.status === "ended" || c.endedReason === "assistant-ended-call"
      ).length
    : 0;
  const successRate = callCount > 0 ? (successfulCalls / callCount) * 100 : 0;

  const totalDuration = Array.isArray(calls)
    ? calls.reduce((sum, c) => sum + (c.duration || 0), 0)
    : 0;
  const avgDuration = callCount > 0 ? Math.round(totalDuration / callCount) : 0;

  const totalCredits = Array.isArray(calls)
    ? calls.reduce((sum, c) => sum + (c.cost || 0), 0)
    : 0;

  return {
    id: assistant.id,
    name: assistant.name || "Unnamed Assistant",
    calls: callCount,
    credits: Math.round(totalCredits * 100) / 100,
    avgDuration,
    successRate: Math.round(successRate * 10) / 10,
  };
}
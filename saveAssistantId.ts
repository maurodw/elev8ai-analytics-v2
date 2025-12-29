/**
 * Backend Function: saveAssistantId
 * Saves customer's Vapi Assistant ID
 *
 * Input: { assistantId }
 * Output: { source: "ok" | "error", error?: string }
 */

import { createClientFromRequest } from "npm:@base44/sdk@0.8.4";

// Normalize Vapi Assistant ID (accept asst_ prefix or plain UUID)
function normalizeVapiAssistantId(raw) {
  if (!raw || typeof raw !== 'string') {
    throw new Error("Invalid Vapi Assistant ID");
  }

  const input = raw.trim();
  const uuid = input.startsWith("asst_") ? input.slice(5) : input;

  const uuidRegex =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

  if (!uuidRegex.test(uuid)) {
    throw new Error("Invalid Vapi Assistant ID format");
  }

  return uuid;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return new Response(
        JSON.stringify({ source: "error", error: "Unauthorized" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // body veilig parsen
    const body = await req.json().catch(() => ({}));
    const rawAssistantId = body.assistantId;

    // Normalize and validate
    let assistantId;
    try {
      assistantId = normalizeVapiAssistantId(rawAssistantId);
    } catch (err) {
      return new Response(
        JSON.stringify({ source: "error", error: err.message }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Store WITH asst_ prefix for Vapi API compatibility
    const storedId = assistantId.startsWith('asst_') ? assistantId : `asst_${assistantId}`;
    
    // Koppel op created_by = user.email (Base44 voegt dit automatisch toe)
    const existing = await base44.entities.CustomerAssistant.filter({
      created_by: user.email,
    });

    if (existing.length > 0) {
      await base44.entities.CustomerAssistant.update(existing[0].id, {
        assistant_id: storedId,
      });
    } else {
      await base44.entities.CustomerAssistant.create({
        assistant_id: storedId,
      });
    }

    return new Response(
      JSON.stringify({ source: "ok" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("saveAssistantId error:", error?.message || error);
    // Let op: status 200 zodat base44.functions.call niet throwt
    return new Response(
      JSON.stringify({
        source: "error",
        error: error?.message || "Unknown error in saveAssistantId",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
});
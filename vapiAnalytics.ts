/**
 * Backend Function: vapiAnalytics
 * Fetches analytics data from Vapi API server-side, filtered by customer's assistantId
 *
 * Input: { timeRange?: "24h" | "7d" | "30d", assistant?: string }
 * Output: { chartData: ChartDataPoint[], source: "live" | "error", error?: string }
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
          chartData: [], 
          source: "error", 
          error: "Unauthorized" 
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const body = await req.json().catch(() => ({}));
    const timeRange = body.timeRange || "30d";

    // Get Vapi API key
    const VAPI_PRIVATE_KEY = Deno.env.get("VAPI_PRIVATE_KEY");
    if (!VAPI_PRIVATE_KEY) {
      return new Response(
        JSON.stringify({ 
          chartData: [], 
          source: "error", 
          error: "VAPI_PRIVATE_KEY not configured" 
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find customer's assistant(s)
    const customerAssistants = await base44.entities.CustomerAssistant.filter({
      created_by: user.email,
    });

    if (customerAssistants.length === 0) {
      return new Response(
        JSON.stringify({ 
          chartData: [], 
          source: "error", 
          error: "NO_ASSISTANT_SET" 
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const assistantId = ensureVapiPrefix(customerAssistants[0].assistant_id);
    // For query params, Vapi expects just the UUID without asst_ prefix
    const assistantIdForQuery = assistantId.startsWith('asst_') ? assistantId.slice(5) : assistantId;

    // Calculate date range
    let daysBack = 30;
    if (timeRange === "24h") daysBack = 1;
    else if (timeRange === "7d") daysBack = 7;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);
    const startDateISO = startDate.toISOString();

    // Fetch calls from Vapi API
    const callsResponse = await fetch(
      `https://api.vapi.ai/call?assistantId=${assistantIdForQuery}&limit=1000&createdAtGte=${startDateISO}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VAPI_PRIVATE_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!callsResponse.ok) {
      const errorText = await callsResponse.text();
      console.error("Vapi Calls API error:", callsResponse.status, errorText);
      return new Response(
        JSON.stringify({ 
          chartData: [], 
          source: "error", 
          error: `Vapi API returned ${callsResponse.status}` 
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const vapiCalls = await callsResponse.json();

    // Aggregate calls by date
    const chartData = aggregateCallsByDate(vapiCalls, daysBack);

    return new Response(
      JSON.stringify({ 
        chartData, 
        source: "live" 
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("vapiAnalytics error:", error?.message || error);
    return new Response(
      JSON.stringify({ 
        chartData: [], 
        source: "error", 
        error: error?.message || "Unknown error in vapiAnalytics" 
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
});

/**
 * Aggregate Vapi calls into daily chart data
 */
function aggregateCallsByDate(calls, daysBack) {
  const now = new Date();
  const dateMap = new Map();

  // Initialize all dates in range
  for (let i = daysBack - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateKey = formatDate(date);
    dateMap.set(dateKey, { calls: 0, totalDuration: 0, totalCost: 0, successCount: 0 });
  }

  // Aggregate call data
  if (Array.isArray(calls)) {
    for (const call of calls) {
      const callDate = new Date(call.createdAt);
      const dateKey = formatDate(callDate);
      
      const existing = dateMap.get(dateKey);
      if (existing) {
        existing.calls++;
        existing.totalDuration += call.duration || 0;
        existing.totalCost += call.cost || 0;
        
        // Count successful calls
        const isSuccess = call.status === "ended" && 
          (call.endedReason === "assistant-ended-call" || 
           call.endedReason === "customer-ended-call");
        if (isSuccess) {
          existing.successCount++;
        }
      }
    }
  }

  // Convert to chart data format
  const chartData = [];
  for (const [dateKey, data] of dateMap) {
    const date = new Date(dateKey);
    chartData.push({
      date: dateKey,
      dateLabel: formatDateLabel(date),
      calls: data.calls,
      successRate: data.calls > 0 ? Math.round((data.successCount / data.calls) * 100) : 0,
      avgDuration: data.calls > 0 ? Math.round(data.totalDuration / data.calls) : 0,
      cost: Math.round(data.totalCost * 100) / 100,
    });
  }

  return chartData;
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function formatDateLabel(date) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${String(date.getDate()).padStart(2, '0')}`;
}
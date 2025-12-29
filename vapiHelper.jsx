/**
 * Normalizes Vapi Assistant ID input
 * Accepts: asst_UUID or plain UUID
 * Returns: plain UUID for Vapi API calls
 * Throws: Error if invalid format
 */
export function normalizeVapiAssistantId(raw) {
  if (!raw || typeof raw !== 'string') {
    throw new Error("Invalid Vapi Assistant ID");
  }

  const input = raw.trim();

  // Remove asst_ prefix if present
  const uuid = input.startsWith("asst_")
    ? input.slice(5)
    : input;

  // Validate UUID format
  const uuidRegex =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

  if (!uuidRegex.test(uuid)) {
    throw new Error("Invalid Vapi Assistant ID format");
  }

  return uuid;
}

/**
 * Validates if input matches expected Vapi Assistant ID pattern
 * Used for frontend validation
 */
export function isValidVapiAssistantIdFormat(input) {
  if (!input || typeof input !== 'string') return false;
  
  try {
    normalizeVapiAssistantId(input);
    return true;
  } catch {
    return false;
  }
}
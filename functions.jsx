/**
 * Helper to call Base44 backend functions
 * Since base44.functions.call() doesn't exist in SDK 0.8.x,
 * we need to call functions via HTTP directly.
 */

import { appParams } from '@/lib/app-params';

/**
 * Call a Base44 backend function
 * @param {string} functionName - Name of the function (e.g., "vapiAnalytics")
 * @param {object} params - Parameters to pass to the function
 * @returns {Promise<object>} - The function response
 */
export async function callFunction(functionName, params = {}) {
  const { appId, serverUrl, token, functionsVersion } = appParams;
  
  // Build the function URL
  // Format: {serverUrl}/api/apps/{appId}/functions/{functionName}
  const url = `${serverUrl}/api/apps/${appId}/functions/${functionName}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        'X-App-Id': appId,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Function ${functionName} HTTP error:`, response.status, errorText);
      return {
        source: 'error',
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error(`Function ${functionName} call failed:`, error);
    return {
      source: 'error',
      error: error.message || 'Network error',
    };
  }
}

/**
 * Wrapper object that mimics base44.functions.call() API
 */
export const functions = {
  call: callFunction,
};

export default { call: callFunction };
/**
 * Demo API Client
 * Calls a demo-recognize function for the public (unauthenticated) homepage demo.
 *
 * The function used to live on the retired Supabase project; until the demo is
 * rewired to the backend (P8), it is configured only through
 * VITE_DEMO_FUNCTION_URL / VITE_DEMO_FUNCTION_KEY and reports "unavailable"
 * when those are unset.
 */

const DEMO_FUNCTION_URL = (import.meta.env.VITE_DEMO_FUNCTION_URL ?? '').trim();
const DEMO_FUNCTION_KEY = (import.meta.env.VITE_DEMO_FUNCTION_KEY ?? '').trim();

interface DemoApiResponse {
  success: boolean;
  error?: string;
  code?: string;
  message?: string;
  confidence?: number;
  name?: string;
  type?: string;
  bbox?: number[];
  attendance_marked?: boolean;
  [key: string]: unknown;
}

async function callDemoFunction(body: Record<string, unknown>): Promise<DemoApiResponse> {
  if (!DEMO_FUNCTION_URL) {
    return { success: false, code: 'demo_unavailable', error: 'The live demo is temporarily unavailable.' };
  }
  try {
    const response = await fetch(DEMO_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(DEMO_FUNCTION_KEY ? { Authorization: `Bearer ${DEMO_FUNCTION_KEY}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return data;
  } catch (err) {
    console.error('[demoApi] Request failed:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

/**
 * Enroll a face for demo (no auth required)
 */
export async function demoEnrollFace(
  imageBase64: string,
  demoId: string
): Promise<DemoApiResponse> {
  return callDemoFunction({
    action: 'enroll',
    image: imageBase64,
    demo_id: demoId,
  });
}

/**
 * Recognize a face for demo (no auth required)
 */
export async function demoRecognizeFace(
  imageBase64: string,
  demoId: string
): Promise<DemoApiResponse> {
  return callDemoFunction({
    action: 'recognize',
    image: imageBase64,
    demo_id: demoId,
  });
}

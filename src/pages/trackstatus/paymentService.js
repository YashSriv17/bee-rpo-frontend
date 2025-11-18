/**
 * ========= BillDesk JWS Utility =========
 * Equivalent of your Python jws_service.py for frontend (UAT only)
 * DO NOT use this in production — it exposes your HMAC secret key
 */

/**
 * Base64 URL-safe encoding (same as Python)
 */
function base64urlEncode(data) {
  return btoa(data)
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Convert string → Uint8Array
 */
function textToUint8Array(str) {
  return new TextEncoder().encode(str);
}

/**
 * HMAC-SHA256 signing using Web Crypto API
 */
async function signHmacSha256(secretKey, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    textToUint8Array(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    textToUint8Array(message)
  );
  const bytes = new Uint8Array(signature);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return base64urlEncode(binary);
}

/**
 * Create JWS (Header.Payload.Signature)
 */
export async function createJws(payload, clientId, secretKey) {
  console.log("[DEBUG] (jws_service) Creating JWS...");

  const header = {
    alg: "HS256",
    clientid: clientId,
    kid: "HMAC",
  };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = await signHmacSha256(secretKey, signingInput);
  const jws = `${encodedHeader}.${encodedPayload}.${signature}`;

  console.log("[DEBUG] (jws_service) Generated JWS:", jws.slice(0, 100) + "...");
  return jws;
}

/**
 * Verify JWS (optional, for debugging)
 */
export async function verifyJws(jws, secretKey) {
  try {
    const [headerB64, payloadB64, signatureB64] = jws.split(".");
    const signingInput = `${headerB64}.${payloadB64}`;
    const expectedSig = await signHmacSha256(secretKey, signingInput);

    if (expectedSig === signatureB64) {
      const decodedPayload = JSON.parse(atob(payloadB64));
      console.log("[DEBUG] ✅ JWS verified. Payload:", decodedPayload);
      return decodedPayload;
    } else {
      console.error("[DEBUG] ❌ Signature mismatch.");
      return null;
    }
  } catch (err) {
    console.error("[DEBUG] (jws_service) Verification failed:", err);
    return null;
  }
}

import { headers } from "next/headers";

/**
 * Domain verification for the Pi Developer Portal.
 * Pi asks for a key at https://<your-domain>/validation-key.txt.
 *
 * The Testnet and Mainnet apps each need their own verified URL, but both
 * addresses serve this same deployment, so the key depends on the host:
 *   hearth-testnet.vercel.app → PI_VALIDATION_KEY_TESTNET
 *   any other host (Mainnet)  → PI_VALIDATION_KEY
 */
export async function GET() {
  const host = ((await headers()).get("host") ?? "").toLowerCase();
  const key = host.startsWith("hearth-testnet.")
    ? process.env.PI_VALIDATION_KEY_TESTNET
    : process.env.PI_VALIDATION_KEY;
  return new Response(key ?? "", {
    headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" },
  });
}

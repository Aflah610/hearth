/**
 * Domain verification for the Pi Developer Portal.
 * Pi asks you to serve a key at https://<your-domain>/validation-key.txt.
 * Paste the key into the PI_VALIDATION_KEY env var on Vercel.
 */
export function GET() {
  return new Response(process.env.PI_VALIDATION_KEY ?? "", {
    headers: { "Content-Type": "text/plain" },
  });
}

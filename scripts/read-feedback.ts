/**
 * Reads and decrypts feedback for the Hearth team.
 * Run: npx tsx --env-file=.env.local scripts/read-feedback.ts [--all]
 * Shows only new messages unless --all is passed. Shows nicknames, never Pi usernames.
 */
import { createClient } from "@supabase/supabase-js";
import { createDecipheriv } from "node:crypto";

const key = Buffer.from(process.env.ENCRYPTION_KEY ?? "", "base64");
function decrypt(payload: string): string {
  const [, iv, tag, data] = payload.split(".");
  const d = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
}

const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
async function main() {
  let q = sb
    .from("feedback")
    .select("id, topic, message, status, created_at, users(nickname)")
    .order("created_at", { ascending: false });
  if (!process.argv.includes("--all")) q = q.eq("status", "new");
  const { data, error } = await q;
  if (error) throw error;
  for (const f of data ?? []) {
    const who = (f.users as unknown as { nickname: string } | null)?.nickname ?? "(deleted user)";
    console.log(`\n[${f.created_at}] ${f.topic.toUpperCase()} from ${who} (${f.status})\n${decrypt(f.message)}`);
  }
  console.log(`\n${data?.length ?? 0} message(s).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const COOKIE = "glam-browser";
const schema = z.object({ lookId: z.enum(["basic", "floral", "night", "lilac"]) });

async function browserHash(token: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

// The high-entropy HTTP-only cookie is a guest capability, not an account ID.
// No browser-supplied owner identifier or unscoped table read is accepted.
export const readSavedLook = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const token = getCookie(COOKIE);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return { lookId: "basic" as const };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("guest_looks").select("look_id").eq("browser_hash", await browserHash(token)).maybeSingle();
  if (error) throw new Error("Não foi possível recuperar seu look. Tente novamente.");
  return { lookId: data?.look_id ?? "basic" };
});

export const saveSelectedLook = createServerFn({ method: "POST" })
  .inputValidator(schema)
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    let token = getCookie(COOKIE);
    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("guest_looks").upsert({ browser_hash: await browserHash(token), look_id: data.lookId });
    if (error) throw new Error("Não foi possível salvar. Tente novamente.");
    setCookie(COOKIE, token, { httpOnly: true, secure: true, sameSite: "none", maxAge: 60 * 60 * 24 * 365, path: "/" });
    return { lookId: data.lookId };
  });
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

function checkPassword(pw: string) {
  const expected = process.env["ADMIN_PASSWORD"];
  if (!expected || pw !== expected) throw new Error("Wrong password");
}

export const verifyAdmin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const expected = process.env["ADMIN_PASSWORD"];
    return { ok: !!expected && data.password === expected };
  });

const updateSchema = z.object({
  password: z.string().min(1).max(200),
  id: z.number().int(),
  patch: z.object({
    price_aed: z.number().nonnegative().nullable(),
    sale_price_aed: z.number().nonnegative().nullable(),
    gender: z.enum(["Men", "Women", "Unisex"]).nullable(),
    is_best_seller: z.boolean(),
    is_new_arrival: z.boolean(),
    is_trending: z.boolean(),
    image_url: z.string().max(2000).nullable(),
  }),
});

export const updateProduct = createServerFn({ method: "POST" })
  .inputValidator((d) => updateSchema.parse(d))
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("products")
      .update({ ...data.patch, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) {
      console.error(error);
      throw new Error("Could not save the product");
    }
    return { ok: true };
  });

export const uploadProductImage = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        password: z.string().min(1).max(200),
        id: z.number().int(),
        fileName: z.string().max(200),
        contentType: z.string().regex(/^image\//),
        base64: z.string().max(14_000_000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ext = (data.fileName.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
    const path = `${data.id}/${Date.now()}.${ext}`;
    const bytes = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    const up = await supabaseAdmin.storage
      .from("product-images")
      .upload(path, bytes, { contentType: data.contentType, upsert: true });
    if (up.error) {
      console.error(up.error);
      throw new Error("Upload failed");
    }
    // Bucket is private (workspace blocks public buckets): use a long-lived signed URL.
    const signed = await supabaseAdmin.storage
      .from("product-images")
      .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (signed.error || !signed.data) throw new Error("Upload failed");
    const url = signed.data.signedUrl;
    await supabaseAdmin.from("products").update({ image_url: url }).eq("id", data.id);
    return { url };
  });

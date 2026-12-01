import { supabase } from "./supabaseClient";

const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(
  /\/$/,
  "",
);

export async function uploadFileToR2(file, key) {
  const { data, error } = await supabase.functions.invoke("r2-sign-url", {
    body: {
      action: "upload",
      key,
      contentType: file.type || "application/octet-stream",
    },
  });

  if (error) throw error;

  const response = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });

  if (!response.ok) {
    throw new Error("Upload til Cloudflare R2 fejlede.");
  }

  return data.publicUrl;
}

export function extractR2Key(url) {
  if (!url || !R2_PUBLIC_URL) return null;
  const prefix = `${R2_PUBLIC_URL}/`;
  if (!url.startsWith(prefix)) return null;
  return decodeURIComponent(url.slice(prefix.length).split("?")[0]);
}

export async function deleteUrlsFromR2(urls = []) {
  const keys = urls.map(extractR2Key).filter(Boolean);
  if (keys.length === 0) return;

  await Promise.all(
    keys.map((key) =>
      supabase.functions.invoke("r2-sign-url", {
        body: { action: "delete", key },
      }),
    ),
  );
}

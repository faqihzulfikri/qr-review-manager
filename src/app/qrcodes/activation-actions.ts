"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getOrganization(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: organization } = await supabase
    .from("organizations")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (!organization) redirect("/onboarding");

  return organization;
}

export async function activateQRCode(formData: FormData) {
  const supabase = await createClient();
  const organization = await getOrganization(supabase);

  const id = String(formData.get("id") || "");
  const destination = String(formData.get("destination_url") || "").trim();

  if (!id) throw new Error("QR Code tidak ditemukan.");

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(destination);
  } catch {
    throw new Error("Link tujuan tidak valid.");
  }

  if (
    parsedUrl.protocol !== "https:" ||
    !["google.com", "www.google.com", "maps.app.goo.gl", "goo.gl"].includes(parsedUrl.hostname)
  ) {
    throw new Error("Gunakan link HTTPS Google Maps yang valid.");
  }

  const { error } = await supabase
    .from("qr_codes")
    .update({
      destination_url: destination,
      status: "active",
      activated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("organization_id", organization.id)
    .eq("status", "pending");

  if (error) throw new Error(error.message);

  revalidatePath("/qrcodes");
  redirect("/qrcodes");
}

export async function disableQRCode(formData: FormData) {
  const supabase = await createClient();
  const organization = await getOrganization(supabase);

  const id = String(formData.get("id") || "");

  if (!id) throw new Error("QR Code tidak ditemukan.");

  const { error } = await supabase
    .from("qr_codes")
    .update({ status: "disabled" })
    .eq("id", id)
    .eq("organization_id", organization.id)
    .eq("status", "active");

  if (error) throw new Error(error.message);

  revalidatePath("/qrcodes");
  redirect("/qrcodes");
}

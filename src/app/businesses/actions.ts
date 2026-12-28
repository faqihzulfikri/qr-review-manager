
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getOrganization(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser();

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

export async function addBusiness(formData: FormData) {
  const supabase = await createClient();
  const organization = await getOrganization(supabase);

  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const google_review_url = String(formData.get("google_review_url") || "").trim();

  if (name.length < 2 || name.length > 120) {
    throw new Error("Nama bisnis harus 2–120 karakter.");
  }

  if (google_review_url) {
    try {
      const url = new URL(google_review_url);
      if (url.protocol !== "https:") throw new Error();
    } catch {
      throw new Error("Link Google Maps harus berupa URL HTTPS yang valid.");
    }
  }

  const { error } = await supabase.from("businesses").insert({
    organization_id: organization.id,
    name,
    address: address || null,
    google_review_url: google_review_url || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/businesses");
  revalidatePath("/dashboard");
  redirect("/businesses");
}

export async function updateBusiness(formData: FormData) {
  const supabase = await createClient();
  const organization = await getOrganization(supabase);

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const google_review_url = String(formData.get("google_review_url") || "").trim();

  if (!id || name.length < 2 || name.length > 120) {
    throw new Error("Data bisnis tidak valid.");
  }

  if (google_review_url) {
    try {
      const url = new URL(google_review_url);
      if (url.protocol !== "https:") throw new Error();
    } catch {
      throw new Error("Link Google Maps harus berupa URL HTTPS yang valid.");
    }
  }

  const { error } = await supabase
    .from("businesses")
    .update({
      name,
      address: address || null,
      google_review_url: google_review_url || null,
    })
    .eq("id", id)
    .eq("organization_id", organization.id);

  if (error) throw new Error(error.message);

  revalidatePath("/businesses");
  redirect("/businesses");
}

export async function deleteBusiness(formData: FormData) {
  const supabase = await createClient();
  const organization = await getOrganization(supabase);

  const id = String(formData.get("id") || "");

  if (!id) throw new Error("ID bisnis tidak ditemukan.");

  const { error } = await supabase
    .from("businesses")
    .delete()
    .eq("id", id)
    .eq("organization_id", organization.id);

  if (error) throw new Error(error.message);

  revalidatePath("/businesses");
  revalidatePath("/dashboard");
  redirect("/businesses");
}


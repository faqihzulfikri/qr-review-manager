"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function generateQRCodes(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const businessId = String(formData.get("business_id") || "");
  const quantity = Number(formData.get("quantity"));

  if (!businessId) {
    throw new Error("Pilih bisnis terlebih dahulu.");
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 500
  ) {
    throw new Error("Jumlah QR harus antara 1 sampai 500.");
  }

  const { data: organization, error: orgError } = await supabase
    .from("organizations")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (orgError || !organization) {
    throw new Error("Organisasi tidak ditemukan.");
  }

  const { data, error } = await supabase.rpc("create_qr_batch", {
    target_org: organization.id,
    target_business: businessId,
    quantity,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length !== quantity) {
    throw new Error("Jumlah QR yang dibuat tidak sesuai.");
  }

  revalidatePath("/qrcodes");
  revalidatePath("/dashboard");

  redirect("/qrcodes");
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PrintQRClient from "./print-client";

export default async function PrintQRPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: organization } = await supabase
    .from("organizations")
    .select("id,name")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (!organization) redirect("/onboarding");

  const { data: businesses, error: businessError } = await supabase
    .from("businesses")
    .select("id,name")
    .eq("organization_id", organization.id)
    .order("name");

  const { data: qrCodes, error: qrError } = await supabase
    .from("qr_codes")
    .select("id,code,status,business_id")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: true })
    .limit(1000);

  if (businessError || qrError) {
    return (
      <main className="shell" style={{ paddingTop: 30 }}>
        <h1>Gagal memuat data QR</h1>
        <p>{businessError?.message || qrError?.message}</p>
        <Link href="/qrcodes">Kembali</Link>
      </main>
    );
  }

  const businessNames = Object.fromEntries(
    (businesses || []).map((business) => [
      business.id,
      business.name,
    ])
  );

  const printableQRCodes = (qrCodes || [])
    .filter((qr) => qr.status === "pending" || qr.status === "active")
    .map((qr) => ({
      id: qr.id,
      code: qr.code,
      status: qr.status,
      business_id: qr.business_id,
      business_name: qr.business_id
        ? businessNames[qr.business_id] || "Bisnis"
        : "Bisnis",
    }));

  return (
    <main className="shell" style={{ paddingTop: 30, paddingBottom: 50 }}>
      <div style={{ marginBottom: 25 }}>
        <Link href="/qrcodes">← Kembali ke QR Code</Link>
        <h1 style={{ fontSize: 30, marginBottom: 5 }}>
          Cetak QR Code Massal
        </h1>
        <p className="muted">
          Organisasi: {organization.name}
        </p>
      </div>

      <PrintQRClient
        businesses={businesses || []}
        qrCodes={printableQRCodes}
      />
    </main>
  );
}

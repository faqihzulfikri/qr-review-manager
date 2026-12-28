import {
  activateQRCode,
  disableQRCode,
} from "./activation-actions";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateQRCodes } from "./actions";

export default async function QRCodesPage() {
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

  const { data: businesses } = await supabase
    .from("businesses")
    .select("id,name")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: true });

  const { data: qrCodes, error } = await supabase
    .from("qr_codes")
    .select("id,code,status,created_at,business_id")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const total = qrCodes?.length ?? 0;
  const active = qrCodes?.filter((qr) => qr.status === "active").length ?? 0;
  const pending = qrCodes?.filter((qr) => qr.status === "pending").length ?? 0;

  return (
    <main className="shell" style={{ paddingTop: 30, paddingBottom: 50 }}>
      <div style={{ marginBottom: 25 }}>
        <Link href="/dashboard">← Kembali ke Dashboard</Link>
        <h1 style={{ fontSize: 30, marginBottom: 5 }}>
          Generator QR Code Massal
        </h1>
        <p className="muted">
          Organisasi: {organization.name}
        </p>
      </div>

      <section className="card" style={{ marginBottom: 25 }}>
        <h2>Buat QR Code Baru</h2>

        {!businesses?.length ? (
          <p>
            Belum ada bisnis. Tambahkan bisnis terlebih dahulu di halaman
            <Link href="/businesses"> Manajemen Bisnis</Link>.
          </p>
        ) : (
          <form action={generateQRCodes}>
            <label>Pilih Bisnis *</label>
            <select
              name="business_id"
              required
              defaultValue=""
            >
              <option value="" disabled>
                -- Pilih bisnis --
              </option>

              {businesses.map((business) => (
                <option key={business.id} value={business.id}>
                  {business.name}
                </option>
              ))}
            </select>

            <label style={{ display: "block", marginTop: 15 }}>
              Jumlah QR Code *
            </label>
            <input
              type="number"
              name="quantity"
              min="1"
              max="500"
              defaultValue="10"
              required
            />

            <p className="muted" style={{ fontSize: 13 }}>
              Maksimal 500 QR Code dalam satu proses.
              QR yang dibuat akan berstatus Belum Aktif.
            </p>

            <button className="btn" type="submit">
              Buat QR Code
            </button>
          </form>
        )}
      </section>

      <section>
        <h2>Ringkasan QR Code</h2>

        <div className="card" style={{ marginBottom: 20 }}>
          <p>Total ditampilkan: <strong>{total}</strong></p>
          <p>Aktif: <strong>{active}</strong></p>
          <p>Belum aktif: <strong>{pending}</strong></p>
        </div>

        <h2>Daftar QR Code Terbaru</h2>

        {error && (
          <p style={{ color: "red" }}>
            Gagal mengambil QR: {error.message}
          </p>
        )}

        {!qrCodes?.length && !error && (
          <div className="card">
            Belum ada QR Code. Silakan buat QR pertama.
          </div>
        )}

        {qrCodes?.map((qr) => (
          <article
            className="card"
            key={qr.id}
            style={{ marginBottom: 12 }}
          >
            <h3>{qr.code}</h3>
            <p>
              Status:{" "}
              <strong>
                {qr.status === "active" ? "Aktif" :
                  qr.status === "pending" ? "Belum Aktif" : "Nonaktif"}
              </strong>
            </p>
            <p className="muted" style={{ fontSize: 13 }}>
              Dibuat: {new Date(qr.created_at).toLocaleString("id-ID")}
            </p>
		{(qr.status === "pending" || qr.status === "disabled") && (
  <form action={activateQRCode} style={{ marginTop: 15 }}>
    <input type="hidden" name="id" value={qr.id} />

    <label>Link Google Maps Review</label>
    <input
      type="url"
      name="destination_url"
      placeholder="https://maps.app.goo.gl/..."
      required
    />

    <button className="btn" type="submit">
      Aktifkan QR
    </button>
  </form>
)}

{qr.status === "active" && (
  <>
    <p>
      Link QR: <a href={`/r/${qr.code}`} target="_blank">
        /r/{qr.code}
      </a>
    </p>

    <form action={disableQRCode}>
      <input type="hidden" name="id" value={qr.id} />
      <button
        className="btn"
        type="submit"
        style={{ background: "#b42318" }}
      >
        Nonaktifkan QR
      </button>
    </form>
  </>
)}
          </article>
        ))}
      </section>
    </main>
  );
}

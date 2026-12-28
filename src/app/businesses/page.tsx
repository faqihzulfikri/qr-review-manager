
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  addBusiness,
  updateBusiness,
  deleteBusiness,
} from "./actions";

export default async function BusinessesPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: organization } = await supabase
    .from("organizations")
    .select("id,name")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (!organization) redirect("/onboarding");

  const { data: businesses, error } = await supabase
    .from("businesses")
    .select("id,name,address,google_review_url,created_at")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false });

  return (
    <main className="shell" style={{ paddingTop: 30, paddingBottom: 50 }}>
      <div style={{ marginBottom: 25 }}>
        <Link href="/dashboard">← Kembali ke Dashboard</Link>
        <h1 style={{ fontSize: 30, marginBottom: 5 }}>
          Manajemen Bisnis
        </h1>
        <p className="muted">
          Organisasi: {organization.name}
        </p>
      </div>

      <section className="card" style={{ marginBottom: 25 }}>
        <h2>Tambah Bisnis Baru</h2>

        <form action={addBusiness}>
          <label>Nama Bisnis *</label>
          <input
            name="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="Contoh: TB. Putri Jaya Mekar"
          />

          <label style={{ display: "block", marginTop: 15 }}>
            Alamat Bisnis
          </label>
          <input
            name="address"
            placeholder="Alamat lengkap bisnis"
          />

          <label style={{ display: "block", marginTop: 15 }}>
            Link Google Maps Review
          </label>
          <input
            name="google_review_url"
            type="url"
            placeholder="https://g.page/r/..."
          />

          <p className="muted" style={{ fontSize: 13 }}>
            Link Google Maps dapat ditambahkan atau diubah nanti.
          </p>

          <button className="btn" type="submit">
            Simpan Bisnis
          </button>
        </form>
      </section>

      <section>
        <h2>Daftar Bisnis ({businesses?.length ?? 0})</h2>

        {error && (
          <p style={{ color: "red" }}>
            Gagal mengambil data: {error.message}
          </p>
        )}

        {!businesses?.length && !error && (
          <div className="card">
            Belum ada bisnis. Silakan tambahkan bisnis pertama.
          </div>
        )}

        {businesses?.map((business) => (
          <article
            className="card"
            key={business.id}
            style={{ marginBottom: 18 }}
          >
            <h3>{business.name}</h3>
            <p className="muted">
              {business.address || "Alamat belum diisi"}
            </p>

            <p>
              {business.google_review_url ? (
                <a
                  href={business.google_review_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka Google Maps Review
                </a>
              ) : (
                <span className="muted">
                  Link Google Maps belum diisi
                </span>
              )}
            </p>

            <details>
              <summary style={{ cursor: "pointer" }}>
                Edit Bisnis
              </summary>

              <form action={updateBusiness} style={{ marginTop: 15 }}>
                <input
                  type="hidden"
                  name="id"
                  value={business.id}
                />

                <label>Nama Bisnis</label>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={120}
                  defaultValue={business.name}
                />

                <label style={{ display: "block", marginTop: 12 }}>
                  Alamat
                </label>
                <input
                  name="address"
                  defaultValue={business.address || ""}
                />

                <label style={{ display: "block", marginTop: 12 }}>
                  Link Google Maps Review
                </label>
                <input
                  name="google_review_url"
                  type="url"
                  defaultValue={business.google_review_url || ""}
                />

                <button
                  className="btn"
                  type="submit"
                  style={{ marginTop: 15 }}
                >
                  Simpan Perubahan
                </button>
              </form>
            </details>

            <form action={deleteBusiness} style={{ marginTop: 15 }}>
              <input
                type="hidden"
                name="id"
                value={business.id}
              />
              <button
                type="submit"
                className="btn"
                style={{ background: "#b42318" }}
              >
                Hapus Bisnis
              </button>
            </form>
          </article>
        ))}
      </section>
    </main>
  );
}


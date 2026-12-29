
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: organizations } = await supabase
    .from("organizations")
    .select("id,name,created_at")
    .order("created_at", { ascending: true })
    .limit(1);

  if (!organizations?.length) redirect("/onboarding");

  const org = organizations[0];

  const { count: qrCount } = await supabase
    .from("qr_codes")
    .select("*", { count: "exact", head: true })
    .eq("organization_id", org.id);

  const { count: activeCount } = await supabase
    .from("qr_codes")
    .select("*", { count: "exact", head: true })
    .eq("organization_id", org.id)
    .eq("status", "active");

  return (
    <>
      <header className="topbar">
        <div
          className="shell"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <strong>QR Review Manager</strong>
          <span className="muted">{user.email}</span>
        </div>
      </header>

      <main className="shell">
        <h1 style={{ fontSize: 30 }}>Dashboard</h1>

        <p className="muted">
          Kelola QR Code untuk {org.name}.
        </p>

        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            margin: "20px 0",
          }}
        >
          <Link className="btn" href="/dashboard">
            Dashboard
          </Link>

          <Link className="btn" href="/businesses">
            Kelola Bisnis
          </Link>

          <Link className="btn" href="/qrcodes">
            Kelola QR Code
          </Link>

          <Link className="btn" href="/qrcodes/print">
            Cetak QR PDF
          </Link>
        </nav>

        <section className="stats">
          <div className="stat">
            <span className="muted">Total QR</span>
            <strong>{qrCount ?? 0}</strong>
          </div>

          <div className="stat">
            <span className="muted">QR aktif</span>
            <strong>{activeCount ?? 0}</strong>
          </div>

          <div className="stat">
            <span className="muted">Belum aktif</span>
            <strong>
              {(qrCount ?? 0) - (activeCount ?? 0)}
            </strong>
          </div>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0 }}>
            Dashboard Organisasi
          </h2>

          <p className="muted">
            Kelola bisnis, buat QR Code massal,
            aktivasi QR, dan cetak QR Code.
          </p>

          <p>
            <strong>Organisasi:</strong> {org.name}
          </p>

          <p>
            <strong>ID organisasi:</strong>{" "}
            <code>{org.id}</code>
          </p>

          <form action="/auth/signout" method="post">
            <button className="btn" type="submit">
              Keluar
            </button>
          </form>
        </section>
      </main>
    </>
  );
}


 "use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const supabase = createClient();
  const router = useRouter();
  const [name,setName] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const { error } = await supabase.from("organizations").insert({ name, owner_id: user.id });
    setLoading(false);
    if (error) return setError(error.message);
    router.replace("/dashboard"); router.refresh();
  }

  return <main className="shell" style={{maxWidth:520,paddingTop:70}}>
    <section className="card">
      <h1 style={{marginTop:0}}>Siapkan ruang bisnis</h1>
      <p className="muted">Masukkan nama organisasi atau usaha yang akan dikelola.</p>
      <form onSubmit={submit}>
        <label className="field">Nama organisasi / usaha<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} placeholder="Contoh: PT Contoh Sejahtera" /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={loading}>{loading ? "Menyimpan..." : "Buat organisasi"}</button>
      </form>
    </section>
  </main>;
}
 "use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    router.replace("/dashboard"); router.refresh();
  }

  return <main className="shell" style={{maxWidth:440,paddingTop:70}}>
    <section className="card">
      <h1 style={{fontSize:28,marginTop:0}}>QR Review Manager</h1>
      <p className="muted">Masuk untuk mengelola QR bisnis Anda.</p>
      <form onSubmit={submit}>
        <label className="field">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label className="field">Password<input type="password" required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={loading} style={{width:"100%"}}>{loading ? "Memproses..." : "Masuk"}</button>
      </form>
      <p className="muted">Belum punya akun? <Link href="/register" style={{color:"#2457d6"}}>Daftar pelanggan</Link></p>
    </section>
  </main>;
}
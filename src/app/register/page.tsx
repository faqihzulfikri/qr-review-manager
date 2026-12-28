 "use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(""); setMessage(""); setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    if (data.session) { router.replace("/onboarding"); router.refresh(); }
    else setMessage("Pendaftaran berhasil. Periksa email untuk verifikasi, lalu login.");
  }

  return <main className="shell" style={{maxWidth:440,paddingTop:70}}>
    <section className="card">
      <h1 style={{fontSize:28,marginTop:0}}>Buat akun pelanggan</h1>
      <p className="muted">Setiap akun akan memiliki ruang data bisnis sendiri.</p>
      <form onSubmit={submit}>
        <label className="field">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label className="field">Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        {message && <p className="muted">{message}</p>}
        <button className="btn" disabled={loading} style={{width:"100%"}}>{loading ? "Membuat akun..." : "Daftar"}</button>
      </form>
      <p className="muted">Sudah punya akun? <Link href="/login" style={{color:"#2457d6"}}>Masuk</Link></p>
    </section>
  </main>;
}
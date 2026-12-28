import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  if (!/^QR-\d{6}$/.test(code)) {
    return new NextResponse("QR Code tidak ditemukan.", { status: 404 });
  }

  const supabase = await createClient();

  const { data: qr } = await supabase
    .from("qr_codes")
    .select("id,destination_url,status")
    .eq("code", code)
    .maybeSingle();

  if (!qr) {
    return new NextResponse("QR Code tidak ditemukan.", { status: 404 });
  }

  if (qr.status !== "active" || !qr.destination_url) {
    return new NextResponse(
      "QR Code belum aktif. Silakan hubungi pengelola.",
      { status: 403 }
    );
  }

  await supabase.from("scan_logs").insert({
    qr_id: qr.id,
    device_type: request.headers.get("user-agent")?.slice(0, 200) || null,
  });

  return NextResponse.redirect(qr.destination_url, 302);
}

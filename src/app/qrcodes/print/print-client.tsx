"use client";

import { useMemo, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";

type Business = {
  id: string;
  name: string;
};

type QRCodeItem = {
  id: string;
  code: string;
  status: string;
  business_id: string | null;
  business_name: string;
};

export default function PrintQRClient({
  businesses,
  qrCodes,
}: {
  businesses: Business[];
  qrCodes: QRCodeItem[];
}) {
  const [businessId, setBusinessId] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const filteredQRCodes = useMemo(() => {
    return qrCodes.filter((qr) => {
      return businessId === "all" || qr.business_id === businessId;
    });
  }, [qrCodes, businessId]);

  const selectedQRCodes = filteredQRCodes.filter((qr) =>
    selected.includes(qr.id)
  );

  function toggleQR(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function selectAll() {
    setSelected(filteredQRCodes.map((qr) => qr.id));
  }

  function clearSelection() {
    setSelected([]);
  }

  async function generatePDF() {
    if (!selectedQRCodes.length) {
      alert("Pilih minimal satu QR Code.");
      return;
    }

    setLoading(true);

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 8;
      const gap = 4;
      const columns = 2;
      const rows = 5;

      const cardWidth =
        (pageWidth - margin * 2 - gap) / columns;

      const cardHeight =
        (pageHeight - margin * 2 - gap * (rows - 1)) / rows;

      const origin = window.location.origin;

      for (let i = 0; i < selectedQRCodes.length; i++) {
        const qr = selectedQRCodes[i];

        if (i > 0 && i % (columns * rows) === 0) {
          pdf.addPage();
        }

        const position = i % (columns * rows);
        const column = position % columns;
        const row = Math.floor(position / columns);

        const x = margin + column * (cardWidth + gap);
        const y = margin + row * (cardHeight + gap);

        const permanentUrl = `${origin}/r/${qr.code}`;

        const qrImage = await QRCode.toDataURL(permanentUrl, {
          errorCorrectionLevel: "H",
          margin: 1,
          width: 500,
        });

        pdf.setDrawColor(190, 190, 190);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(x, y, cardWidth, cardHeight, 2, 2);

        const imageSize = 34;
        const imageX = x + (cardWidth - imageSize) / 2;
        const imageY = y + 3;

        pdf.addImage(
          qrImage,
          "PNG",
          imageX,
          imageY,
          imageSize,
          imageSize
        );

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(
          qr.business_name,
          x + cardWidth / 2,
          y + 41,
          { align: "center", maxWidth: cardWidth - 6 }
        );

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.text(
          qr.code,
          x + cardWidth / 2,
          y + 46,
          { align: "center" }
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(6);
        pdf.text(
          "Scan untuk memberikan ulasan",
          x + cardWidth / 2,
          y + 50,
          { align: "center" }
        );
      }

      pdf.save("QR-Review-Manager.pdf");
    } catch (error) {
      console.error(error);
      alert("Gagal membuat PDF. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="card" style={{ marginBottom: 20 }}>
        <h2>Pengaturan Cetak</h2>

        <label>Pilih Bisnis</label>
        <select
          value={businessId}
          onChange={(event) => {
            setBusinessId(event.target.value);
            setSelected([]);
          }}
        >
          <option value="all">Semua Bisnis</option>

          {businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>

        <p className="muted" style={{ fontSize: 13 }}>
          QR yang tersedia: {filteredQRCodes.length}
        </p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={selectAll}
          >
            Pilih Semua
          </button>

          <button
            type="button"
            className="btn"
            style={{ background: "#667085" }}
            onClick={clearSelection}
          >
            Batalkan Pilihan
          </button>
        </div>

        <hr style={{ margin: "20px 0" }} />

        <p>
          QR dipilih: <strong>{selected.length}</strong>
        </p>

        <p className="muted" style={{ fontSize: 13 }}>
          Ukuran kertas A4, portrait, 10 QR per halaman.
          QR aktif dan belum aktif dapat dicetak.
        </p>

        <button
          type="button"
          className="btn"
          onClick={generatePDF}
          disabled={loading || selected.length === 0}
        >
          {loading ? "Membuat PDF..." : "Unduh PDF"}
        </button>
      </div>

      <h2>Pilih QR Code</h2>

      {!filteredQRCodes.length && (
        <div className="card">
          Belum ada QR yang bisa dicetak untuk pilihan ini.
        </div>
      )}

      {filteredQRCodes.map((qr) => (
        <label
          key={qr.id}
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 10,
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={selected.includes(qr.id)}
            onChange={() => toggleQR(qr.id)}
            style={{ width: 20, height: 20 }}
          />

          <span>
            <strong>{qr.code}</strong>
            <br />
            <small className="muted">
              {qr.business_name} ·{" "}
              {qr.status === "active" ? "Aktif" : "Belum Aktif"}
            </small>
          </span>
        </label>
      ))}
    </section>
  );
}

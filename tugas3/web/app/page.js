"use client";

import { useRef, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const DAFTAR_TOPIK = ["HTML", "CSS", "Layout Responsif"];

export default function PendaftaranWorkshopAI() {
  const [nama, setNama] = useState("Jova Pratama Nihanda");
  const [nim, setNim] = useState("124140019");
  const [kelas, setKelas] = useState("RA");
  const [email, setEmail] = useState("jova.124140019@student.itera.ac.id");
  const [telepon, setTelepon] = useState("081234567890");
  const [sesiId, setSesiId] = useState(1);
  const [alasan, setAlasan] = useState("");
  const [topikDipilih, setTopikDipilih] = useState([]);

  const [memuatAi, setMemuatAi] = useState(false);
  const [statusAi, setStatusAi] = useState("");
  const [galatAi, setGalatAi] = useState("");
  const [ringkasanEdit, setRingkasanEdit] = useState("");
  const [keyakinanAi, setKeyakinanAi] = useState("");
  const [adaHasilAi, setAdaHasilAi] = useState(false);
  const kendaliAi = useRef(null);

  const [pesanSimpan, setPesanSimpan] = useState("");

  function toggleTopik(topik) {
    setTopikDipilih((prev) =>
      prev.includes(topik) ? prev.filter((t) => t !== topik) : [...prev, topik]
    );
  }

  async function handleMintaSaranAI() {
    setGalatAi("");
    setStatusAi("Menganalisis alasan dengan AI, biasanya 5 sampai 10 detik...");
    setMemuatAi(true);
    kendaliAi.current = new AbortController();

    try {
      const res = await fetch(`${API_BASE_URL}/pendaftar/saran-ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alasan }),
        signal: kendaliAi.current.signal,
      });

      if (!res.ok) {
        if (res.status === 422) {
          throw new Error("Isi alasan minimal 15 karakter agar dapat dianalisis AI.");
        }
        if (res.status === 502) {
          throw new Error("502 Bad Gateway: Jawaban AI tidak sesuai format. Silakan coba lagi.");
        }
        if (res.status === 503) {
          throw new Error("503 Service Unavailable: Layanan model AI sedang tidak aktif.");
        }
        throw new Error(`Gagal memanggil layanan AI (kode ${res.status}).`);
      }

      const data = await res.json();
      setTopikDipilih(data.topik_disarankan);
      setRingkasanEdit(data.ringkasan_motivasi);
      setKeyakinanAi(data.keyakinan);
      setAdaHasilAi(true);
      setStatusAi("Saran topik dan ringkasan motivasi berhasil dibuat.");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatusAi("Permintaan analisis AI dibatalkan oleh pengguna.");
      } else {
        setStatusAi("");
        setGalatAi(
          err.message === "Failed to fetch"
            ? "Gagal terhubung ke server FastAPI. Pastikan backend menyala."
            : err.message
        );
      }
    } finally {
      setMemuatAi(false);
    }
  }

  function handleBatalAI() {
    kendaliAi.current?.abort();
  }

  async function handleDaftar(e) {
    e.preventDefault();
    setPesanSimpan("Menyimpan pendaftaran ke PostgreSQL...");
    try {
      const res = await fetch(`${API_BASE_URL}/pendaftar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          nim,
          kelas,
          email,
          telepon: telepon || null,
          sesi_id: Number(sesiId),
          minat: topikDipilih.length > 0 ? topikDipilih.join(", ") : null,
          alasan: ringkasanEdit || alasan || null,
        }),
      });
      const hasil = await res.json();
      if (!res.ok) throw new Error(hasil.detail || "Gagal menyimpan pendaftaran");
      setPesanSimpan(`Berhasil terdaftar di PostgreSQL dengan ID #${hasil.id}!`);
    } catch (err) {
      setPesanSimpan(`Gagal: ${err.message}`);
    }
  }

  return (
    <main style={{ maxWidth: 760, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>WorkshopWeb — Pendaftaran dengan Asisten AI</h1>
      <p style={{ color: "#475569", marginBottom: 20 }}>
        Tulis alasan mengikuti workshop, lalu gunakan fitur AI untuk mendapatkan saran topik dan ringkasan motivasi.
      </p>

      <form onSubmit={handleDaftar} style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={{ display: "block", fontWeight: 600 }}>Nama Lengkap *</label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontWeight: 600 }}>NIM *</label>
            <input
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              required
              style={{ width: "100%", padding: 8 }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontWeight: 600 }}>Kelas *</label>
            <select value={kelas} onChange={(e) => setKelas(e.target.value)} style={{ width: "100%", padding: 8 }}>
              <option value="RA">RA</option>
              <option value="RB">RB</option>
              <option value="RC">RC</option>
              <option value="RD">RD</option>
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontWeight: 600 }}>Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: "100%", padding: 8 }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontWeight: 600 }}>Sesi Workshop *</label>
            <select value={sesiId} onChange={(e) => setSesiId(Number(e.target.value))} style={{ width: "100%", padding: 8 }}>
              <option value={1}>Pagi (08.00 - 10.00)</option>
              <option value={2}>Siang (13.00 - 15.00)</option>
              <option value={3}>Sore (15.30 - 17.00)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="alasan-input" style={{ display: "block", fontWeight: 600 }}>
            Alasan Mengikuti Workshop (minimal 15 karakter untuk saran AI)
          </label>
          <textarea
            id="alasan-input"
            rows={3}
            placeholder="Contoh: Saya ingin belajar membuat tampilan web yang rapi dan responsif di layar ponsel."
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />

          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={handleMintaSaranAI}
              disabled={memuatAi}
              style={{ padding: "8px 14px", background: "#0f766e", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
            >
              {memuatAi ? "Menganalisis..." : "Sarankan Topik & Ringkas (AI)"}
            </button>

            {memuatAi && (
              <button
                type="button"
                onClick={handleBatalAI}
                style={{ padding: "8px 14px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
              >
                Batalkan
              </button>
            )}
          </div>

          {statusAi && (
            <p role="status" style={{ marginTop: 8, color: "#1d4ed8", fontSize: 14 }}>
              {statusAi}
            </p>
          )}

          {galatAi && (
            <p role="alert" style={{ marginTop: 8, color: "#b91c1c", fontWeight: 600, fontSize: 14 }}>
              {galatAi}
            </p>
          )}
        </div>

        {adaHasilAi && (
          <section style={{ padding: 14, border: "1px solid #99f6e4", background: "#f0fdfa", borderRadius: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ color: "#0f766e", fontSize: 13 }}>
                Dibuat AI — periksa kembali dan edit sebelum mengirim
              </strong>
              <span style={{ fontSize: 13 }}>
                Keyakinan model: <strong>{keyakinanAi}</strong>
              </span>
            </div>

            {keyakinanAi === "rendah" && (
              <p style={{ color: "#b45309", fontSize: 13, marginBottom: 8 }}>
                Catatan: Alasan masih terlalu singkat sehingga tingkat keyakinan model rendah. Silakan sesuaikan topik secara manual.
              </p>
            )}

            <label htmlFor="ringkasan-ai" style={{ display: "block", fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
              Ringkasan Motivasi (dapat diedit):
            </label>
            <textarea
              id="ringkasan-ai"
              rows={2}
              value={ringkasanEdit}
              onChange={(e) => setRingkasanEdit(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            />
          </section>
        )}

        <div>
          <span style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
            Topik yang Diminati (otomatis terisi dari AI atau pilih manual):
          </span>
          <div style={{ display: "flex", gap: 16 }}>
            {DAFTAR_TOPIK.map((t) => (
              <label key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  checked={topikDipilih.includes(t)}
                  onChange={() => toggleTopik(t)}
                />
                {t}
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          style={{ padding: "10px 16px", background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}
        >
          Simpan Pendaftaran ke PostgreSQL
        </button>

        {pesanSimpan && (
          <p style={{ fontWeight: 600, color: "#0f172a" }}>{pesanSimpan}</p>
        )}
      </form>
    </main>
  );
}
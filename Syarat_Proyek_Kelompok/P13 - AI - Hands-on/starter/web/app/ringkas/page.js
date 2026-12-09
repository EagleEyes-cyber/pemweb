"use client";

import { useRef, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const kendali = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setStatus("Meringkas pengumuman, biasanya 5 sampai 15 detik...");
    setMemuat(true);

    kendali.current = new AbortController();

    try {
      const res = await fetch(`${API_BASE_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });

      if (!res.ok) {
        if (res.status === 502) {
          throw new Error("502 Bad Gateway: Jawaban model AI tidak sesuai format. Silakan coba lagi.");
        }
        if (res.status === 503) {
          throw new Error("503 Service Unavailable: Layanan model AI belum berjalan.");
        }
        if (res.status === 422) {
          throw new Error("422 Unprocessable Entity: Teks harus berisi 50 hingga 4900 karakter.");
        }
        throw new Error(`Terjadi kesalahan server (kode ${res.status}).`);
      }

      const data = await res.json();
      setKategori(data.kategori);
      setHasilEdit(data.poin.map((p, i) => `${i + 1}. ${p}`).join("\n"));
      setStatus("Ringkasan selesai dibuat.");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Permintaan ringkasan dibatalkan.");
      } else {
        setStatus("");
        setGalat(
          err.message === "Failed to fetch"
            ? "Gagal terhubung ke server FastAPI. Pastikan server aktif lalu coba lagi."
            : err.message
        );
      }
    } finally {
      setMemuat(false);
    }
  }

  function handleBatal() {
    kendali.current?.abort();
  }

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          Teks Pengumuman (50 – 4900 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
          placeholder="Tempel isi pengumuman kampus di sini..."
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          required
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button type="submit" disabled={memuat} style={{ padding: "8px 16px" }}>
            {memuat ? "Sedang Meringkas..." : "Ringkas"}
          </button>

          {memuat && (
            <button type="button" onClick={handleBatal} style={{ padding: "8px 16px" }}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {status && (
        <p role="status" style={{ marginTop: 12, color: "#1d4ed8" }}>
          {status}
        </p>
      )}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "#b91c1c", fontWeight: 600 }}>
          {galat}
        </p>
      )}

      {hasilEdit && (
        <section style={{ marginTop: 20, padding: 14, border: "1px solid #cbd5e1", borderRadius: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#0f766e" }}>
              Dibuat AI — periksa kembali sebelum dipakai
            </span>
            <span style={{ fontSize: 13 }}>
              Kategori: <strong>{kategori}</strong>
            </span>
          </div>

          <label htmlFor="hasil-ringkasan" style={{ display: "block", marginBottom: 6 }}>
            Hasil Ringkasan (dapat diedit):
          </label>
          <textarea
            id="hasil-ringkasan"
            rows={5}
            style={{ width: "100%", padding: 10 }}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";

const BATAS_SKS = 21;

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [diambil, setDiambil] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState("");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("3");

  const [galatKolom, setGalatKolom] = useState({});
  const [galatUmum, setGalatUmum] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  async function muatMatkul() {
    setMemuat(true);
    setGalatMuat("");
    try {
      const res = await fetch("http://localhost:8000/matkul");
      if (!res.ok) throw new Error(`Gagal memuat (${res.status})`);
      const data = await res.json();
      setDaftarMatkul(data);
    } catch {
      setGalatMuat("Gagal memuat daftar mata kuliah dari server FastAPI.");
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  const totalSks = daftarMatkul
    .filter((m) => diambil.includes(m.kode))
    .reduce((jumlah, m) => jumlah + m.sks, 0);

  function toggleAmbil(matkul) {
    if (diambil.includes(matkul.kode)) {
      setDiambil(diambil.filter((k) => k !== matkul.kode));
      return;
    }
    if (totalSks + matkul.sks > BATAS_SKS) {
      setGalatUmum(`Total SKS tidak boleh melebihi batas ${BATAS_SKS} SKS.`);
      return;
    }
    setGalatUmum("");
    setDiambil([...diambil, matkul.kode]);
  }

  async function tambahMatkul(e) {
    e.preventDefault();
    setGalatKolom({});
    setGalatUmum("");
    setPesanSukses("");

    const nilaiSks =
      sks.trim() === "" ? "" : Number.isNaN(Number(sks)) ? sks : Number(sks);

    const res = await fetch("http://localhost:8000/matkul", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, nama, sks: nilaiSks }),
    });

    if (res.status === 422) {
      const { detail } = await res.json();
      const errorPerKolom = {};

      for (const err of detail) {
        const namaKolom = err.loc?.[1];
        if (namaKolom) {
          errorPerKolom[namaKolom] = err.msg;
        }
      }

      setGalatKolom(errorPerKolom);
      if (detail?.[0]?.msg) {
        setGalatUmum(detail[0].msg);
      }
      return;
    }

    if (res.status === 409) {
      const { detail } = await res.json();
      setGalatUmum(detail || "Kode mata kuliah sudah terdaftar.");
      return;
    }

    if (!res.ok) {
      setGalatUmum("Gagal menyimpan. Coba lagi.");
      return;
    }

    setPesanSukses("Mata kuliah tersimpan.");
    setKode("");
    setNama("");
    setSks("3");
    muatMatkul();
  }

  return (
    <main style={{ maxWidth: "680px", margin: "24px auto", padding: "0 16px", fontFamily: "sans-serif" }}>
      <h1>KRS — Daftar Mata Kuliah</h1>
      <p>
        <strong>Total SKS diambil:</strong> {totalSks} / {BATAS_SKS} SKS
      </p>

      {galatUmum && (
        <p style={{ padding: "10px", background: "#fee2e2", color: "#b91c1c", borderRadius: "6px" }}>
          {galatUmum}
        </p>
      )}
      {pesanSukses && (
        <p style={{ padding: "10px", background: "#dcfce7", color: "#15803d", borderRadius: "6px" }}>
          {pesanSukses}
        </p>
      )}

      <form
        onSubmit={tambahMatkul}
        style={{ border: "1px solid #d1d5db", padding: "16px", borderRadius: "8px", marginBottom: "24px" }}
      >
        <h2 style={{ marginTop: 0, fontSize: "18px" }}>Tambah Mata Kuliah</h2>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Kode Mata Kuliah</label>
          <input
            type="text"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="Contoh: IF25-22020"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
          />
          {galatKolom.kode && (
            <small style={{ color: "#dc2626", display: "block", marginTop: "4px" }}>
              {galatKolom.kode}
            </small>
          )}
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Nama Mata Kuliah</label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Minimal 3 karakter"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
          />
          {galatKolom.nama && (
            <small style={{ color: "#dc2626", display: "block", marginTop: "4px" }}>
              {galatKolom.nama}
            </small>
          )}
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px" }}>Jumlah SKS</label>
          <input
            type="text"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
            placeholder="1 - 6"
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
          />
          {galatKolom.sks && (
            <small style={{ color: "#dc2626", display: "block", marginTop: "4px" }}>
              {galatKolom.sks}
            </small>
          )}
        </div>

        <button
          type="submit"
          style={{ padding: "8px 16px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
        >
          Simpan Mata Kuliah
        </button>
      </form>

      {memuat && <p>Memuat daftar mata kuliah...</p>}
      {galatMuat && <p style={{ color: "red" }}>{galatMuat}</p>}

      <div style={{ display: "grid", gap: "12px" }}>
        {daftarMatkul.map((m) => {
          const sudahDiambil = diambil.includes(m.kode);
          return (
            <div
              key={m.kode}
              style={{
                border: "1px solid #e5e7eb",
                padding: "12px 16px",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{m.kode}</strong> — {m.nama} ({m.sks} SKS)
              </div>
              <button
                type="button"
                onClick={() => toggleAmbil(m)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #2563eb",
                  background: sudahDiambil ? "#2563eb" : "#fff",
                  color: sudahDiambil ? "#fff" : "#2563eb",
                  cursor: "pointer",
                }}
              >
                {sudahDiambil ? "Batal" : "Ambil"}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}
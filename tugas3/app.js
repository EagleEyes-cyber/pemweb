const ENV = {
  API_BASE_URL: window.API_BASE_URL || "http://127.0.0.1:8000",
};

// --- HALAMAN PENDAFTARAN (pendaftaran.html) ---
const formDaftar = document.getElementById("form-daftar");
if (formDaftar) {
  const pesanBox = document.getElementById("pesan-status");
  const btnSubmit = formDaftar.querySelector('button[type="submit"]');

  formDaftar.addEventListener("submit", async (e) => {
    e.preventDefault();

    const minatTerpilih = Array.from(
      formDaftar.querySelectorAll('input[name="minat"]:checked')
    ).map((el) => el.value.toUpperCase());

    const sesiRadio = formDaftar.querySelector('input[name="sesi"]:checked');
    const payload = {
      nama: document.getElementById("nama").value.trim(),
      nim: document.getElementById("nim").value.trim(),
      kelas: document.getElementById("kelas").value,
      email: document.getElementById("email").value.trim(),
      telepon: document.getElementById("telepon").value.trim() || null,
      sesi_id: Number(sesiRadio ? sesiRadio.value : 1),
      minat: minatTerpilih.length > 0 ? minatTerpilih.join(", ") : null,
      alasan: document.getElementById("alasan").value.trim() || null,
    };

    btnSubmit.disabled = true;
    btnSubmit.textContent = "Menyimpan...";
    pesanBox.textContent = "Mengirim data pendaftaran ke server...";
    pesanBox.style.color = "#1d4ed8";

    try {
      const res = await fetch(`${ENV.API_BASE_URL}/pendaftar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const hasil = await res.json();
      if (!res.ok) {
        throw new Error(hasil.detail || "Gagal menyimpan pendaftaran");
      }

      window.location.href = `detail.html?id=${hasil.id}`;
    } catch (err) {
      pesanBox.textContent = `Gagal: ${err.message}`;
      pesanBox.style.color = "#b91c1c";
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = "Daftar Sekarang";
    }
  });
}

// --- HALAMAN DETAIL PENDAFTAR (detail.html) ---
const wadahDetail = document.getElementById("detail-body");
if (wadahDetail) {
  const statusMuat = document.getElementById("status-muat");
  const tabelSemua = document.getElementById("daftar-semua-pendaftar");
  let daftarCache = [];

  async function muatSemuaPendaftar() {
    statusMuat.textContent = "Memuat data pendaftar dari PostgreSQL...";
    statusMuat.style.color = "inherit";
    try {
      const res = await fetch(`${ENV.API_BASE_URL}/pendaftar`);
      if (!res.ok) throw new Error("Gagal mengambil data dari server API");
      daftarCache = await res.json();

      const params = new URLSearchParams(window.location.search);
      const targetId = Number(params.get("id"));
      const terpilih =
        daftarCache.find((item) => item.id === targetId) || daftarCache[0];

      if (!terpilih) {
        statusMuat.textContent =
          "Belum ada pendaftar di database. Silakan isi formulir pendaftaran.";
        wadahDetail.innerHTML = "";
        tabelSemua.innerHTML = "";
        return;
      }

      statusMuat.textContent =
        "Pendaftaran berhasil dicatat secara permanen di PostgreSQL.";
      tampilkanDetailUtama(terpilih);
      renderTabelSemua(daftarCache);
    } catch (err) {
      statusMuat.textContent = `Error: ${err.message}`;
      statusMuat.style.color = "#b91c1c";
    }
  }

  function tampilkanDetailUtama(p) {
    wadahDetail.innerHTML = `
      <tr><th scope="row">Nama Lengkap</th><td>${p.nama}</td></tr>
      <tr><th scope="row">NIM</th><td>${p.nim}</td></tr>
      <tr><th scope="row">Kelas</th><td>${p.kelas}</td></tr>
      <tr><th scope="row">Email</th><td>${p.email}</td></tr>
      <tr><th scope="row">No. Telepon</th><td>${p.telepon || "-"}</td></tr>
      <tr><th scope="row">Sesi</th><td>${p.sesi.nama} (${p.sesi.waktu})</td></tr>
      <tr><th scope="row">Topik Diminati</th><td>${p.minat || "-"}</td></tr>
      <tr><th scope="row">Alasan</th><td>${p.alasan || "-"}</td></tr>
      <tr><th scope="row">Status</th><td><span class="status">${p.status}</span></td></tr>
    `;
  }

  function renderTabelSemua(daftar) {
    tabelSemua.innerHTML = daftar
      .map(
        (p) => `
        <tr>
          <td>${p.nim}</td>
          <td>${p.nama} (${p.kelas})</td>
          <td>${p.sesi.nama}</td>
          <td>
            <button type="button" class="btn btn-sekunder" onclick="pilihDetail(${p.id})">Lihat</button>
            <button type="button" class="btn btn-sekunder" onclick="gantiSesi(${p.id})">Ubah Sesi</button>
            <button type="button" class="btn btn-utama" onclick="hapusPeserta(${p.id})">Hapus</button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  window.pilihDetail = (id) => {
    window.history.replaceState({}, "", `detail.html?id=${id}`);
    muatSemuaPendaftar();
  };

  window.gantiSesi = async (id) => {
    const item = daftarCache.find((x) => x.id === id);
    if (!item) return;
    const sesiBaru = item.sesi_id >= 3 ? 1 : item.sesi_id + 1;

    try {
      const res = await fetch(`${ENV.API_BASE_URL}/pendaftar/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: item.nama,
          nim: item.nim,
          kelas: item.kelas,
          email: item.email,
          telepon: item.telepon,
          sesi_id: sesiBaru,
          minat: item.minat,
          alasan: item.alasan,
        }),
      });
      if (!res.ok) throw new Error("Gagal memperbarui sesi pendaftar");
      await muatSemuaPendaftar();
    } catch (err) {
      alert(err.message);
    }
  };

  window.hapusPeserta = async (id) => {
    if (!confirm("Yakin ingin menghapus data pendaftar ini?")) return;
    try {
      const res = await fetch(`${ENV.API_BASE_URL}/pendaftar/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus pendaftar");
      await muatSemuaPendaftar();
    } catch (err) {
      alert(err.message);
    }
  };

  muatSemuaPendaftar();
}
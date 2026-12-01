
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "../icons";
import styles from "./page.module.css";

const WA = "https://wa.me/6281259215140";

const MAPS =
  "https://www.google.com/maps/search/?api=1&query=Jl.+Mawar+No.14+Bp.+Wetan+Gresik";

const DATA_TIPE = [
  {
    id: "standar",
    nama: "Kamar Tipe Standar",
    foto: "/image/tipe-kamar-standar.png",
    deskripsi:
      "Pilihan kamar nyaman untuk kamu yang menginginkan hunian praktis dengan fasilitas yang menunjang kebutuhan sehari-hari.",
    fasilitas: [
      "Kasur spring bed",
      "Free WiFi",
      "Kamar mandi dalam",
      "TV Digital",
      "Teko listrik/kamar",
      "Lemari baju",
      "Meja dan kursi di dalam kamar",
      "AC",
      "Listrik (token) bulanan",
      "Air PDAM Umbulan Pasuruan",
      "Satu jendela yang mengarah keluar",
    ],
  },
  {
    id: "eksklusif",
    nama: "Kamar Tipe Exclusive",
    foto: "/image/kamar-exclusive.png",
    deskripsi:
      "Pilihan kamar dengan kenyamanan ekstra untuk menemani aktivitas dan waktu istirahatmu.",
    fasilitas: [
      "Kasur spring bed",
      "Free WiFi",
      "Kamar mandi dalam",
      "TV Digital",
      "Teko listrik/kamar",
      "Lemari baju",
      "Meja dan kursi di dalam kamar",
      "AC",
      "Listrik (token) bulanan",
      "Air PDAM Umbulan Pasuruan",
      "Dua jendela yang mengarah keluar",
    ],
  },
];

const GALERI = [
  {
    src: "/image/tipe-kamar-standar.png",
    nama: "Kamar Standar",
  },
  {
    src: "/image/kamar-exclusive.png",
    nama: "Kamar Exclusive",
  },
  {
    src: "/image/dapur-bersama.png",
    nama: "Dapur Bersama",
  },
  {
    src: "/image/parkiran-luas.png",
    nama: "Area Parkir",
  },
];

// ==========================================
// STYLE MODAL
// ==========================================

const overlayStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  background: "rgba(10, 22, 35, 0.68)",
  backdropFilter: "blur(5px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
};

const panelStyle = {
  width: "100%",
  maxWidth: "900px",
  maxHeight: "88vh",
  background: "#f7ebdf",
  borderRadius: "26px",
  boxShadow: "0 25px 80px rgba(0,0,0,.25)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

const headerStyle = {
  padding: "25px 30px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "15px",
  borderBottom: "1px solid rgba(12,45,87,.12)",
  flexShrink: 0,
};

const bodyStyle = {
  padding: "25px 30px",
  overflowY: "auto",
  flex: 1,
  minHeight: 0,
};

const footerStyle = {
  padding: "18px 30px",
  display: "flex",
  justifyContent: "flex-end",
  alignItems: "center",
  gap: "12px",
  borderTop: "1px solid rgba(12,45,87,.12)",
  background: "#fff",
  flexShrink: 0,
};

const closeStyle = {
  width: "42px",
  height: "42px",
  border: "none",
  borderRadius: "13px",
  background: "#f3e6d9",
  color: "#06284b",
  fontSize: "25px",
  cursor: "pointer",
  flexShrink: 0,
};

const titleStyle = {
  color: "#082b50",
  fontSize: "25px",
  fontWeight: 800,
  margin: "5px 0 0",
};

const eyebrowStyle = {
  color: "#bd895f",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "2px",
};

const primaryButtonStyle = {
  border: "none",
  borderRadius: "12px",
  padding: "12px 22px",
  background: "#06284b",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButtonStyle = {
  border: "none",
  borderRadius: "12px",
  padding: "12px 22px",
  background: "#e9e9e9",
  color: "#082b50",
  fontWeight: 700,
  cursor: "pointer",
};

const inputStyle = {
  width: "100%",
  padding: "13px 15px",
  border: "1px solid #d8d8d8",
  borderRadius: "11px",
  background: "#fff",
  color: "#173653",
  fontSize: "14px",
  outlineColor: "#c38f65",
  boxSizing: "border-box",
};

const fieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "9px",
  marginBottom: "21px",
  color: "#092d51",
  fontSize: "14px",
  fontWeight: 700,
};

const smallTextStyle = {
  fontSize: "13px",
  color: "#64748b",
  fontWeight: 400,
};

// ==========================================
// HELPER
// ==========================================

function formatRupiah(angka) {
  if (
    angka === null ||
    angka === undefined ||
    !Number.isFinite(Number(angka))
  ) {
    return "Belum tersedia";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka));
}

function formatTanggal(value) {
  if (!value) return "—";
  const dateOnly = String(value).slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateOnly;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}


async function ambilJson(url) {
  const response = await fetch(url, {
    cache: "no-store",
    credentials: "same-origin",
  });

  const raw = await response.text();

  let result = {};

  try {
    result = raw ? JSON.parse(raw) : {};
  } catch {
    result = { message: raw };
  }

  if (!response.ok || result.success === false) {
    console.error("API OWNER ERROR:", {
      endpoint: url,
      status: response.status,
      response: result,
    });

    throw new Error(
      `${url} | HTTP ${response.status} | ${
        result.error || result.message || "Gagal mengambil data"
      }`
    );
  }

  return result;
}


function salinDataTipe(tipe) {
  return {
    ...tipe,
    fasilitas: [...tipe.fasilitas],
  };
}

function nomorKamarData(room) {
  return (
    room?.nomor_kamar ??
    room?.nomor ??
    room?.no_kamar ??
    room?.room_number ??
    room?.number ??
    "-"
  );
}

function statusKamar(room) {
  const status = String(
    room?.status ??
    room?.status_kamar ??
    room?.status_penghuni ??
    ""
  ).toLowerCase().trim();

  if (
    ["terisi", "occupied", "dihuni", "ditempati"].includes(status)
  ) {
    return "terisi";
  }

  if (
    ["dipesan", "reserved", "booking"].includes(status)
  ) {
    return "dipesan";
  }

  return "kosong";
}

// ==========================================
// DASHBOARD OWNER
// ==========================================

export default function OwnerDashboardPage() {
  // DATA
  const [menuOpen, setMenuOpen] = useState(false);
  const [ringkasan, setRingkasan] = useState(null);
  const [daftarKamar, setDaftarKamar] = useState([]);
  const [dataOwner, setDataOwner] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // EDIT KAMAR
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [preview, setPreview] = useState({});
  const [pesan, setPesan] = useState("");
  const [fotoTambahan, setFotoTambahan] = useState([]);
  const [fotoGalat, setFotoGalat] = useState("");

  // MODAL PROFIL
  const [profilOpen, setProfilOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // MODAL TAGIHAN DAN AKSI VERIFIKASI PEMBAYARAN
  const [tagihanOpen, setTagihanOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);
  const [paymentActionMessage, setPaymentActionMessage] = useState("");

  // ========================================
  // AMBIL DATA API
  // ========================================

  async function muatData() {
    try {
      setLoading(true);
      setError("");

      const [
        dataRingkasan,
        dataKamar,
        monitoringOwner,
      ] = await Promise.all([
        ambilJson("/api/rooms/ringkasan"),
        ambilJson("/api/rooms"),
        ambilJson("/api/owner/monitoring"),
      ]);

      if (
        !Array.isArray(dataRingkasan?.per_tipe) ||
        !Array.isArray(dataKamar) ||
        monitoringOwner?.success !== true ||
        !Array.isArray(monitoringOwner?.kamar) ||
        !Array.isArray(monitoringOwner?.tagihan)
      ) {
        throw new Error(
          "Format respons monitoring tidak sesuai."
        );
      }

      setRingkasan(dataRingkasan);
      setDaftarKamar(dataKamar);
      setDataOwner(monitoringOwner);
    } catch (err) {
      console.error("OWNER DASHBOARD ERROR:", err);

      setError(
        err.message || "Gagal memuat data."
      );
    } finally {
      setLoading(false);
    }
  }

  async function aksiVerifikasiPembayaran(keputusan) {
    if (!selectedBill?.id_pembayaran) {
      setPaymentActionMessage("Data pembayaran tidak ditemukan.");
      return;
    }

    if (!["terima", "tolak"].includes(keputusan)) return;

    const konfirmasi =
      keputusan === "terima"
        ? "Verifikasi pembayaran ini? Tagihan akan ditandai lunas dan masa sewa diperbarui."
        : "Tolak bukti pembayaran ini? Penghuni perlu mengunggah bukti baru.";

    if (!window.confirm(konfirmasi)) return;

    setPaymentActionLoading(true);
    setPaymentActionMessage("");

    try {
      const response = await fetch("/api/owner/pembayaran/verifikasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          id_pembayaran: selectedBill.id_pembayaran,
          keputusan,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message || `Gagal memproses pembayaran (HTTP ${response.status}).`
        );
      }

      setSelectedBill(null);
      setPesan(result.message || "Status pembayaran berhasil diperbarui.");
      await muatData();
    } catch (err) {
      console.error("VERIFIKASI PEMBAYARAN:", err);
      setPaymentActionMessage(err.message || "Terjadi kesalahan saat memproses pembayaran.");
    } finally {
      setPaymentActionLoading(false);
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  // ========================================
  // KUNCI SCROLL DAN TUTUP DENGAN ESC
  // ========================================

  useEffect(() => {
    const modalAktif =
      menuOpen ||
      profilOpen ||
      selectedRoom !== null ||
      tagihanOpen ||
      selectedBill !== null ||
      editId !== null;

    if (!modalAktif) return;

    const scrollLama = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key !== "Escape") return;

      if (selectedBill !== null) {
        setSelectedBill(null);
      } else if (selectedRoom !== null) {
        setSelectedRoom(null);
      } else if (tagihanOpen) {
        setTagihanOpen(false);
      } else if (profilOpen) {
        setProfilOpen(false);
      } else if (editId !== null) {
        batalEdit();
      } else {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = scrollLama;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [
    menuOpen,
    profilOpen,
    selectedRoom,
    tagihanOpen,
    selectedBill,
    editId,
  ]);

  // ========================================
  // RINGKASAN MONITORING
  // ========================================

  const total = Number(
    ringkasan?.total_kamar ?? 0
  );

  const tersedia = Number(
    ringkasan?.kamar_tersedia ?? 0
  );

  const terisi = Number(
    ringkasan?.kamar_terisi ?? 0
  );

  const dipesan = Number(
    ringkasan?.kamar_dipesan ?? 0
  );

  const okupansi =
    total > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((terisi / total) * 100)
          )
        )
      : 0;

  // ========================================
  // DATA TAGIHAN
  // ========================================

  const seluruhTagihan = dataOwner?.tagihan ?? [];

  const daftarBelumBayar = seluruhTagihan.filter(
    (item) =>
      item.status_tagihan === "belum_bayar"
  );

  const daftarMenungguVerifikasi = seluruhTagihan.filter(
    (item) =>
      item.status_tagihan === "menunggu_verifikasi"
  );

  const jumlahBelumBayar =
    dataOwner?.ringkasan_tagihan?.jumlah_belum_bayar ??
    daftarBelumBayar.length;

  const jumlahMenunggu =
    dataOwner?.ringkasan_tagihan?.jumlah_menunggu_verifikasi ??
    daftarMenungguVerifikasi.length;

  // ========================================
  // DATA PINTU KAMAR
  // ========================================

  const dataPintuKamar = daftarKamar
    .map((room) => {
      const profil = dataOwner?.kamar?.find(
        (item) =>
          String(item.id_kamar) === String(room.id)
      );

      const status = statusKamar({
        ...room,
        status: profil?.status ?? room.status,
      });

      return {
        id: String(room.id),
        nomor: nomorKamarData(room),
        status,
        data: room,
        profil,
      };
    })
    .sort(
      (a, b) =>
        Number(a.nomor) - Number(b.nomor)
    );

  const kamarDipilih = dataPintuKamar.find(
    (room) => room.id === selectedRoom
  );

  const penghuniTerpilih = kamarDipilih?.profil;

  // ========================================
  // INFORMASI TIPE KAMAR
  // ========================================

  function informasiTipe(id) {
    const perTipe =
      ringkasan?.per_tipe?.find(
        (item) => item.tipe === id
      );

    const kamarSesuai = daftarKamar.filter(
      (item) => item.tipe === id
    );

    const hargaList = kamarSesuai
      .map((item) => Number(item.harga))
      .filter(
        (harga) =>
          Number.isFinite(harga) && harga > 0
      );

    return {
      harga: hargaList.length
        ? Math.min(...hargaList)
        : null,

      tersedia: perTipe
        ? Number(perTipe.kamar_tersedia)
        : null,

      total: perTipe
        ? Number(perTipe.total_kamar)
        : null,

      terisi: perTipe
        ? Number(perTipe.kamar_terisi)
        : null,
    };
  }

  // ========================================
  // EDIT TIPE KAMAR
  // ========================================

  function bukaEdit(tipe) {
    const info = informasiTipe(tipe.id);

    setDraft({
      ...salinDataTipe(tipe),
      ...preview[tipe.id],

      fasilitas: [
        ...(preview[tipe.id]?.fasilitas ??
          tipe.fasilitas),
      ],

      harga:
        preview[tipe.id]?.harga ??
        info.harga ??
        "",
    });

    setEditId(tipe.id);
    setPesan("");
  }

  function ubahDraft(field, value) {
    setDraft((old) => ({
      ...old,
      [field]: value,
    }));
  }

  function ubahFasilitas(index, value) {
    setDraft((old) => {
      const fasilitas = [...old.fasilitas];
      fasilitas[index] = value;

      return {
        ...old,
        fasilitas,
      };
    });
  }

  function tambahFasilitas() {
    setDraft((old) => ({
      ...old,
      fasilitas: [...old.fasilitas, ""],
    }));
  }

  function hapusFasilitas(index) {
    setDraft((old) => ({
      ...old,
      fasilitas: old.fasilitas.filter(
        (_, i) => i !== index
      ),
    }));
  }

  function batalEdit() {
    setEditId(null);
    setDraft(null);
    setPesan("");
  }

  function simpanPratinjau(e) {
    e.preventDefault();

    if (!draft) return;

    const harga = Number(draft.harga);

    if (
      !Number.isSafeInteger(harga) ||
      harga <= 0
    ) {
      setPesan(
        "Harga harus berupa angka bulat lebih dari nol."
      );
      return;
    }

    if (!draft.nama.trim()) {
      setPesan("Nama tipe kamar wajib diisi.");
      return;
    }

    const hasil = {
      nama: draft.nama.trim(),
      deskripsi: draft.deskripsi.trim(),
      harga,
      foto: draft.foto,
      fasilitas: draft.fasilitas
        .map((item) => item.trim())
        .filter(Boolean),
    };

    setPreview((old) => ({
      ...old,
      [editId]: hasil,
    }));

    setEditId(null);
    setDraft(null);

    setPesan(
      "Pratinjau berhasil diperbarui. Perubahan belum disimpan ke database atau website publik."
    );
  }

  // ========================================
  // UPLOAD FOTO KAMAR
  // ========================================

  function pilihFotoKamar(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPesan("Pilih file gambar.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPesan("Ukuran foto maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        ubahDraft("foto", reader.result);
      }
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  }

  // ========================================
  // GALERI FOTO
  // ========================================

  function tambahFotoGaleri(e) {
    const files = Array.from(
      e.target.files || []
    );

    setFotoGalat("");

    const valid = files.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 5 * 1024 * 1024
    );

    if (valid.length !== files.length) {
      setFotoGalat(
        "Sebagian foto diabaikan. Gunakan gambar maksimal 5 MB."
      );
    }

    valid.forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          setFotoTambahan((old) => [
            ...old,
            {
              id:
                Date.now().toString() +
                Math.random().toString(36),
              src: reader.result,
              nama: file.name,
            },
          ]);
        }
      };

      reader.readAsDataURL(file);
    });

    e.target.value = "";
  }

  function hapusFotoTambahan(id) {
    setFotoTambahan((old) =>
      old.filter((item) => item.id !== id)
    );
  }

  // ========================================
  // NAVIGASI
  // ========================================

  const navLinks = (
    <>
      <Link
        href="/owner"
        aria-current="page"
        onClick={() => setMenuOpen(false)}
      >
        Beranda
      </Link>

      <Link
        href="/owner/invitation-codes"
        onClick={() => setMenuOpen(false)}
      >
        Kode Undangan
      </Link>

      <Link
        href="/ulasan"
        onClick={() => setMenuOpen(false)}
      >
        Ulasan
      </Link>
    </>
  );

  // ========================================
  // TAMPILAN DASHBOARD
  // ========================================

  return (
    <div className={styles.page}>
      {/* HEADER */}

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link
            href="/owner"
            className={styles.brand}
            aria-label="Beranda Owner Kost Aulia"
          >
            <Image
              src="/image/logo-kost-aulia.png"
              alt="Logo Kost Aulia"
              width={137}
              height={81}
              className={styles.logo}
              priority
            />
          </Link>

          <nav className={styles.nav}>
            {navLinks}
          </nav>

          <Link
            href="/"
            className={styles.backButton}
          >
            Beranda Publik <span>↗</span>
          </Link>

          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu Owner"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* MENU MOBILE */}

      {menuOpen && (
        <button
          type="button"
          className={styles.menuOverlay}
          onClick={() => setMenuOpen(false)}
          aria-label="Tutup menu"
        />
      )}

      <aside
        className={`${styles.mobileMenu} ${
          menuOpen ? styles.mobileMenuOpen : ""
        }`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className={styles.mobileMenuTop}>
          <div className={styles.mobileMenuHead}>
            <Image
              src="/image/logo-kost-aulia.png"
              alt="Kost Aulia"
              width={137}
              height={81}
              className={styles.logo}
            />

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
            >
              ×
            </button>
          </div>

          <h2>Menu Pemilik</h2>

          {navLinks}

          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
          >
            Beranda Publik
          </Link>
        </div>

        <div className={styles.mobileMenuBottom}>
          <strong>Kost Aulia Gresik</strong>
          <p>Jl. Mawar No.14, Bp. Wetan, Gresik</p>
          <a href={WA}>0812 - 5921 - 5140</a>
        </div>
      </aside>

      <main>
        {/* HERO */}

        <section className={styles.hero}>
          <Image
            src="/image/kost-tampak-luar.png"
            alt="Tampak luar Kost Aulia"
            fill
            priority
            sizes="100vw"
            className={styles.heroBg}
          />

          <div className={styles.heroOverlay} />

          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              OWNER DASHBOARD
              <br />
              PANEL PEMILIK · KOST AULIA GRESIK
            </span>

            <h1>Manajemen Kost</h1>

            <p className={styles.heroSubtitle}>
              Pantau kamar, kelola informasi hunian,
              dan lihat ringkasan operasional kost.
            </p>

            {error && (
              <div
                className={styles.apiError}
                role="alert"
              >
                <span>{error}</span>

                <button
                  type="button"
                  onClick={muatData}
                  disabled={loading}
                >
                  {loading ? "Memuat..." : "Coba Lagi"}
                </button>
              </div>
            )}

            {/* RINGKASAN */}

            <div className={styles.summaryGrid}>
              {/* MONITORING KAMAR */}

              <article className={styles.summaryCard}>
                <h2>Monitoring Kamar</h2>

                <div className={styles.monitorBox}>
                  <div className={styles.monitorHeader}>
                    <span>
                      <svg
                        className={styles.lineIcon}
                        viewBox="0 0 32 32"
                        aria-hidden="true"
                      >
                        <path d="M5 23V10m0 8h21v5M8 13h7a4 4 0 0 1 4 4v1H8zM5 25h23" />
                        <path d="M8 10h7" />
                      </svg>
                      Okupansi Kamar
                    </span>

                    <strong>
                      {loading
                        ? "Memuat..."
                        : `${terisi} / ${total} Terisi`}
                    </strong>
                  </div>

                  <div
                    className={styles.monitorProgress}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={okupansi}
                  >
                    <div
                      className={styles.monitorProgressFill}
                      style={{
                        width: `${okupansi}%`,
                      }}
                    />
                  </div>

                  <div className={styles.monitorFooter}>
                    <span>
                      {tersedia} tersedia · {dipesan} dipesan
                    </span>
                    <span>{okupansi}% terisi</span>
                  </div>
                </div>
              </article>

              {/* TAGIHAN */}

              <article className={styles.summaryCard}>
                <h2>Tagihan</h2>

                <div className={styles.billBox}>
                  <div className={styles.billContent}>
                    <span>
                      Belum Bayar · {jumlahMenunggu} menunggu verifikasi
                    </span>

                    <div className={styles.billMain}>
                      <svg
                        className={`${styles.lineIcon} ${styles.billLineIcon}`}
                        viewBox="0 0 32 32"
                        aria-hidden="true"
                      >
                        <path d="M6 5h20v22H6zM10 10h12M10 15h12M10 20h12" />
                      </svg>

                      <strong>
                        {loading
                          ? "Memuat..."
                          : `${jumlahBelumBayar} Tagihan`}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.billButton}
                    onClick={() => {
                      setSelectedBill(null);
                      setTagihanOpen(true);
                    }}
                  >
                    Lihat Detail
                    <span>⟶</span>
                  </button>
                </div>
              </article>
            </div>

            {/* TOMBOL PROFIL */}

            <div className={styles.heroActions}>
              <button
                type="button"
                className={styles.heroButton}
                onClick={() => {
                  setSelectedRoom(null);
                  setProfilOpen(true);
                }}
              >
                Lihat Profil Penghuni
                <span>→</span>
              </button>
            </div>
          </div>
        </section>

        {/* INFORMASI KAMAR */}

        <section className={styles.mainSection}>
          <div className={styles.contentInner}>
            <section
              id="kelola-kamar"
              className={styles.manageSection}
            >
              <div className={styles.sectionHeading}>
                <span className={styles.sectionEyebrow}>
                  INFORMASI KAMAR
                </span>

                <h2>Kelola Tipe Kamar</h2>

                <p>
                  Kelola informasi harga, deskripsi, foto,
                  dan fasilitas kamar Kost Aulia.
                </p>
              </div>

              {pesan && (
                <div
                  className={styles.notice}
                  role="status"
                >
                  {pesan}
                </div>
              )}

              <div className={styles.roomGrid}>
                {DATA_TIPE.map((tipe) => {
                  const info = informasiTipe(tipe.id);
                  const perubahan = preview[tipe.id] || {};

                  const nama =
                    perubahan.nama || tipe.nama;

                  const deskripsi =
                    perubahan.deskripsi ?? tipe.deskripsi;

                  const foto =
                    perubahan.foto || tipe.foto;

                  const harga =
                    perubahan.harga ?? info.harga;

                  const fasilitas =
                    perubahan.fasilitas ?? tipe.fasilitas;

                  return (
                    <article
                      key={tipe.id}
                      className={styles.roomCard}
                    >
                      <div className={styles.roomImageWrap}>
                        {foto.startsWith("data:") ? (
                          <img
                            src={foto}
                            alt={nama}
                            className={styles.roomImage}
                          />
                        ) : (
                          <Image
                            src={foto}
                            alt={nama}
                            width={600}
                            height={380}
                            className={styles.roomImage}
                          />
                        )}
                      </div>

                      <div className={styles.roomBody}>
                        <div className={styles.roomHeader}>
                          <div>
                            <span className={styles.roomLabel}>
                              KOST AULIA
                            </span>
                            <h3>{nama}</h3>
                          </div>

                          <button
                            type="button"
                            className={styles.editButton}
                            onClick={() => bukaEdit(tipe)}
                          >
                            ✎ Edit
                          </button>
                        </div>

                        <p className={styles.roomDescription}>
                          {deskripsi}
                        </p>

                        <div className={styles.priceBox}>
                          <span>Tarif Sewa / Bulan</span>
                          <strong>
                            {formatRupiah(harga)}
                          </strong>
                        </div>

                        {perubahan.harga !== undefined && (
                          <span className={styles.previewBadge}>
                            Pratinjau lokal
                          </span>
                        )}

                        <div className={styles.roomMeta}>
                          <span>
                            Tersedia:{" "}
                            <strong>
                              {info.tersedia ?? "—"}
                            </strong>
                          </span>

                          <span>
                            Total:{" "}
                            <strong>
                              {info.total ?? "—"}
                            </strong>
                          </span>
                        </div>

                        <div className={styles.facilityBlock}>
                          <h4>Fasilitas Kamar</h4>

                          <ul>
                            {fasilitas.map((item, index) => (
                              <li key={`${item}-${index}`}>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* GALERI */}

            <section
              id="galeri"
              className={styles.gallerySection}
            >
              <div className={styles.sectionHeading}>
                <span className={styles.sectionEyebrow}>
                  FOTO KOST
                </span>

                <h2>Galeri Kost Aulia</h2>

                <p>
                  Dokumentasi fasilitas dan lingkungan
                  Kost Aulia.
                </p>
              </div>

              <div className={styles.galleryGrid}>
                {GALERI.map((item) => (
                  <div
                    className={styles.galleryCard}
                    key={item.src}
                  >
                    <Image
                      src={item.src}
                      alt={item.nama}
                      width={400}
                      height={280}
                      className={styles.galleryImage}
                    />
                    <span>{item.nama}</span>
                  </div>
                ))}

                {fotoTambahan.map((item) => (
                  <div
                    className={styles.galleryCard}
                    key={item.id}
                  >
                    <img
                      src={item.src}
                      alt={item.nama}
                      className={styles.galleryImage}
                    />

                    <div className={styles.galleryCardBottom}>
                      <span>{item.nama}</span>

                      <button
                        type="button"
                        onClick={() =>
                          hapusFotoTambahan(item.id)
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.galleryActions}>
                <label
                  className={styles.uploadButton}
                  htmlFor="foto-galeri"
                >
                  + Tambahkan Foto
                </label>

                <input
                  id="foto-galeri"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={tambahFotoGaleri}
                  className={styles.hiddenInput}
                />

                <p>
                  Foto tambahan masih berupa pratinjau
                  lokal dan belum diunggah ke server.
                </p>

                {fotoGalat && (
                  <p role="alert">{fotoGalat}</p>
                )}
              </div>
            </section>
          </div>
        </section>

        {/* FOOTER */}

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <Link href="/owner">
                <Image
                  src="/image/logo-kost-aulia.png"
                  alt="Logo Kost Aulia"
                  width={137}
                  height={81}
                  className={styles.logo}
                />
              </Link>

              <p>
                Kost khusus putri yang terletak di pusat kota
                Gresik dengan fasilitas lengkap untuk hidup
                yang lebih tenang.
              </p>
            </div>

            <div className={styles.footerColumn}>
              <h4>LINK</h4>
              <Link href="/owner">Beranda Owner</Link>
              <Link href="/owner/invitation-codes">
                Kode Undangan
              </Link>
              <Link href="/">Beranda Publik</Link>
              <Link href="/facilities">Fasilitas</Link>
            </div>

            <div className={styles.footerColumn}>
              <h4>KONTAK</h4>
              <a href={WA}>0812 - 5921 - 5140</a>

              <div className={styles.socialLinks}>
                <a
                  href="https://instagram.com/itsaulia.kost"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram Kost Aulia"
                >
                  <Icon name="instagram" size={20} />
                </a>

                <a
                  href="https://tiktok.com/@auliakost.gresik"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok Kost Aulia"
                >
                  <Icon name="tiktok" size={20} />
                </a>
              </div>
            </div>

            <div className={styles.footerColumn}>
              <h4>LOKASI</h4>
              <p>
                Jl. Mawar No.14
                <br />
                Bp. Wetan, Gresik
              </p>

              <a
                href={MAPS}
                target="_blank"
                rel="noreferrer"
              >
                Lihat di Google Maps ↗
              </a>
            </div>
          </div>

          <div className={styles.footerBottom}>
            © Kost Aulia — Panel Pemilik
          </div>
        </footer>
      </main>

      {/* =====================================
          MODAL 1: GRID PINTU KAMAR
      ===================================== */}

      {profilOpen && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setProfilOpen(false);
              setSelectedRoom(null);
            }
          }}
        >
          <section
            style={panelStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profil-title"
          >
            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  DATA PENGHUNI
                </span>

                <h2
                  id="profil-title"
                  style={titleStyle}
                >
                  Profil Penghuni
                </h2>

                <p style={smallTextStyle}>
                  Pilih pintu kamar untuk melihat informasi penghuni.
                </p>
              </div>

              <button
                type="button"
                style={closeStyle}
                onClick={() => {
                  setProfilOpen(false);
                  setSelectedRoom(null);
                }}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div style={bodyStyle}>
              {/* LEGENDA */}

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: "25px",
                  marginBottom: "28px",
                  color: "#082b50",
                  fontWeight: 600,
                  fontSize: "13px",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#ef292d",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Kamar Kosong
                </span>

                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#20ce68",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Kamar Terisi
                </span>

                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#e9a33d",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Dipesan
                </span>
              </div>

              {loading ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>
                  Memuat data kamar...
                </p>
              ) : dataPintuKamar.length === 0 ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>
                  Belum ada data kamar.
                </p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(105px, 1fr))",
                    gap: "25px 15px",
                    justifyItems: "center",
                  }}
                >
                  {dataPintuKamar.map((room) => {
                    const warna =
                      room.status === "terisi"
                        ? "#20ce68"
                        : room.status === "dipesan"
                        ? "#e9a33d"
                        : "#ef292d";

                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() =>
                          setSelectedRoom(room.id)
                        }
                        aria-label={`Lihat Kamar ${room.nomor}`}
                        style={{
                          border: "none",
                          background: "transparent",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "8px",
                          color: "#082b50",
                          minWidth: 0,
                          padding: "4px",
                        }}
                      >
                        {/* BENTUK PINTU */}

                        <div
                          style={{
                            width: "57px",
                            height: "84px",
                            background: warna,
                            borderRadius: "5px 5px 0 0",
                            position: "relative",
                            boxShadow:
                              "inset -5px 0 0 rgba(0,0,0,.06)",
                            transition: "transform .2s",
                          }}
                        >
                          {/* GAGANG PINTU */}

                          <span
                            style={{
                              position: "absolute",
                              right: "8px",
                              top: "48%",
                              width: "9px",
                              height: "9px",
                              borderRadius: "50%",
                              background: "#60412f",
                            }}
                          />

                        </div>

                        {/* GARIS BAWAH PINTU */}

                        <div
                          style={{
                            width: "74px",
                            height: "4px",
                            background: warna,
                            marginTop: "-8px",
                          }}
                        />

                        <strong
                          style={{
                            fontSize: "15px",
                            fontWeight: 800,
                            textAlign: "center",
                          }}
                        >
                          Kamar {room.nomor}
                        </strong>

                        <span
                          style={{
                            fontSize: "11px",
                            color:
                              room.status === "terisi"
                                ? "#138a48"
                                : room.status === "dipesan"
                                ? "#a76b13"
                                : "#d8272c",
                            fontWeight: 700,
                          }}
                        >
                          {room.status === "terisi"
                            ? "Terisi"
                            : room.status === "dipesan"
                            ? "Dipesan"
                            : "Kosong"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={footerStyle}>
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => {
                  setProfilOpen(false);
                  setSelectedRoom(null);
                }}
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 2: DETAIL PENGHUNI
          MUNCUL SETELAH PINTU DIKLIK
      ===================================== */}

      {selectedRoom !== null && kamarDipilih && (
        <div
          style={{
            ...overlayStyle,
            zIndex: 1100,
            background: "rgba(8, 25, 43, .58)",
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedRoom(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-penghuni-title"
            style={{
              width: "100%",
              maxWidth: "460px",
              background: "#fff",
              borderRadius: "23px",
              padding: "27px",
              boxShadow: "0 25px 70px rgba(0,0,0,.25)",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              style={{
                ...closeStyle,
                position: "absolute",
                top: "17px",
                right: "17px",
                background: "#eaeaea",
                width: "36px",
                height: "36px",
              }}
              aria-label="Tutup detail"
            >
              ×
            </button>

            <span style={eyebrowStyle}>
              INFORMASI KAMAR
            </span>

            <h2
              id="detail-penghuni-title"
              style={{
                ...titleStyle,
                marginTop: "10px",
                marginBottom: "6px",
              }}
            >
              Kamar {kamarDipilih.nomor}
            </h2>

            <div
              style={{
                display: "inline-block",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
                marginBottom: "20px",
                color:
                  kamarDipilih.status === "terisi"
                    ? "#128348"
                    : kamarDipilih.status === "dipesan"
                    ? "#a76b13"
                    : "#d8272c",
                background:
                  kamarDipilih.status === "terisi"
                    ? "#e4f8eb"
                    : kamarDipilih.status === "dipesan"
                    ? "#fff2d9"
                    : "#fff0ef",
              }}
            >
              {kamarDipilih.status === "terisi"
                ? "Kamar Terisi"
                : kamarDipilih.status === "dipesan"
                ? "Kamar Dipesan"
                : "Kamar Kosong"}
            </div>

            {penghuniTerpilih?.nama_penghuni ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                {[
                  [
                    "Nama Penghuni",
                    penghuniTerpilih.nama_penghuni,
                  ],
                  [
                    "Tipe Kamar",
                    kamarDipilih.data.tipe || "—",
                  ],
                  [
                    "Nomor Telepon",
                    penghuniTerpilih.no_telp || "—",
                  ],
                  [
                    "Email",
                    penghuniTerpilih.gmail || "—",
                  ],
                  [
                    "Tanggal Masuk",
                    penghuniTerpilih.tanggal_masuk || "—",
                  ],
                  [
                    "Tanggal Keluar",
                    penghuniTerpilih.tanggal_keluar ||
                      "Belum ditentukan",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      paddingBottom: "12px",
                      borderBottom: "1px solid #e8e8e8",
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        color: "#8490a0",
                        fontSize: "12px",
                        marginBottom: "5px",
                      }}
                    >
                      {label}
                    </span>

                    <strong
                      style={{
                        color: "#082b50",
                        fontSize: "14px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {value}
                    </strong>
                  </div>
                ))}

                {penghuniTerpilih.no_telp && (
                  <a
                    href={`https://wa.me/${String(
                      penghuniTerpilih.no_telp
                    ).replace(/\D/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "block",
                      textAlign: "center",
                      textDecoration: "none",
                      padding: "13px",
                      borderRadius: "12px",
                      background: "#e6f7ed",
                      color: "#138348",
                      fontWeight: 700,
                    }}
                  >
                    Hubungi Penghuni
                  </a>
                )}
              </div>
            ) : kamarDipilih.status === "dipesan" ? (
              <p style={{ color: "#64748b", lineHeight: 1.7 }}>
                Kamar ini sudah dipesan, tetapi tanggal
                mulai sewa belum tiba atau belum ada
                data penghuni yang dapat ditampilkan.
              </p>
            ) : (
              <div
                style={{
                  background: "#f7f8fa",
                  borderRadius: "15px",
                  padding: "22px",
                  textAlign: "center",
                }}
              >
                <p
                  style={{
                    color: "#64748b",
                    margin: 0,
                    lineHeight: 1.7,
                  }}
                >
                  Kamar ini belum memiliki penghuni.
                  Informasi penghuni akan muncul setelah
                  ada penyewaan yang aktif.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              style={{
                ...primaryButtonStyle,
                width: "100%",
                marginTop: "23px",
              }}
            >
              Kembali ke Daftar Kamar
            </button>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 3: DAFTAR TAGIHAN
      ===================================== */}

      {tagihanOpen && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setTagihanOpen(false);
              setSelectedBill(null);
            }
          }}
        >
          <section
            style={{
              ...panelStyle,
              maxWidth: "680px",
              maxHeight: "80vh",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tagihan-title"
          >
            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  KEUANGAN KOST
                </span>

                <h2
                  id="tagihan-title"
                  style={titleStyle}
                >
                  Daftar Tagihan
                </h2>

                <p style={smallTextStyle}>
                  Pantau tagihan yang belum dibayar dan
                  pembayaran yang memerlukan verifikasi.
                </p>
              </div>

              <button
                type="button"
                style={closeStyle}
                onClick={() => {
                  setTagihanOpen(false);
                  setSelectedBill(null);
                }}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div style={bodyStyle}>
              {/* RINGKASAN TAGIHAN */}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "14px",
                  marginBottom: "25px",
                }}
              >
                <div
                  style={{
                    background: "#fff",
                    padding: "17px",
                    borderRadius: "15px",
                  }}
                >
                  <span
                    style={{
                      color: "#d52b2b",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    BELUM BAYAR
                  </span>

                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "27px",
                      margin: "8px 0 0",
                    }}
                  >
                    {jumlahBelumBayar}
                  </h3>

                  <span style={smallTextStyle}>
                    Tagihan belum dibayar
                  </span>
                </div>

                <div
                  style={{
                    background: "#fff",
                    padding: "17px",
                    borderRadius: "15px",
                  }}
                >
                  <span
                    style={{
                      color: "#b7791f",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    MENUNGGU VERIFIKASI
                  </span>

                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "27px",
                      margin: "8px 0 0",
                    }}
                  >
                    {jumlahMenunggu}
                  </h3>

                  <span style={smallTextStyle}>
                    Pembayaran perlu diperiksa
                  </span>
                </div>
              </div>

              {/* DAFTAR BELUM BAYAR */}

              <section style={{ marginBottom: "28px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "13px",
                  }}
                >
                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "17px",
                      margin: 0,
                    }}
                  >
                    Belum Bayar
                  </h3>

                  <span
                    style={{
                      color: "#d52b2b",
                      background: "#ffe8e6",
                      borderRadius: "20px",
                      padding: "5px 11px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {daftarBelumBayar.length} Tagihan
                  </span>
                </div>

                {daftarBelumBayar.length === 0 ? (
                  <div
                    style={{
                      padding: "19px",
                      borderRadius: "13px",
                      background: "#fff",
                      color: "#8490a0",
                      fontSize: "13px",
                      textAlign: "center",
                    }}
                  >
                    Tidak ada kamar dengan tagihan belum bayar.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {daftarBelumBayar.map((item) => (
                      <article
                        key={item.id_tagihan}
                        style={{
                          background: "#fff",
                          borderRadius: "14px",
                          padding: "16px 18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "15px",
                          border: "1px solid #f0e5dc",
                        }}
                      >
                        <div>
                          <strong
                            style={{
                              display: "block",
                              color: "#082b50",
                              fontSize: "16px",
                            }}
                          >
                            Kamar {item.nomor_kamar}
                          </strong>

                          <span
                            style={{
                              color: "#d52b2b",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            Belum Bayar
                          </span>

                          <p
                            style={{
                              margin: "5px 0 0",
                              fontSize: "12px",
                              color: "#788697",
                            }}
                          >
                            {item.nama_penghuni || "Nama belum tersedia"}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <strong
                            style={{
                              color: "#d52b2b",
                              fontSize: "13px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatRupiah(item.nominal)}
                          </strong>

                          <button
                            type="button"
                            onClick={() => setSelectedBill(item)}
                            aria-label={`Detail tagihan kamar ${item.nomor_kamar}`}
                            style={{
                              border: "none",
                              background: "#f5eadf",
                              color: "#082b50",
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              fontSize: "24px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* DAFTAR MENUNGGU VERIFIKASI */}

              <section>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "13px",
                  }}
                >
                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "17px",
                      margin: 0,
                    }}
                  >
                    Menunggu Verifikasi
                  </h3>

                  <span
                    style={{
                      color: "#a76b13",
                      background: "#fff1d9",
                      borderRadius: "20px",
                      padding: "5px 11px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {daftarMenungguVerifikasi.length} Tagihan
                  </span>
                </div>

                {daftarMenungguVerifikasi.length === 0 ? (
                  <div
                    style={{
                      padding: "19px",
                      borderRadius: "13px",
                      background: "#fff",
                      color: "#8490a0",
                      fontSize: "13px",
                      textAlign: "center",
                    }}
                  >
                    Tidak ada pembayaran yang menunggu verifikasi.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {daftarMenungguVerifikasi.map((item) => (
                      <article
                        key={item.id_tagihan}
                        style={{
                          background: "#fff",
                          borderRadius: "14px",
                          padding: "16px 18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "15px",
                          border: "1px solid #f0e5dc",
                        }}
                      >
                        <div>
                          <strong
                            style={{
                              display: "block",
                              color: "#082b50",
                              fontSize: "16px",
                            }}
                          >
                            Kamar {item.nomor_kamar}
                          </strong>

                          <span
                            style={{
                              color: "#a76b13",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            Menunggu Verifikasi
                          </span>

                          <p
                            style={{
                              margin: "5px 0 0",
                              fontSize: "12px",
                              color: "#788697",
                            }}
                          >
                            {item.nama_penghuni || "Nama belum tersedia"}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <strong
                            style={{
                              color: "#a76b13",
                              fontSize: "13px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatRupiah(item.nominal)}
                          </strong>

                          <button
                            type="button"
                            onClick={() => setSelectedBill(item)}
                            aria-label={`Detail pembayaran kamar ${item.nomor_kamar}`}
                            style={{
                              border: "none",
                              background: "#f5eadf",
                              color: "#082b50",
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              fontSize: "24px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div style={footerStyle}>
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => setTagihanOpen(false)}
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 4: DETAIL DAN VERIFIKASI PEMBAYARAN
      ===================================== */}

      {selectedBill !== null && (
        <div
          className={styles.paymentDetailOverlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !paymentActionLoading) {
              setSelectedBill(null);
              setPaymentActionMessage("");
            }
          }}
        >
          <section
          className={styles.paymentDetailPanel}
          style={{
            width: "100%",
            maxWidth: "760px",
            maxHeight: "82dvh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-tagihan-title"
          >
  
            <header className={styles.paymentDetailHeader}>
              <div>
                <span className={styles.paymentEyebrow}>RINCIAN PEMBAYARAN</span>
                <h2 id="detail-tagihan-title">Kamar {selectedBill.nomor_kamar}</h2>
                <span
                  className={`${styles.paymentStatus} ${
                    selectedBill.status_tagihan === "menunggu_verifikasi"
                      ? styles.paymentStatusWaiting
                      : selectedBill.status_verifikasi === "ditolak"
                      ? styles.paymentStatusRejected
                      : styles.paymentStatusUnpaid
                  }`}
                >
                  {selectedBill.status_tagihan === "menunggu_verifikasi"
                    ? "Menunggu Verifikasi"
                    : selectedBill.status_verifikasi === "ditolak"
                    ? "Bukti Ditolak · Belum Bayar"
                    : "Belum Bayar"}
                </span>
              </div>
              <button
                type="button"
                className={styles.paymentClose}
                onClick={() => {
                  if (!paymentActionLoading) {
                    setSelectedBill(null);
                    setPaymentActionMessage("");
                  }
                }}
                aria-label="Tutup detail pembayaran"
                disabled={paymentActionLoading}
              >
                ×
              </button>
            </header>

            <div 
             className={styles.paymentDetailBody}
             style={{
              overflowY: "auto",
              flex: 1,
              minHeight: 0,}}
            >
              <div className={styles.paymentAmountCard}>
                <span>Total Tagihan</span>
                <strong>{formatRupiah(selectedBill.nominal)}</strong>
              </div>

              <div className={styles.paymentInfoGrid}>
                <div>
                  <span>Nama Penghuni</span>
                  <strong>{selectedBill.nama_penghuni || "—"}</strong>
                </div>
                <div>
                  <span>Nomor Kamar</span>
                  <strong>{selectedBill.nomor_kamar || "—"}</strong>
                </div>
                <div>
                  <span>Nomor Telepon</span>
                  <strong>{selectedBill.no_telp || "—"}</strong>
                </div>
                <div>
                  <span>Email</span>
                  <strong>{selectedBill.gmail || "—"}</strong>
                </div>
                <div>
                  <span>Periode Sewa</span>
                  <strong>
                    {formatTanggal(selectedBill.periode_mulai)} – {formatTanggal(selectedBill.periode_selesai)}
                  </strong>
                </div>
                <div>
                  <span>Jatuh Tempo</span>
                  <strong>{formatTanggal(selectedBill.tanggal_jatuh_tempo)}</strong>
                </div>
                <div>
                  <span>Nominal Ditransfer</span>
                  <strong>
                    {selectedBill.nominal_dibayar !== null && selectedBill.nominal_dibayar !== undefined
                      ? formatRupiah(selectedBill.nominal_dibayar)
                      : "Belum ada pembayaran"}
                  </strong>
                </div>
                <div>
                  <span>Tanggal Transfer / Unggah</span>
                  <strong>{formatTanggal(selectedBill.tanggal_transfer)}</strong>
                </div>
              </div>

              <section className={styles.paymentProofSection}>
                <div className={styles.paymentProofHeading}>
                  <div>
                    <h3>Bukti Pembayaran</h3>
                    <p>Periksa nominal dan tujuan transfer sebelum menerima pembayaran.</p>
                  </div>
                  {selectedBill.bukti_pembayaran && (
                    <a
                      href={selectedBill.bukti_pembayaran}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.paymentOpenProof}
                    >
                      Buka file ↗
                    </a>
                  )}
                </div>

                {selectedBill.bukti_pembayaran ? (
                  String(selectedBill.bukti_pembayaran).toLowerCase().split("?")[0].endsWith(".pdf") ? (
                    <iframe
                      src={selectedBill.bukti_pembayaran}
                      title="Bukti pembayaran penghuni"
                      className={styles.paymentProofPdf}
                    />
                  ) : (
                    <a
                      href={selectedBill.bukti_pembayaran}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.paymentProofImageLink}
                    >
                      <img
                        src={selectedBill.bukti_pembayaran}
                        alt={`Bukti pembayaran kamar ${selectedBill.nomor_kamar}`}
                        className={styles.paymentProofImage}
                      />
                    </a>
                  )
                ) : (
                  <div className={styles.paymentNoProof}>
                    Penghuni belum mengunggah bukti pembayaran.
                  </div>
                )}
              </section>

              {selectedBill.status_verifikasi === "ditolak" && (
                <p className={styles.paymentRejectedNote}>
                  Bukti pembayaran sebelumnya ditolak. Penghuni dapat mengunggah bukti pembayaran kembali.
                </p>
              )}

              {paymentActionMessage && (
                <p className={styles.paymentActionError} role="alert">
                  {paymentActionMessage}
                </p>
              )}
            </div>

            <footer className={styles.paymentDetailFooter}>
              {selectedBill.no_telp && (
                <a
                  href={`https://wa.me/${String(selectedBill.no_telp)
                    .replace(/\D/g, "")
                    .replace(/^0/, "62")}`}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.paymentWhatsapp}
                >
                  Hubungi Penghuni
                </a>
              )}

              {selectedBill.status_tagihan === "menunggu_verifikasi" &&
                selectedBill.id_pembayaran &&
                selectedBill.status_verifikasi === "menunggu" && (
                  <>
                    <button
                      type="button"
                      className={styles.paymentRejectButton}
                      onClick={() => aksiVerifikasiPembayaran("tolak")}
                      disabled={paymentActionLoading}
                    >
                      {paymentActionLoading ? "Memproses..." : "Tolak"}
                    </button>
                    <button
                      type="button"
                      className={styles.paymentApproveButton}
                      onClick={() => aksiVerifikasiPembayaran("terima")}
                      disabled={paymentActionLoading}
                    >
                      {paymentActionLoading ? "Memproses..." : "Verifikasi Pembayaran"}
                    </button>
                  </>
                )}

              <button
                type="button"
                className={styles.paymentBackButton}
                onClick={() => {
                  if (!paymentActionLoading) {
                    setSelectedBill(null);
                    setPaymentActionMessage("");
                  }
                }}
                disabled={paymentActionLoading}
              >
                Tutup
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 5: EDIT TIPE KAMAR
      ===================================== */}

      {editId !== null && draft && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              batalEdit();
            }
          }}
        >
          <form
            onSubmit={simpanPratinjau}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-title"
            style={{
              ...panelStyle,
              maxWidth: "760px",
              background: "#fff",
            }}
          >
            {/* HEADER TETAP */}

            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  EDIT INFORMASI
                </span>

                <h2
                  id="edit-title"
                  style={titleStyle}
                >
                  Edit Tipe Kamar
                </h2>

                <p style={smallTextStyle}>
                  Perbarui informasi tipe kamar Kost Aulia.
                </p>
              </div>

              <button
                type="button"
                onClick={batalEdit}
                style={closeStyle}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            {/* FORM YANG BISA DI-SCROLL */}

            <div style={bodyStyle}>
              <label style={fieldStyle}>
                Nama Tipe Kamar

                <input
                  type="text"
                  value={draft.nama}
                  onChange={(e) =>
                    ubahDraft("nama", e.target.value)
                  }
                  maxLength={100}
                  required
                  style={inputStyle}
                />
              </label>

              <label style={fieldStyle}>
                Harga Sewa Bulanan (Rp)

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={draft.harga}
                  onChange={(e) =>
                    ubahDraft("harga", e.target.value)
                  }
                  required
                  style={inputStyle}
                />
              </label>

              <label style={fieldStyle}>
                Deskripsi Kamar

                <textarea
                  rows={4}
                  value={draft.deskripsi}
                  onChange={(e) =>
                    ubahDraft("deskripsi", e.target.value)
                  }
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                    minHeight: "110px",
                    lineHeight: 1.6,
                  }}
                />
              </label>

              {/* FOTO */}

              <div
                style={{
                  marginBottom: "25px",
                }}
              >
                <label style={fieldStyle}>
                  Foto Tipe Kamar

                  {draft.foto?.startsWith("data:") ? (
                    <img
                      src={draft.foto}
                      alt="Pratinjau foto kamar"
                      style={{
                        width: "100%",
                        height: "190px",
                        objectFit: "cover",
                        borderRadius: "13px",
                      }}
                    />
                  ) : (
                    <Image
                      src={draft.foto}
                      alt="Foto kamar"
                      width={600}
                      height={300}
                      style={{
                        width: "100%",
                        height: "190px",
                        objectFit: "cover",
                        borderRadius: "13px",
                      }}
                    />
                  )}
                </label>

                <label
                  style={{
                    display: "inline-flex",
                    padding: "11px 17px",
                    borderRadius: "10px",
                    background: "#f5eadf",
                    color: "#082b50",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Ganti Foto

                  <input
                    type="file"
                    accept="image/*"
                    onChange={pilihFotoKamar}
                    style={{ display: "none" }}
                  />
                </label>

                <p
                  style={{
                    ...smallTextStyle,
                    marginTop: "9px",
                  }}
                >
                  Format gambar maksimal 5 MB.
                </p>
              </div>

              {/* FASILITAS */}

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "15px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        color: "#082b50",
                        fontSize: "17px",
                        margin: 0,
                      }}
                    >
                      Fasilitas Kamar
                    </h3>

                    <p
                      style={{
                        ...smallTextStyle,
                        margin: "5px 0 0",
                      }}
                    >
                      Tambahkan atau hapus fasilitas kamar.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={tambahFasilitas}
                    style={{
                      border: "none",
                      borderRadius: "10px",
                      padding: "10px 13px",
                      background: "#e8f5eb",
                      color: "#247442",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    + Tambah
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {draft.fasilitas.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "9px",
                      }}
                    >
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          ubahFasilitas(
                            index,
                            e.target.value
                          )
                        }
                        placeholder="Nama fasilitas"
                        style={inputStyle}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          hapusFasilitas(index)
                        }
                        aria-label={`Hapus fasilitas ${index + 1}`}
                        style={{
                          flexShrink: 0,
                          border: "none",
                          borderRadius: "10px",
                          padding: "12px 14px",
                          background: "#fff0ee",
                          color: "#cf3535",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* INFORMASI PRATINJAU */}

              <div
                style={{
                  background: "#fff3df",
                  color: "#987044",
                  borderRadius: "12px",
                  padding: "14px 16px",
                  marginTop: "25px",
                  fontSize: "12px",
                  lineHeight: 1.7,
                }}
              >
                <strong>Catatan:</strong> Perubahan yang
                diterapkan hanya berupa pratinjau lokal.
                Data MySQL dan beranda publik belum diperbarui.
              </div>

              {pesan && (
                <p
                  role="alert"
                  style={{
                    color: "#d52b2b",
                    fontSize: "13px",
                    marginTop: "15px",
                  }}
                >
                  {pesan}
                </p>
              )}
            </div>

            {/* FOOTER TETAP */}

            <div style={footerStyle}>
              <button
                type="button"
                onClick={batalEdit}
                style={secondaryButtonStyle}
              >
                Batal
              </button>

              <button
                type="submit"
                style={primaryButtonStyle}
              >
                Terapkan Pratinjau
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Poppins, Caveat } from "next/font/google";
import styles from "./page.module.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
});

const WA_PEMILIK = "https://wa.me/6281259215140";
const NO_REKENING = "150265791250";

function formatRupiah(angka) {
  if (angka === null || angka === undefined) return "Rp 0";
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

function formatTanggalSlash(tanggalStr) {
  if (!tanggalStr) return "-";
  const date = new Date(tanggalStr);
  if (Number.isNaN(date.getTime())) return "-";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd} / ${mm} / ${yy}`;
}

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(1046.5, now);
    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.46);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1318.5, now + 0.16);
    gain2.gain.setValueAtTime(0.001, now + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.24, now + 0.2);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.16);
    osc2.stop(now + 0.76);
  } catch (e) {
    console.warn("Audio notifikasi tidak dapat diputar:", e);
  }
}

export default function DashboardPenghuniPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const notifWrapperRef = useRef(null);
  const sudahBunyiRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedRek, setCopiedRek] = useState(false);

  // State Notifikasi & Izin Suara
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifList, setNotifList] = useState([]);
  const [unreadIds, setUnreadIds] = useState([]);
  const [permissionBannerOpen, setPermissionBannerOpen] = useState(false);
  const [soundAllowed, setSoundAllowed] = useState(false);

  // State Upload
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState({ type: "", text: "" });

  // State Pop-Up Ulasan Wajib (Siklus 3 Bulan Sekali)
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewPeriode, setReviewPeriode] = useState(null);
  const [ratings, setRatings] = useState({
    kebersihan: 0,
    kelengkapan_fasilitas: 0,
    pembayaran_fleksibel: 0,
    keamanan: 0,
  });
  const [hoverRatings, setHoverRatings] = useState({
    kebersihan: 0,
    kelengkapan_fasilitas: 0,
    pembayaran_fleksibel: 0,
    keamanan: 0,
  });
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const savedPref = localStorage.getItem("kost_aulia_notif_permission");
    if (savedPref === "granted") {
      setSoundAllowed(true);
      setPermissionBannerOpen(false);
    } else if (savedPref === "denied") {
      setSoundAllowed(false);
      setPermissionBannerOpen(false);
    } else {
      setPermissionBannerOpen(true);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notifWrapperRef.current &&
        !notifWrapperRef.current.contains(event.target)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Kunci scroll & tahan tombol Escape saat pop-up ulasan wajib terbuka
  useEffect(() => {
    if (!reviewModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const blockEscape = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener("keydown", blockEscape, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", blockEscape, true);
    };
  }, [reviewModalOpen]);

  const triggerNotifAlert = useCallback((items, allowSound) => {
    if (!items || items.length === 0) return;

    const readStorage = JSON.parse(
      localStorage.getItem("kost_aulia_read_notifs") || "[]"
    );
    const belumDibaca = items.filter((n) => !readStorage.includes(n.id));
    setUnreadIds(belumDibaca.map((n) => n.id));

    if (belumDibaca.length > 0 && !sudahBunyiRef.current) {
      sudahBunyiRef.current = true;

      if (allowSound) {
        playNotificationChime();
      }

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const item = belumDibaca[0];
        new Notification(item.judul, {
          body: item.pesan,
          icon: "/image/logo-kost-aulia.png",
        });
      }
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/penghuni/dashboard", {
        credentials: "include",
      });

      if (res.status === 401 || res.status === 403) {
        router.replace("/login");
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Gagal memuat data.");
        return;
      }

      setData(json.data);
      const items = json.data.notifikasi || [];
      setNotifList(items);

      if (json.data.wajibUlasan && json.data.periodeUlasan) {
        setReviewPeriode(json.data.periodeUlasan);
        setReviewModalOpen(true);
      } else {
        setReviewModalOpen(false);
        setReviewPeriode(null);
      }

      const savedPref = localStorage.getItem("kost_aulia_notif_permission");
      triggerNotifAlert(items, savedPref === "granted");
    } catch (err) {
      console.error(err);
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }, [router, triggerNotifAlert]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleIzinkanNotifikasi = async () => {
    try {
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "default") {
          await Notification.requestPermission();
        }
      }

      playNotificationChime();
      localStorage.setItem("kost_aulia_notif_permission", "granted");
      setSoundAllowed(true);
      setPermissionBannerOpen(false);

      if (
        unreadIds.length > 0 &&
        notifList.length > 0 &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const item = notifList[0];
        new Notification(item.judul, {
          body: item.pesan,
          icon: "/image/logo-kost-aulia.png",
        });
      }
    } catch (err) {
      console.error("Gagal meminta izin notifikasi:", err);
      setPermissionBannerOpen(false);
    }
  };

  const handleTolakNotifikasi = () => {
    localStorage.setItem("kost_aulia_notif_permission", "denied");
    setSoundAllowed(false);
    setPermissionBannerOpen(false);
  };

  const handleToggleNotif = () => {
    const nextState = !notifOpen;
    setNotifOpen(nextState);

    if (nextState) {
      if (soundAllowed && unreadIds.length > 0) {
        playNotificationChime();
      }
      if (notifList.length > 0) {
        const allIds = notifList.map((n) => n.id);
        localStorage.setItem("kost_aulia_read_notifs", JSON.stringify(allIds));
        setUnreadIds([]);
      }
    }
  };

  const handleCopyRekening = async () => {
    try {
      await navigator.clipboard.writeText(NO_REKENING);
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      setCopiedRek(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    setUploadFeedback({ type: "", text: "" });

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    if (!validTypes.includes(file.type)) {
      setUploadFeedback({
        type: "error",
        text: "Format file harus JPG, PNG, WEBP, atau PDF.",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadFeedback({
        type: "error",
        text: "Ukuran file maksimal 5 MB.",
      });
      return;
    }

    setSelectedFile(file);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile || !data?.tagihan?.id_tagihan) return;

    try {
      setUploading(true);
      setUploadFeedback({ type: "", text: "" });

      const formData = new FormData();
      formData.append("bukti", selectedFile);
      formData.append("id_tagihan", String(data.tagihan.id_tagihan));

      const res = await fetch("/api/penghuni/pembayaran", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setUploadFeedback({
          type: "error",
          text: json.message || "Gagal mengunggah bukti pembayaran.",
        });
        return;
      }

      setUploadFeedback({
        type: "success",
        text: json.message,
      });
      setSelectedFile(null);
      setPreviewUrl(null);
      await fetchDashboard();
    } catch (err) {
      console.error(err);
      setUploadFeedback({
        type: "error",
        text: "Terjadi kesalahan saat mengunggah bukti.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");

    if (
      !ratings.kebersihan ||
      !ratings.kelengkapan_fasilitas ||
      !ratings.pembayaran_fleksibel ||
      !ratings.keamanan
    ) {
      setReviewError(
        "Silakan pilih rating bintang untuk semua kategori terlebih dahulu."
      );
      return;
    }

    if (!reviewText.trim()) {
      setReviewError("Silakan tuliskan pengalamanmu tinggal di Kost Aulia.");
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await fetch("/api/penghuni/ulasan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...ratings,
          komentar: reviewText.trim(),
          periode_ke: reviewPeriode,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setReviewError(json.message || "Gagal mengirim ulasan.");
        return;
      }

      setRatings({
        kebersihan: 0,
        kelengkapan_fasilitas: 0,
        pembayaran_fleksibel: 0,
        keamanan: 0,
      });
      setReviewText("");
      setReviewModalOpen(false);
      setReviewPeriode(null);
      await fetchDashboard();
    } catch (err) {
      console.error(err);
      setReviewError("Terjadi kesalahan jaringan saat mengirim ulasan.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className={`${styles.loadingWrapper} ${poppins.className}`}>
        <div className={styles.spinner} />
        <p>Memuat dashboard penghuni...</p>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className={`${styles.loadingWrapper} ${poppins.className}`}>
        <p>{errorMsg || "Data tidak tersedia."}</p>
        <button
          type="button"
          className={styles.btnPrimary}
          onClick={() => router.replace("/login")}
        >
          Kembali ke Login
        </button>
      </div>
    );
  }

  const { profil, hunian, tagihan } = data;

  const isLunas = tagihan?.status_tagihan === "lunas";
  const isMenunggu = tagihan?.status_tagihan === "menunggu_verifikasi";
  const isDitolak = tagihan?.status_tagihan === "ditolak";

  let statusVerifikasiText = "Belum Diverifikasi";
  let statusVerifikasiClass = styles.verifPending;

  if (isLunas) {
    statusVerifikasiText = "Berhasil Diverifikasi";
    statusVerifikasiClass = styles.verifSuccess;
  } else if (isMenunggu) {
    statusVerifikasiText = "Menunggu Verifikasi";
    statusVerifikasiClass = styles.verifWaiting;
  } else if (isDitolak) {
    statusVerifikasiText = "Gagal Diverifikasi";
    statusVerifikasiClass = styles.verifFailed;
  }

  const bisaUpload =
    tagihan &&
    (tagihan.status_tagihan === "belum_bayar" ||
      tagihan.status_tagihan === "ditolak");

  const nominalDitampilkan = tagihan
    ? formatRupiah(tagihan.nominal)
    : hunian
    ? formatRupiah(hunian.harga)
    : "Rp 0";

  return (
    <div className={`${styles.page} ${poppins.className}`}>
      {/* BANNER IZIN NOTIFIKASI & SUARA DI AWAL */}
      {permissionBannerOpen && (
        <div className={styles.permissionBanner} role="dialog" aria-live="polite">
          <div className={styles.permissionContent}>
            <div className={styles.permissionIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
                  stroke="#002446"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13.73 21a2 2 0 0 1-3.46 0"
                  stroke="#002446"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className={styles.permissionText}>
              <strong>Aktifkan Pengingat Jatuh Tempo</strong>
              <p>
                Izinkan notifikasi dan suara pengingat H-1 sebelum tanggal jatuh
                tempo sewa kamar Anda?
              </p>
            </div>
          </div>
          <div className={styles.permissionActions}>
            <button
              type="button"
              className={styles.btnAllow}
              onClick={handleIzinkanNotifikasi}
            >
              Izinkan
            </button>
            <button
              type="button"
              className={styles.btnDeny}
              onClick={handleTolakNotifikasi}
            >
              Nanti Saja
            </button>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.logoLink} aria-label="Kost Aulia">
            <Image
              src="/image/logo-kost-aulia.png"
              alt="Logo Kost Aulia"
              width={74}
              height={46}
              className={styles.logoImage}
              priority
            />
          </Link>

          <nav className={styles.headerNav}>
            <a href="#profil-penghuni" className={styles.navLink}>
              Profil
            </a>
            <Link href="/#ulasan" className={styles.navLink}>
              Ulasan
            </Link>
          </nav>

          <div className={styles.headerRight}>
            <Link href="/" className={styles.berandaBtn}>
              Kembali ke Beranda Publik
            </Link>

            {/* IKON BEL + DROPDOWN NOTIFIKASI */}
            <div className={styles.notifWrapper} ref={notifWrapperRef}>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Notifikasi"
                aria-expanded={notifOpen}
                onClick={handleToggleNotif}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
                    stroke="#002446"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M13.73 21a2 2 0 0 1-3.46 0"
                    stroke="#002446"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {unreadIds.length > 0 && <span className={styles.notifDot} />}
              </button>

              {notifOpen && (
                <div
                  className={styles.notifDropdown}
                  role="region"
                  aria-label="Panel Notifikasi"
                >
                  <h2 className={styles.notifHeading}>Notifikasi</h2>

                  {notifList.length > 0 ? (
                    <div className={styles.notifList}>
                      {notifList.map((item) => (
                        <div key={item.id} className={styles.notifCard}>
                          <div className={styles.notifCardHeader}>
                            <span className={styles.notifBrandAvatar}>
                              <Image
                                src="/image/logo-kost-aulia.png"
                                alt="Kost Aulia"
                                width={18}
                                height={12}
                                className={styles.notifBrandLogo}
                              />
                            </span>
                            <span className={styles.notifBrandName}>
                              {item.pengirim}
                            </span>
                          </div>
                          <h3 className={styles.notifCardTitle}>{item.judul}</h3>
                          <p className={styles.notifCardBody}>{item.pesan}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.notifEmptyCard}>
                      <p>Belum ada pengingat tagihan saat ini.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className={styles.profileBtn}
              onClick={handleLogout}
              title="Keluar dari akun"
              aria-label="Profil dan Logout"
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="18" cy="18" r="18" fill="#002446" />
                <circle cx="18" cy="13.5" r="5.5" fill="#FFFFFF" />
                <path
                  d="M7.5 30.5C9.5 25.5 13.3 23 18 23C22.7 23 26.5 25.5 28.5 30.5"
                  fill="#FFFFFF"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* SPLIT LAYOUT UTAMA */}
      <main className={styles.splitWrapper}>
        {/* SISI KIRI: FOTO KOST & SELAMAT DATANG */}
        <section className={styles.leftHero}>
          <div className={styles.leftHeroOverlay} />
          <div className={styles.leftHeroContent}>
            <h1 className={caveat.className}>
              Selamat
              <br />
              Datang
            </h1>
            <p>di Kost Pilihan Terbaikmu.</p>
          </div>
        </section>

        {/* SISI KANAN: KARTU PROFIL, DETAIL HUNIAN, TAGIHAN, KONTAK */}
        <section className={styles.rightPanel}>
          <div className={styles.rightDecorCircle} aria-hidden="true">
            <span />
            <span />
          </div>

          <div className={styles.cardsStack}>
            {/* 1. KARTU NAMA PENGHUNI */}
            <article id="profil-penghuni" className={styles.card}>
              <div className={styles.profileRow}>
                <div className={styles.avatarCircle}>
                  {profil.foto_profil ? (
                    <Image
                      src={profil.foto_profil}
                      alt={profil.nama}
                      fill
                      className={styles.avatarImage}
                    />
                  ) : (
                    <svg
                      width="68"
                      height="68"
                      viewBox="0 0 68 68"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="34" cy="34" r="34" fill="#002446" />
                      <circle cx="34" cy="25" r="10.5" fill="#FFFFFF" />
                      <path
                        d="M14 58C18 48.5 25 43.5 34 43.5C43 43.5 50 48.5 54 58"
                        fill="#FFFFFF"
                      />
                    </svg>
                  )}
                </div>

                <div className={styles.profileDetails}>
                  <h2>{profil.nama}</h2>
                  <p>{profil.gmail}</p>
                  <p>{profil.no_telp || "-"}</p>
                </div>
              </div>
            </article>

            {/* 2. KARTU DETAIL HUNIAN */}
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Detail Hunian</h2>
              <p className={styles.cardAddress}>
                Jl. Mawar No.14 Bp.Wetan, Gresik
              </p>

              <div className={styles.hunianGrid}>
                <div className={styles.miniBox}>
                  <span className={styles.miniBoxLabel}>Nomor Kamar</span>
                  <strong className={styles.miniBoxValue}>
                    {hunian ? hunian.nomor_kamar : "-"}
                  </strong>
                </div>

                <div className={styles.miniBox}>
                  <span className={styles.miniBoxLabel}>Tanggal Masuk</span>
                  <strong className={styles.miniBoxValue}>
                    {hunian ? formatTanggalSlash(hunian.tanggal_masuk) : "-"}
                  </strong>
                </div>

                <div className={`${styles.miniBox} ${styles.miniBoxFull}`}>
                  <span className={styles.miniBoxLabel}>Tarif Sewa</span>
                  <div className={styles.tarifRow}>
                    <strong className={styles.miniBoxValue}>
                      {hunian ? formatRupiah(hunian.harga) : "-"}
                    </strong>
                    <span className={styles.tarifUnit}>/bulan</span>
                  </div>
                </div>
              </div>
            </article>

            {/* 3. KARTU TAGIHAN & STATUS */}
            <article className={styles.card}>
              <h2 className={styles.cardTitle}>Tagihan</h2>

              {/* BOX STATUS TAGIHAN (MERAH MUDA / HIJAU LUNAS) */}
              <div
                className={`${styles.tagihanStatusBox} ${
                  isLunas ? styles.tagihanBoxLunas : styles.tagihanBoxUnpaid
                }`}
              >
                <span className={styles.tagihanBoxLabel}>
                  Total Tagihan yang belum Dibayar
                </span>
                <strong
                  className={
                    isLunas
                      ? styles.tagihanAmountLunas
                      : styles.tagihanAmountUnpaid
                  }
                >
                  {isLunas ? "Tagihan Lunas" : nominalDitampilkan}
                </strong>
              </div>

              {/* BOX INFORMASI REKENING TRANSFER */}
              <div className={styles.transferBox}>
                <p className={styles.transferHeading}>
                  Lakukan Pembayaran Melalui Transfer
                </p>
                <div className={styles.transferRow}>
                  <span className={styles.transferLabel}>Nama Bank</span>
                  <span className={styles.transferColon}>:</span>
                  <span className={styles.transferVal}>Bank Mandiri</span>
                </div>
                <div className={styles.transferRow}>
                  <span className={styles.transferLabel}>Atas Nama</span>
                  <span className={styles.transferColon}>:</span>
                  <span className={styles.transferVal}>Bapak Tsabita</span>
                </div>
                <div className={styles.transferRow}>
                  <span className={styles.transferLabel}>No. Rekening</span>
                  <span className={styles.transferColon}>:</span>
                  <span className={styles.transferVal}>
                    {NO_REKENING}
                    <button
                      type="button"
                      className={styles.copyBtn}
                      onClick={handleCopyRekening}
                      title="Salin nomor rekening"
                      aria-label="Salin nomor rekening"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                    {copiedRek && (
                      <span className={styles.copiedBadge}>Tersalin</span>
                    )}
                  </span>
                </div>
              </div>

              {/* AREA UPLOAD BUKTI TRANSFER */}
              <div className={styles.uploadBlock}>
                <p className={styles.uploadTitle}>Sudah Melakukan Pembayaran?</p>
                <p className={styles.uploadSub}>
                  Upload bukti transfer pada kolom dibawah ini
                </p>

                {bisaUpload ? (
                  <>
                    <div
                      className={`${styles.dropzone} ${
                        dragActive ? styles.dropzoneActive : ""
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={handleDrop}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          fileInputRef.current?.click();
                        }
                      }}
                    >
                      <div className={styles.dropzoneInner}>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          className={styles.hiddenInput}
                          onChange={(e) =>
                            handleFileSelect(e.target.files?.[0])
                          }
                        />

                        <svg
                          width="34"
                          height="34"
                          viewBox="0 0 48 48"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M11 10H37L42 28V38C42 39.1046 41.1046 40 40 40H8C6.89543 40 6 39.1046 6 38V28L11 10Z"
                            stroke="#1677FF"
                            strokeWidth="3"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M6 28H17L19.5 32H28.5L31 28H42"
                            stroke="#1677FF"
                            strokeWidth="3"
                            strokeLinejoin="round"
                          />
                        </svg>

                        <p className={styles.dropzoneTitle}>
                          {selectedFile
                            ? selectedFile.name
                            : "Click or drag file to this area to upload"}
                        </p>
                        <p className={styles.dropzoneSubtitle}>
                          {selectedFile
                            ? `${(selectedFile.size / 1024).toFixed(1)} KB — Klik untuk mengganti file`
                            : "Support for a single or bulk upload."}
                        </p>
                      </div>
                    </div>

                    {previewUrl && (
                      <div className={styles.previewBox}>
                        <img
                          src={previewUrl}
                          alt="Pratinjau bukti transfer"
                          className={styles.previewImg}
                        />
                      </div>
                    )}

                    {selectedFile && (
                      <div className={styles.uploadActionRow}>
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          disabled={uploading}
                          onClick={handleUploadSubmit}
                        >
                          {uploading
                            ? "Mengunggah..."
                            : "Kirim Bukti Pembayaran"}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className={styles.dropzoneDisabled}>
                    <div className={styles.dropzoneInner}>
                      <svg
                        width="34"
                        height="34"
                        viewBox="0 0 48 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M11 10H37L42 28V38C42 39.1046 41.1046 40 40 40H8C6.89543 40 6 39.1046 6 38V28L11 10Z"
                          stroke="#1677FF"
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M6 28H17L19.5 32H28.5L31 28H42"
                          stroke="#1677FF"
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <p className={styles.dropzoneTitle}>
                        {isLunas
                          ? "Pembayaran bulan ini sudah lunas"
                          : isMenunggu
                          ? "Bukti transfer telah dikirim"
                          : "Belum ada tagihan aktif"}
                      </p>
                      {tagihan?.bukti_pembayaran && (
                        <a
                          href={tagihan.bukti_pembayaran}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.viewProofLink}
                        >
                          Lihat Bukti Pembayaran
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {uploadFeedback.text && (
                  <p
                    className={
                      uploadFeedback.type === "error"
                        ? styles.feedbackError
                        : styles.feedbackSuccess
                    }
                  >
                    {uploadFeedback.text}
                  </p>
                )}
              </div>

              {/* STATUS VERIFIKASI OLEH PEMILIK */}
              <div className={styles.verifSection}>
                <span className={styles.verifLabel}>
                  Status Verifikasi Oleh Pemilik :
                </span>
                <p
                  className={`${styles.verifValue} ${statusVerifikasiClass}`}
                >
                  {statusVerifikasiText}
                </p>
              </div>
            </article>

            {/* 4. KARTU KONTAK PEMILIK */}
            <article className={`${styles.card} ${styles.contactCard}`}>
              <h2 className={styles.contactTitle}>Kontak Pemilik</h2>
              <a
                href={WA_PEMILIK}
                target="_blank"
                rel="noreferrer"
                className={styles.waButton}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.3-4.4a8.7 8.7 0 1 1 16.2-4.4Z"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.5 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.3-.1.5.5.9 1.2 1.6 2.1 2.1.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.5-1-.1-2.2-.7-3.5-1.8-1.1-1-2-2.3-2.2-3.3-.2-.9.1-1.7.6-2.3Z"
                    fill="currentColor"
                  />
                </svg>
                WhatsApp
              </a>
            </article>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <div className={styles.footerLogoCircle}>
              <Link href="/" aria-label="Beranda Kost Aulia">
                <Image
                  src="/image/logo-kost-aulia.png"
                  alt="Logo Kost Aulia"
                  width={68}
                  height={46}
                  className={styles.footerLogoImg}
                />
              </Link>
            </div>
            <p>
              Kost khusus putri yang terletak di pusat kota Gresik dengan
              fasilitas lengkap, untuk hidup yang lebih tenang.
            </p>
          </div>

          <div className={styles.footerCol}>
            <h3>LINK</h3>
            <a href="#profil-penghuni">Profil</a>
            <Link href="/#ulasan">Ulasan</Link>
          </div>

          <div className={styles.footerCol}>
            <h3>KONTAK</h3>
            <a href={WA_PEMILIK} target="_blank" rel="noreferrer">
              0812 - 5921 - 5140
            </a>
            <div className={styles.socialRow}>
              <a
                href="https://instagram.com/itsaulia.kost"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://tiktok.com/@auliakost.gresik"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>

          <div className={styles.footerCol}>
            <h3>LOKASI</h3>
            <p>
              Jl. Mawar No.14
              <br />
              Bp.Wetan, Gresik
            </p>
          </div>
        </div>
      </footer>

      {/* POP-UP ULASAN WAJIB (SIKLUS 3 BULAN SEKALI, TANPA BACKGROUND FOTO) */}
      {reviewModalOpen && (
        <div
          className={styles.reviewOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className={styles.reviewModalWrapper}>
            <div className={styles.reviewHeader}>
              <h2 id="review-modal-title" className={styles.reviewTitle}>
                Bagikan
                <span
                  className={`${styles.reviewTitleScript} ${caveat.className}`}
                >
                  Pengalamanmu
                </span>
              </h2>
              <p className={styles.reviewSubtitle}>
                Setiap tempat punya ceritanya sendiri. Lihat pengalaman dan kesan
                tinggal di Kost Aulia.
              </p>
            </div>

            <form onSubmit={handleReviewSubmit} className={styles.reviewCard}>
              <div className={styles.ratingGrid}>
                {/* Kolom Kiri */}
                <div className={styles.ratingColumn}>
                  {[
                    { key: "kebersihan", label: "Kebersihan" },
                    {
                      key: "kelengkapan_fasilitas",
                      label: "Kelengkapan Fasilitas",
                    },
                  ].map((item) => (
                    <div key={item.key} className={styles.ratingRow}>
                      <span className={styles.ratingLabel}>{item.label}</span>
                      <div className={styles.starGroup}>
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active =
                            star <=
                            (hoverRatings[item.key] || ratings[item.key]);
                          return (
                            <button
                              key={star}
                              type="button"
                              className={styles.starBtn}
                              aria-label={`${item.label} ${star} bintang`}
                              onMouseEnter={() =>
                                setHoverRatings((prev) => ({
                                  ...prev,
                                  [item.key]: star,
                                }))
                              }
                              onMouseLeave={() =>
                                setHoverRatings((prev) => ({
                                  ...prev,
                                  [item.key]: 0,
                                }))
                              }
                              onClick={() =>
                                setRatings((prev) => ({
                                  ...prev,
                                  [item.key]: star,
                                }))
                              }
                            >
                              <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill={active ? "#FFD21E" : "#E2E5E9"}
                              >
                                <path d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z" />
                              </svg>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.ratingDivider} aria-hidden="true" />

                {/* Kolom Kanan */}
                <div className={styles.ratingColumn}>
                  {[
                    {
                      key: "pembayaran_fleksibel",
                      label: "Pembayaran Fleksibel",
                    },
                    { key: "keamanan", label: "Keamanan" },
                  ].map((item) => (
                    <div key={item.key} className={styles.ratingRow}>
                      <span className={styles.ratingLabel}>{item.label}</span>
                      <div className={styles.starGroup}>
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active =
                            star <=
                            (hoverRatings[item.key] || ratings[item.key]);
                          return (
                            <button
                              key={star}
                              type="button"
                              className={styles.starBtn}
                              aria-label={`${item.label} ${star} bintang`}
                              onMouseEnter={() =>
                                setHoverRatings((prev) => ({
                                  ...prev,
                                  [item.key]: star,
                                }))
                              }
                              onMouseLeave={() =>
                                setHoverRatings((prev) => ({
                                  ...prev,
                                  [item.key]: 0,
                                }))
                              }
                              onClick={() =>
                                setRatings((prev) => ({
                                  ...prev,
                                  [item.key]: star,
                                }))
                              }
                            >
                              <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill={active ? "#FFD21E" : "#E2E5E9"}
                              >
                                <path d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z" />
                              </svg>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <textarea
                className={styles.reviewTextarea}
                placeholder="Bagikan Pengalamanmu di Kost Aulia!"
                rows={5}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                required
              />

              {reviewError && (
                <p className={styles.reviewErrorText}>{reviewError}</p>
              )}

              <div className={styles.reviewSubmitRow}>
                <button
                  type="submit"
                  className={styles.reviewSubmitBtn}
                  disabled={submittingReview}
                >
                  {submittingReview ? "Mengirim..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
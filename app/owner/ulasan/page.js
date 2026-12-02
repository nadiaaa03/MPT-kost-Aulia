"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Poppins, Caveat } from "next/font/google";
import Icon from "../../icons";
import styles from "./page.module.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const WA = "https://wa.me/6281259215140";

const KATEGORI_RATING = [
  { key: "kebersihan", label: "Kebersihan" },
  { key: "kelengkapan_fasilitas", label: "Kelengkapan Fasilitas" },
  { key: "pembayaran_fleksibel", label: "Pembayaran Fleksibel" },
  { key: "keamanan", label: "Keamanan" },
];

function StarRating({ nilai }) {
  const skor = Math.max(0, Math.min(5, Number(nilai) || 0));
  return (
    <div className={styles.stars} aria-label={`${skor} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill={i <= skor ? "#FFD21E" : "#E2E5E9"}
          aria-hidden="true"
        >
          <path d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z" />
        </svg>
      ))}
    </div>
  );
}

export default function OwnerUlasanPage() {
  const [ulasanList, setUlasanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [notif, setNotif] = useState("");

  async function muatUlasan() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/owner/ulasan", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal memuat data ulasan.");
      }
      setUlasanList(json.data || []);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatUlasan();
  }, []);

  async function toggleBeranda(item) {
    try {
      setUpdatingId(item.id_ulasan);
      setNotif("");
      const targetStatus = !item.tampil_beranda;

      const res = await fetch("/api/owner/ulasan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_ulasan: item.id_ulasan,
          tampil_beranda: targetStatus,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal memperbarui status.");
      }

      setUlasanList((prev) =>
        prev.map((u) =>
          u.id_ulasan === item.id_ulasan
            ? { ...u, tampil_beranda: targetStatus }
            : u
        )
      );
      setNotif(json.message);
      setTimeout(() => setNotif(""), 3500);
    } catch (err) {
      setNotif(err.message || "Gagal memperbarui status ulasan.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className={`${styles.page} ${poppins.className}`}>
      {/* HEADER PEMILIK */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/owner" className={styles.brand} aria-label="Kost Aulia">
            <Image
              src="/image/logo-kost-aulia.png"
              alt="Logo Kost Aulia"
              width={90}
              height={54}
              className={styles.logo}
              priority
            />
          </Link>

          <nav className={styles.nav}>
            <Link href="/owner">Beranda</Link>
            <Link href="/owner/invitation-codes">Kode Undangan</Link>
            <Link href="/owner/ulasan" className={styles.navActive}>
              Ulasan
            </Link>
          </nav>

          <div className={styles.headerRight}>
            <Link href="/" className={styles.publicBtn}>
              Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </header>

      {/* HERO + DAFTAR ULASAN */}
      <main className={styles.heroBg}>
        <div className={styles.heroOverlay}>
          <div className={styles.container}>
            <div className={styles.titleBlock}>
              <h1>Ulasan</h1>
              <p className={caveat.className}>Penghuni Kost Aulia</p>
            </div>

            {notif && <div className={styles.toast}>{notif}</div>}

            {loading ? (
              <p className={styles.stateText}>Memuat ulasan penghuni...</p>
            ) : error ? (
              <p className={styles.stateText}>{error}</p>
            ) : ulasanList.length === 0 ? (
              <div className={styles.emptyBox}>
                Belum ada ulasan yang dikirim oleh penghuni.
              </div>
            ) : (
              <div className={styles.grid}>
                {ulasanList.map((item) => (
                  <article key={item.id_ulasan} className={styles.card}>
                    <div className={styles.cardTop}>
                      <div className={styles.tenantInfo}>
                        <div className={styles.avatar} aria-hidden="true">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                          </svg>
                        </div>
                        <div>
                          <h2 className={styles.tenantName}>
                            {item.nama_penghuni || "Penghuni Kost"}
                          </h2>
                          <span className={styles.roomNo}>
                            No. Kamar : {item.nomor_kamar || "-"}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={updatingId === item.id_ulasan}
                        onClick={() => toggleBeranda(item)}
                        className={
                          item.tampil_beranda
                            ? styles.featuredBtnActive
                            : styles.featuredBtn
                        }
                      >
                        {updatingId === item.id_ulasan
                          ? "Menyimpan..."
                          : item.tampil_beranda
                          ? "Ditampilkan di Beranda ✓"
                          : "Tambahkan ke Beranda →"}
                      </button>
                    </div>

                    <div className={styles.ratingList}>
                      {KATEGORI_RATING.map((kat) => (
                        <div key={kat.key} className={styles.ratingRow}>
                          <span>{kat.label}</span>
                          <StarRating nilai={item[kat.key]} />
                        </div>
                      ))}
                    </div>

                    <p className={styles.comment}>“{item.komentar}”</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <div className={styles.footerLogoCircle}>
              <Image
                src="/image/logo-kost-aulia.png"
                alt="Logo Kost Aulia"
                width={64}
                height={38}
              />
            </div>
            <p>
              Kost khusus putri yang terletak di pusat kota Gresik dengan
              fasilitas lengkap, untuk hidup yang lebih tenang.
            </p>
          </div>

          <div className={styles.footerCol}>
            <h3>LINK</h3>
            <Link href="/owner">Beranda</Link>
            <Link href="/owner/invitation-codes">Kode Undangan</Link>
            <Link href="/owner/ulasan">Ulasan</Link>
          </div>

          <div className={styles.footerCol}>
            <h3>KONTAK</h3>
            <a href={WA} target="_blank" rel="noreferrer">
              0812 - 5921 - 5140
            </a>
            <div className={styles.socials}>
              <a
                href="https://instagram.com/itsaulia.kost"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Icon name="instagram" size={19} />
              </a>
              <a
                href="https://tiktok.com/@auliakost.gresik"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                <Icon name="tiktok" size={19} />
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
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Poppins, Caveat } from "next/font/google";
import SiteHeader from "../site-header";
import Icon from "../icons";
import styles from "./page.module.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const WA = "https://wa.me/6281259215140";

const RATING_LABELS = [
  { key: "kebersihan", label: "Kebersihan" },
  { key: "kelengkapan_fasilitas", label: "Kelengkapan Fasilitas" },
  { key: "pembayaran_fleksibel", label: "Pembayaran Fleksibel" },
  { key: "keamanan", label: "Keamanan" },
];

const DEFAULT_REVIEWS = [
  {
    id: "default-1",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Awalnya cuma cari kost yang lokasinya cocok, ternyata tempatnya juga nyaman buat ditinggali. Kalau lagi capek kuliah, pulang ke kost rasanya jadi waktu buat istirahat beneran.",
  },
  {
    id: "default-2",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Menurutku yang paling enak tuh fasilitasnya cukup lengkap buat kebutuhan sehari-hari. Jadi nggak perlu ribet ke sana-sini kalau mau masak atau sekadar beres-beres.",
  },
  {
    id: "default-3",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Udah lumayan lama tinggal di sini dan sejauh ini nyaman. Suasananya nggak terlalu ramai, jadi masih enak buat belajar atau ngerjain tugas.",
  },
  {
    id: "default-4",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Suka karena tempatnya terasa simpel dan nyaman. Apalagi setelah seharian beraktivitas, bisa pulang dan istirahat tanpa banyak gangguan.",
  },
  {
    id: "default-5",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Cari kost itu ternyata nggak gampang, banyak yang kelihatannya bagus tapi belum tentu cocok. Di sini aku suka karena fasilitasnya kepake dan lingkungannya terasa tenang.",
  },
  {
    id: "default-6",
    kebersihan: 5,
    kelengkapan_fasilitas: 5,
    pembayaran_fleksibel: 5,
    keamanan: 5,
    text: "Tempatnya cukup strategis, jadi kalau mau cari makan atau kebutuhan lain nggak terlalu jauh. Buat sehari-hari menurutku praktis banget.",
  },
];

function StarRow({ score }) {
  const numericScore = Math.max(0, Math.min(5, Number(score || 0)));
  return (
    <div className={styles.stars} aria-label={`${numericScore} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill={star <= numericScore ? "#FFD21E" : "#D6DAE0"}
          aria-hidden="true"
        >
          <path d="M12 2.4l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 16.96l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.4z" />
        </svg>
      ))}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className={styles.brand} aria-label="Kost Aulia">
      <Image
        src="/image/logo-kost-aulia.png"
        alt="Logo Kost Aulia"
        width={137}
        height={81}
        className={styles.logo}
      />
    </Link>
  );
}

function Footer() {
  return (
    <footer id="footer" className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <div className={styles.footerLogo}>
            <Brand />
          </div>
          <p>
            Kost khusus putri yang terletak di pusat kota Gresik dengan
            fasilitas lengkap, untuk hidup yang lebih tenang.
          </p>
        </div>

        <div className={styles.footerColumn}>
          <h3>LINK</h3>
          <Link href="/#beranda">Beranda</Link>
          <Link href="/facilities">Fasilitas</Link>
          <Link href="/#kontak">FAQ</Link>
        </div>

        <div className={styles.footerColumn}>
          <h3>KONTAK</h3>
          <a href={WA} target="_blank" rel="noreferrer">
            0812 - 5921 - 5140
          </a>

          <div className={styles.socialLinks}>
            <a
              href="https://instagram.com/itsaulia.kost"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram Kost Aulia"
            >
              <Icon name="instagram" size={21} />
            </a>
            <a
              href="https://tiktok.com/@auliakost.gresik"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok Kost Aulia"
            >
              <Icon name="tiktok" size={21} />
            </a>
          </div>
        </div>

        <div className={styles.footerColumn}>
          <h3>LOKASI</h3>
          <p>
            Jl. Mawar No.14
            <br />
            Bp.Wetan, Gresik
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function UlasanPage() {
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadApprovedReviews() {
      try {
        const res = await fetch("/api/ulasan/publik", { cache: "no-store" });
        const json = await res.json();
        if (!active) return;

        if (res.ok && json.success && Array.isArray(json.data) && json.data.length > 0) {
          const approvedFromDb = json.data.map((item) => ({
            id: `db-${item.id_ulasan}`,
            kebersihan: Number(item.kebersihan || 5),
            kelengkapan_fasilitas: Number(item.kelengkapan_fasilitas || 5),
            pembayaran_fleksibel: Number(item.pembayaran_fleksibel || 5),
            keamanan: Number(item.keamanan || 5),
            text: item.komentar,
          }));

          // Gabungkan ulasan terpilih dari owner di urutan terdepan + 6 ulasan bawaan
          setReviews([...approvedFromDb, ...DEFAULT_REVIEWS]);
          setActiveIndex(0);
        }
      } catch (err) {
        console.error("Gagal memuat ulasan terpilih:", err);
      }
    }

    loadApprovedReviews();
    return () => {
      active = false;
    };
  }, []);

  const move = (direction) => {
    setActiveIndex(
      (current) => (current + direction + reviews.length) % reviews.length
    );
  };

  const getOffset = (index) => {
    let offset = index - activeIndex;
    const half = reviews.length / 2;

    if (offset > half) offset -= reviews.length;
    if (offset < -half) offset += reviews.length;

    return offset;
  };

  return (
    <div className={`${styles.page} ${poppins.className}`}>
      <SiteHeader />

      <main>
        <section className={styles.reviewSection} aria-label="Ulasan Kost Aulia">
          <div className={styles.reviewHeading}>
            <h1>
              Cerita nyaman,
              <br />
              <span className={caveat.className}>dimulai dari sini.</span>
            </h1>

            <p className={styles.reviewDescription}>
              Setiap tempat punya ceritanya sendiri. Lihat pengalaman dan kesan
              tinggal di Kost Aulia.
            </p>
          </div>

          <div className={styles.carousel}>
            <div className={styles.cardStage}>
              {reviews.map((review, index) => {
                const offset = getOffset(index);
                const isCenter = offset === 0;
                const isSide = Math.abs(offset) === 1;
                const isVisible = Math.abs(offset) <= 2;

                return (
                  <article
                    key={review.id}
                    className={`${styles.reviewCard} ${
                      isCenter ? styles.centerCard : ""
                    } ${isSide ? styles.sideCard : ""} ${
                      !isVisible ? styles.hiddenCard : ""
                    }`}
                    style={{
                      transform: `translate(-50%, -50%) translateX(${offset * 72}%) scale(${
                        isCenter ? 1 : isSide ? 0.82 : 0.68
                      })`,
                      opacity: isCenter ? 1 : isSide ? 0.72 : 0,
                      zIndex: isCenter ? 5 : isSide ? 3 : 1,
                      pointerEvents: isVisible ? "auto" : "none",
                    }}
                    onClick={() => {
                      if (offset !== 0) setActiveIndex(index);
                    }}
                    aria-hidden={!isCenter}
                  >
                    <div className={styles.ratingBox}>
                      {RATING_LABELS.map((cat) => (
                        <div key={cat.key} className={styles.ratingRow}>
                          <span className={styles.ratingLabel}>{cat.label}</span>
                          <StarRow score={review[cat.key]} />
                        </div>
                      ))}
                    </div>

                    <p className={styles.reviewText}>{review.text}</p>

                    <div className={styles.cardBottom}>
                      <span className={styles.cardAccent} />
                      <span className={styles.cardLabel}>KOST AULIA</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className={styles.carouselControls}>
              <button
                type="button"
                onClick={() => move(-1)}
                className={styles.arrowButton}
                aria-label="Ulasan sebelumnya"
              >
                <span aria-hidden="true">←</span>
              </button>

              <div className={styles.dots} aria-label="Pilih ulasan">
                {reviews.map((review, index) => (
                  <button
                    key={review.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`${styles.dot} ${
                      index === activeIndex ? styles.activeDot : ""
                    }`}
                    aria-label={`Ulasan ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => move(1)}
                className={styles.arrowButton}
                aria-label="Ulasan selanjutnya"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
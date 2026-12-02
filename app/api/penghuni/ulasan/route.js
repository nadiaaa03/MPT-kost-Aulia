import { NextResponse } from "next/server";
import db from "@/lib/db";
import { wajibRole } from "@/lib/auth";

export async function POST(request) {
  const { user, error } = wajibRole(request, ["penghuni"]);
  if (error) return error;

  try {
    const body = await request.json();
    const kebersihan = Number(body.kebersihan);
    const kelengkapan_fasilitas = Number(body.kelengkapan_fasilitas);
    const pembayaran_fleksibel = Number(body.pembayaran_fleksibel);
    const keamanan = Number(body.keamanan);
    const komentar = String(body.komentar || "").trim();
    const isManual = Boolean(body.is_manual);

    const isRatingValid = (val) =>
      Number.isInteger(val) && val >= 1 && val <= 5;

    if (
      !isRatingValid(kebersihan) ||
      !isRatingValid(kelengkapan_fasilitas) ||
      !isRatingValid(pembayaran_fleksibel) ||
      !isRatingValid(keamanan)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua kategori penilaian bintang wajib diisi (1-5).",
        },
        { status: 400 }
      );
    }

    if (!komentar) {
      return NextResponse.json(
        {
          success: false,
          message: "Pengalamanmu di Kost Aulia wajib diisi.",
        },
        { status: 400 }
      );
    }

    // Ambil sewa aktif milik penghuni
    const [sewaRows] = await db.query(
      `SELECT id_sewa, id_kamar
       FROM sewa_kamar
       WHERE id_user = ? AND status_sewa = 'aktif'
       ORDER BY tanggal_masuk DESC
       LIMIT 1`,
      [user.id_user]
    );

    if (sewaRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Data sewa aktif tidak ditemukan." },
        { status: 404 }
      );
    }

    const idSewa = sewaRows[0].id_sewa;

    // Tentukan periode_ke: gunakan dari payload jika siklus wajib,
    // atau ambil periode tagihan berjalan jika dikirim manual dari menu Ulasan
    let periodeKe = Number(body.periode_ke || 0);
    if (!Number.isInteger(periodeKe) || periodeKe <= 0) {
      const [tagihanRows] = await db.query(
        `SELECT COALESCE(MAX(periode_ke), 1) AS periode_terakhir
         FROM tagihan
         WHERE id_sewa = ?`,
        [idSewa]
      );
      periodeKe = Number(tagihanRows[0]?.periode_terakhir || 1);
    }

    if (!isManual && (periodeKe < 3 || periodeKe % 3 !== 0)) {
      return NextResponse.json(
        { success: false, message: "Periode ulasan wajib tidak valid." },
        { status: 400 }
      );
    }

    // Cek kolom yang tersedia di tabel ulasan agar aman dengan skema DB
    const [cols] = await db.query(`SHOW COLUMNS FROM ulasan`);
    const colNames = cols.map((c) => c.Field);
    const hasTampilBeranda = colNames.includes("tampil_beranda");

    if (hasTampilBeranda) {
      await db.query(
        `INSERT INTO ulasan
          (id_user, id_sewa, periode_ke, kebersihan, kelengkapan_fasilitas, pembayaran_fleksibel, keamanan, komentar, tampil_beranda)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
         ON DUPLICATE KEY UPDATE
          kebersihan = VALUES(kebersihan),
          kelengkapan_fasilitas = VALUES(kelengkapan_fasilitas),
          pembayaran_fleksibel = VALUES(pembayaran_fleksibel),
          keamanan = VALUES(keamanan),
          komentar = VALUES(komentar)`,
        [
          user.id_user,
          idSewa,
          periodeKe,
          kebersihan,
          kelengkapan_fasilitas,
          pembayaran_fleksibel,
          keamanan,
          komentar,
        ]
      );
    } else {
      await db.query(
        `INSERT INTO ulasan
          (id_user, id_sewa, periode_ke, kebersihan, kelengkapan_fasilitas, pembayaran_fleksibel, keamanan, komentar)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
          kebersihan = VALUES(kebersihan),
          kelengkapan_fasilitas = VALUES(kelengkapan_fasilitas),
          pembayaran_fleksibel = VALUES(pembayaran_fleksibel),
          keamanan = VALUES(keamanan),
          komentar = VALUES(komentar)`,
        [
          user.id_user,
          idSewa,
          periodeKe,
          kebersihan,
          kelengkapan_fasilitas,
          pembayaran_fleksibel,
          keamanan,
          komentar,
        ]
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Terima kasih! Ulasanmu berhasil dikirim ke pemilik kost.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("SIMPAN ULASAN ERROR:", err);
    return NextResponse.json(
      {
        success: false,
        message: `Gagal menyimpan ulasan: ${err.sqlMessage || err.message}`,
      },
      { status: 500 }
    );
  }
}
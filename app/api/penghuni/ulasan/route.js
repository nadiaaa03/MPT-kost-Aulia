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
    const periode_ke = Number(body.periode_ke);

    const isRatingValid = (val) => Number.isInteger(val) && val >= 1 && val <= 5;

    if (
      !isRatingValid(kebersihan) ||
      !isRatingValid(kelengkapan_fasilitas) ||
      !isRatingValid(pembayaran_fleksibel) ||
      !isRatingValid(keamanan)
    ) {
      return NextResponse.json(
        { success: false, message: "Semua kategori penilaian bintang wajib diisi (1-5)." },
        { status: 400 }
      );
    }

    if (!komentar) {
      return NextResponse.json(
        { success: false, message: "Pengalamanmu di Kost Aulia wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(periode_ke) || periode_ke < 3 || periode_ke % 3 !== 0) {
      return NextResponse.json(
        { success: false, message: "Periode ulasan tidak valid." },
        { status: 400 }
      );
    }

    // Ambil id_sewa aktif milik user
    const [sewaRows] = await db.query(
      `SELECT id_sewa 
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
        periode_ke,
        kebersihan,
        kelengkapan_fasilitas,
        pembayaran_fleksibel,
        keamanan,
        komentar,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Terima kasih! Ulasan pengalamanmu berhasil disimpan.",
    });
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
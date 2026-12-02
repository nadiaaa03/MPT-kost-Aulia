import { connection } from "next/server";
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { wajibRole } from "@/lib/auth";

export async function GET(request) {
  await connection();

  const { error } = wajibRole(request, ["pemilik"]);
  if (error) return error;

  try {
    const [rows] = await db.query(
      `SELECT
        ul.id_ulasan,
        ul.id_user,
        ul.id_sewa,
        ul.periode_ke,
        ul.kebersihan,
        ul.kelengkapan_fasilitas,
        ul.pembayaran_fleksibel,
        ul.keamanan,
        ul.komentar,
        ul.tampil_beranda,
        ul.created_at,
        u.nama AS nama_penghuni,
        r.nomor_kamar
      FROM ulasan ul
      LEFT JOIN users u ON ul.id_user = u.id_user
      LEFT JOIN sewa_kamar sk ON ul.id_sewa = sk.id_sewa
      LEFT JOIN rooms r ON sk.id_kamar = r.id
      ORDER BY ul.created_at DESC, ul.id_ulasan DESC`
    );

    return NextResponse.json({
      success: true,
      data: rows.map((row) => ({
        ...row,
        tampil_beranda: Boolean(row.tampil_beranda),
      })),
    });
  } catch (err) {
    console.error("GET OWNER ULASAN ERROR:", err);
    return NextResponse.json(
      { success: false, message: "Gagal memuat daftar ulasan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const { error } = wajibRole(request, ["pemilik", "owner"]);
  if (error) return error;

  try {
    const body = await request.json();
    const id_ulasan = Number(body.id_ulasan);
    const tampil_beranda = body.tampil_beranda ? 1 : 0;

    if (!Number.isInteger(id_ulasan) || id_ulasan <= 0) {
      return NextResponse.json(
        { success: false, message: "ID ulasan tidak valid." },
        { status: 400 }
      );
    }

    await db.query(
      `UPDATE ulasan SET tampil_beranda = ? WHERE id_ulasan = ?`,
      [tampil_beranda, id_ulasan]
    );

    return NextResponse.json({
      success: true,
      message: tampil_beranda
        ? "Ulasan berhasil ditambahkan ke beranda publik."
        : "Ulasan dihapus dari beranda publik.",
    });
  } catch (err) {
    console.error("OWNER UPDATE ULASAN ERROR:", err);
    return NextResponse.json(
      {
        success: false,
        message: err.sqlMessage || err.message || "Gagal memperbarui status ulasan.",
      },
      { status: 500 }
    );
  }
}
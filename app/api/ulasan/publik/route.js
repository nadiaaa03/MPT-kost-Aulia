import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET() {
  try {
    const [rows] = await db.query(
      `SELECT 
        id_ulasan,
        kebersihan,
        kelengkapan_fasilitas,
        pembayaran_fleksibel,
        keamanan,
        komentar
       FROM ulasan
       WHERE tampil_beranda = 1
       ORDER BY id_ulasan DESC`
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    console.error("PUBLIC ULASAN ERROR:", err);
    return NextResponse.json(
      {
        success: false,
        message: err.sqlMessage || err.message || "Gagal memuat ulasan publik.",
      },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { wajibRoleAktif } from "@/lib/auth";

function tambahBulan(tanggal, jumlahBulan) {
  const [tahun, bulan, hari] = String(tanggal).slice(0, 10).split("-").map(Number);
  const tanggalAwal = new Date(Date.UTC(tahun, bulan - 1, 1));
  tanggalAwal.setUTCMonth(tanggalAwal.getUTCMonth() + jumlahBulan);
  const hariTerakhir = new Date(
    Date.UTC(tanggalAwal.getUTCFullYear(), tanggalAwal.getUTCMonth() + 1, 0)
  ).getUTCDate();
  tanggalAwal.setUTCDate(Math.min(hari, hariTerakhir));
  return tanggalAwal.toISOString().slice(0, 10);
}

export async function POST(request) {
  const auth = await wajibRoleAktif(request, ["pemilik"]);
  if (auth.error) return auth.error;

  let connection;
  let transaction = false;

  try {
    const body = await request.json();
    const idPembayaran = Number(body.id_pembayaran);
    const keputusan = body.keputusan;

    if (!Number.isInteger(idPembayaran) || idPembayaran <= 0) {
      return NextResponse.json(
        { success: false, message: "ID pembayaran tidak valid." },
        { status: 400 }
      );
    }

    if (!["terima", "tolak"].includes(keputusan)) {
      return NextResponse.json(
        { success: false, message: "Keputusan harus terima atau tolak." },
        { status: 400 }
      );
    }

    connection = await db.getConnection();
    await connection.beginTransaction();
    transaction = true;

    const [rows] = await connection.query(
      `SELECT
         p.id_pembayaran,
         p.id_tagihan,
         p.nominal_dibayar,
         p.status_verifikasi,
         t.id_sewa,
         t.nominal AS nominal_tagihan,
         t.status_tagihan,
         DATE_FORMAT(t.periode_selesai, '%Y-%m-%d') AS periode_selesai
       FROM pembayaran p
       INNER JOIN tagihan t ON t.id_tagihan = p.id_tagihan
       INNER JOIN sewa_kamar s ON s.id_sewa = t.id_sewa
       WHERE p.id_pembayaran = ?
       LIMIT 1
       FOR UPDATE`,
      [idPembayaran]
    );

    if (rows.length === 0) {
      await connection.rollback();
      transaction = false;
      return NextResponse.json(
        { success: false, message: "Data pembayaran tidak ditemukan." },
        { status: 404 }
      );
    }

    const pembayaran = rows[0];

    if (
      pembayaran.status_verifikasi !== "menunggu" ||
      pembayaran.status_tagihan !== "menunggu_verifikasi"
    ) {
      await connection.rollback();
      transaction = false;
      return NextResponse.json(
        { success: false, message: "Pembayaran ini sudah diproses atau tidak lagi menunggu verifikasi." },
        { status: 409 }
      );
    }

    if (keputusan === "tolak") {
      await connection.query(
        `UPDATE pembayaran
         SET status_verifikasi = 'ditolak'
         WHERE id_pembayaran = ?`,
        [idPembayaran]
      );

      await connection.query(
        `UPDATE tagihan
        SET
         status_tagihan = 'lunas',
         tanggal_lunas = NOW()
        WHERE id_tagihan = ?`,
        [pembayaran.id_tagihan]
      );

      await connection.commit();
      transaction = false;

      return NextResponse.json({
        success: true,
        message: "Bukti pembayaran ditolak. Tagihan dikembalikan ke status belum bayar agar penghuni dapat mengunggah ulang.",
      });
    }

    const nominalDibayar = Number(pembayaran.nominal_dibayar);
    const nominalTagihan = Number(pembayaran.nominal_tagihan);

    if (
      !Number.isFinite(nominalDibayar) ||
      !Number.isFinite(nominalTagihan) ||
      nominalDibayar <= 0 ||
      nominalTagihan <= 0
    ) {
      await connection.rollback();
      transaction = false;
      return NextResponse.json(
        { success: false, message: "Nominal pembayaran atau tagihan tidak valid." },
        { status: 400 }
      );
    }

    const rasio = nominalDibayar / nominalTagihan;
    const bulanDibayar = Math.round(rasio);
    if (bulanDibayar < 1 || Math.abs(rasio - bulanDibayar) > 0.0001) {
      await connection.rollback();
      transaction = false;
      return NextResponse.json(
        { success: false, message: "Nominal pembayaran harus sama dengan tagihan atau kelipatan penuh tagihan bulanan." },
        { status: 400 }
      );
    }

    if (!pembayaran.periode_selesai) {
      await connection.rollback();
      transaction = false;
      return NextResponse.json(
        { success: false, message: "Periode selesai pada tagihan belum tersedia, sehingga masa sewa tidak dapat diperbarui." },
        { status: 400 }
      );
    }

    // periode_selesai adalah akhir periode yang dibayar. Bila nominal merupakan
    // kelipatan beberapa bulan, tambahkan bulan ekstra setelah periode tersebut.
    const tanggalAkhirBaru = tambahBulan(
      pembayaran.periode_selesai,
      bulanDibayar - 1
    );

    await connection.query(
      `UPDATE pembayaran
       SET status_verifikasi = 'terverifikasi'
       WHERE id_pembayaran = ?`,
      [idPembayaran]
    );

    await connection.query(
      `UPDATE tagihan
       SET status_tagihan = 'lunas'
       WHERE id_tagihan = ?`,
      [pembayaran.id_tagihan]
    );

    await connection.query(
      `UPDATE sewa_kamar
       SET tanggal_keluar = CASE
         WHEN tanggal_keluar IS NULL OR tanggal_keluar < ? THEN ?
         ELSE tanggal_keluar
       END
       WHERE id_sewa = ?`,
      [tanggalAkhirBaru, tanggalAkhirBaru, pembayaran.id_sewa]
    );

    await connection.commit();
    transaction = false;

    return NextResponse.json({
      success: true,
      message: `Pembayaran berhasil diverifikasi. Tagihan lunas dan masa sewa diperbarui sampai ${tanggalAkhirBaru}.`,
      data: {
        id_pembayaran: idPembayaran,
        id_tagihan: pembayaran.id_tagihan,
        status_verifikasi: "terverifikasi",
        status_tagihan: "lunas",
        tanggal_keluar: tanggalAkhirBaru,
        bulan_dibayar: bulanDibayar,
      },
    });
  } catch (error) {
    if (connection && transaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error("ROLLBACK VERIFIKASI ERROR:", rollbackError);
      }
    }

    console.error("OWNER PAYMENT VERIFICATION ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.sqlMessage || error.message || "Gagal memproses verifikasi pembayaran.",
      },
      { status: 500 }
    );
  } finally {
    if (connection) connection.release();
  }
}

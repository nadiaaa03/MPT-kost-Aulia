import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { randomBytes } from "crypto";
import db from "@/lib/db";
import { wajibRole } from "@/lib/auth";

const ALLOWED_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["application/pdf", ".pdf"],
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request) {
  const { user, error } = wajibRole(request, ["penghuni"]);
  if (error) return error;

  let connection;
  let transaction = false;
  let uploadedUrl = null;

  try {
    const formData = await request.formData();
    const file = formData.get("bukti");
    const idTagihan = Number(formData.get("id_tagihan"));
    const tanggalTransferRaw = String(formData.get("tanggal_transfer") || "").trim();
    let tanggalTransfer = null;

    if (tanggalTransferRaw) {
      const parsedDate = new Date(`${tanggalTransferRaw}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(tanggalTransferRaw) ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== tanggalTransferRaw
      ) {
        return NextResponse.json(
          { success: false, message: "Tanggal transfer harus menggunakan format YYYY-MM-DD yang valid." },
          { status: 400 }
        );
      }
      tanggalTransfer = tanggalTransferRaw;
    }

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "File bukti pembayaran wajib diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { success: false, message: "Format file harus JPG, PNG, WEBP, atau PDF." },
        { status: 400 }
      );
    }

    if (!file.size || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Ukuran file harus lebih dari 0 dan maksimal 5 MB." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(idTagihan) || idTagihan <= 0) {
      return NextResponse.json(
        { success: false, message: "ID tagihan tidak valid." },
        { status: 400 }
      );
    }

    connection = await db.getConnection();
    const [tagihanRows] = await connection.query(
      `SELECT t.id_tagihan, t.nominal, t.status_tagihan
       FROM tagihan t
       INNER JOIN sewa_kamar sk ON sk.id_sewa = t.id_sewa
       WHERE t.id_tagihan = ? AND sk.id_user = ?
       LIMIT 1`,
      [idTagihan, user.id_user]
    );

    if (tagihanRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Tagihan tidak ditemukan atau bukan milik Anda." },
        { status: 404 }
      );
    }

    const tagihan = tagihanRows[0];
    if (tagihan.status_tagihan === "lunas") {
      return NextResponse.json(
        { success: false, message: "Tagihan ini sudah berstatus lunas." },
        { status: 400 }
      );
    }

    if (tagihan.status_tagihan === "menunggu_verifikasi") {
      return NextResponse.json(
        { success: false, message: "Bukti pembayaran sebelumnya masih menunggu verifikasi pemilik." },
        { status: 409 }
      );
    }

    const extension = ALLOWED_TYPES.get(file.type);
    const safeName = `bukti-${idTagihan}-${randomBytes(8).toString("hex")}${extension}`;
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "bukti"
    );

await writeFile(
  path.join(uploadDir, safeFileName),
  buffer
);

const fileUrl = `/uploads/bukti/${safeFileName}`;

    await connection.beginTransaction();
    transaction = true;

    // Kunci ulang status tagihan untuk mencegah dua upload bersamaan.
    const [lockedRows] = await connection.query(
      `SELECT status_tagihan, nominal
       FROM tagihan
       WHERE id_tagihan = ?
       FOR UPDATE`,
      [idTagihan]
    );

    if (
      lockedRows.length === 0 ||
      lockedRows[0].status_tagihan !== "belum_bayar"
    ) {
      await connection.rollback();
      transaction = false;
      await del(uploadedUrl);
      uploadedUrl = null;
      return NextResponse.json(
        { success: false, message: "Status tagihan berubah. Muat ulang halaman sebelum mencoba lagi." },
        { status: 409 }
      );
    }

    await connection.query(
      `INSERT INTO pembayaran
       (id_tagihan, nominal_dibayar, tanggal_transfer, bukti_pembayaran, status_verifikasi)
       VALUES (?, ?, COALESCE(?, CURDATE()), ?, 'menunggu')`,
      [idTagihan, Number(lockedRows[0].nominal), tanggalTransfer, uploadedUrl]
    );

    await connection.query(
      `UPDATE tagihan
       SET status_tagihan = 'menunggu_verifikasi'
       WHERE id_tagihan = ?`,
      [idTagihan]
    );

    await connection.commit();
    transaction = false;

    return NextResponse.json(
      {
        success: true,
        message: "Bukti pembayaran berhasil diunggah. Menunggu verifikasi pemilik.",
        data: {
          bukti_pembayaran: uploadedUrl,
          status_tagihan: "menunggu_verifikasi",
          status_verifikasi: "menunggu",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (connection && transaction) {
      try { await connection.rollback(); } catch (rollbackError) {
        console.error("ROLLBACK UPLOAD ERROR:", rollbackError);
      }
    }
    if (uploadedUrl) {
      try { await del(uploadedUrl); } catch (deleteError) {
        console.error("BLOB CLEANUP ERROR:", deleteError);
      }
    }
    console.error("UPLOAD PEMBAYARAN ERROR:", err);
    return NextResponse.json(
      {
        success: false,
        message: `Gagal mengunggah bukti pembayaran: ${err.sqlMessage || err.message}`,
      },
      { status: 500 }
    );
  } finally {
    if (connection) connection.release();
  }
}

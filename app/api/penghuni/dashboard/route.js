import { NextResponse, connection } from "next/server";
import db from "@/lib/db";
import { wajibRole } from "@/lib/auth";

function hitungJatuhTempoBerikutnya(tanggalMasukRaw, now = new Date()) {
  if (!tanggalMasukRaw) return null;
  const dateOnly = String(tanggalMasukRaw).slice(0, 10);
  const [year, month, day] = dateOnly.split("-").map(Number);
  if (!year || !month || !day) return null;

  const hariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const buatTanggalValid = (tahun, bulan, tanggal) => {
    const lastDay = new Date(tahun, bulan + 1, 0).getDate();
    return new Date(tahun, bulan, Math.min(tanggal, lastDay));
  };

  let kandidat = buatTanggalValid(hariIni.getFullYear(), hariIni.getMonth(), day);
  if (kandidat < hariIni) {
    kandidat = buatTanggalValid(hariIni.getFullYear(), hariIni.getMonth() + 1, day);
  }
  return kandidat;
}

export async function GET(request) {
  await connection();
  const { user, error } = wajibRole(request, ["penghuni"]);
  if (error) return error;

try {
    const [userRows] = await db.query(
      `SELECT id_user, nama,
      gmail,
      no_telp,
      NULL AS foto_profil
      FROM users
      WHERE id_user = ?
      LIMIT 1`,
      [user.id_user]
    );

    if (userRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Data penghuni tidak ditemukan." },
        { status: 404 }
      );
    }

    const profilUser = userRows[0];
    const [sewaRows] = await db.query(
      `SELECT * FROM sewa_kamar
       WHERE id_user = ? AND status_sewa = 'aktif'
       ORDER BY tanggal_masuk DESC
       LIMIT 1`,
      [user.id_user]
    );

    const sewaAktif = sewaRows[0] || null;
    let roomAktif = null;
    let tagihanAktif = null;
    const notifikasi = [];
    let wajibUlasan = false;
    let periodeUlasan = null;

    if (sewaAktif) {
      const roomKeyVal =
        sewaAktif.id_room ??
        sewaAktif.id_kamar ??
        sewaAktif.room_id ??
        sewaAktif.nomor_kamar ??
        null;

      if (roomKeyVal !== null) {
        const [allRooms] = await db.query(`SELECT * FROM rooms`);
        roomAktif =
          allRooms.find(
            (room) =>
              String(room.id_room) === String(roomKeyVal) ||
              String(room.id_kamar) === String(roomKeyVal) ||
              String(room.id) === String(roomKeyVal) ||
              String(room.nomor_kamar) === String(roomKeyVal)
          ) || null;
      }

      const [tagihanRows] = await db.query(
        `SELECT
           t.*,
           DATE_FORMAT(t.periode_mulai, '%Y-%m-%d') AS periode_mulai_format,
           DATE_FORMAT(t.periode_selesai, '%Y-%m-%d') AS periode_selesai_format,
           DATE_FORMAT(t.tanggal_jatuh_tempo, '%Y-%m-%d') AS tanggal_jatuh_tempo_format
         FROM tagihan t
         WHERE t.id_sewa = ?
         ORDER BY t.tanggal_jatuh_tempo DESC, t.id_tagihan DESC
         LIMIT 1`,
        [sewaAktif.id_sewa]
      );

      if (tagihanRows.length > 0) {
        const latestTagihan = tagihanRows[0];
        const [pembayaranRows] = await db.query(
          `SELECT
             id_pembayaran,
             nominal_dibayar,
             DATE_FORMAT(tanggal_transfer, '%Y-%m-%d') AS tanggal_transfer,
             status_verifikasi,
             bukti_pembayaran
           FROM pembayaran
           WHERE id_tagihan = ?
           ORDER BY id_pembayaran DESC
           LIMIT 1`,
          [latestTagihan.id_tagihan]
        );
        const latestPayment = pembayaranRows[0] || null;

        tagihanAktif = {
          ...latestTagihan,
          periode_mulai: latestTagihan.periode_mulai_format,
          periode_selesai: latestTagihan.periode_selesai_format,
          tanggal_jatuh_tempo: latestTagihan.tanggal_jatuh_tempo_format,
          nominal: Number(latestTagihan.nominal),
          id_pembayaran: latestPayment?.id_pembayaran ?? null,
          nominal_dibayar:
            latestPayment?.nominal_dibayar == null
              ? null
              : Number(latestPayment.nominal_dibayar),
          tanggal_transfer: latestPayment?.tanggal_transfer ?? null,
          status_verifikasi: latestPayment?.status_verifikasi ?? null,
          bukti_pembayaran: latestPayment?.bukti_pembayaran ?? null,
        };
      }

      // Cek kewajiban ulasan setiap kelipatan pembayaran ke-3 (siklus 3 bulan sekali)
      const [countRows] = await db.query(
        `SELECT 
          COUNT(*) AS total_bayar,
          MAX(periode_ke) AS periode_terakhir
         FROM tagihan
         WHERE id_sewa = ?
           AND status_tagihan IN ('lunas', 'menunggu_verifikasi')`,
        [sewaAktif.id_sewa]
      );

      const totalBayar = Number(countRows[0]?.total_bayar || 0);
      const periodeTerakhir = Number(countRows[0]?.periode_terakhir || totalBayar);
      const siklusAktif = periodeTerakhir > 0 ? periodeTerakhir : totalBayar;

      if (
        tagihanAktif &&
        ["menunggu_verifikasi", "lunas"].includes(tagihanAktif.status_tagihan) &&
        siklusAktif > 0 &&
        siklusAktif % 3 === 0
      ) {
        const [ulasanRows] = await db.query(
          `SELECT id_ulasan 
           FROM ulasan 
           WHERE id_sewa = ? AND periode_ke = ? 
           LIMIT 1`,
          [sewaAktif.id_sewa, siklusAktif]
        );

        if (ulasanRows.length === 0) {
          wajibUlasan = true;
          periodeUlasan = siklusAktif;
        }
      }

      const now = new Date();
      const hariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const besok = new Date(hariIni);
      besok.setDate(hariIni.getDate() + 1);

      const jatuhTempoDariMasuk = hitungJatuhTempoBerikutnya(
        sewaAktif.tanggal_masuk,
        now
      );
      const sudahLunas = tagihanAktif?.status_tagihan === "lunas";

      if (
        jatuhTempoDariMasuk &&
        jatuhTempoDariMasuk.getTime() === besok.getTime() &&
        !sudahLunas
      ) {
        const formatTanggalBesok = jatuhTempoDariMasuk.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
        });
        const nomorKamarLabel = roomAktif?.nomor_kamar ?? sewaAktif.nomor_kamar ?? "-";
        notifikasi.push({
          id: `reminder-${sewaAktif.id_sewa}-${jatuhTempoDariMasuk.getFullYear()}-${jatuhTempoDariMasuk.getMonth() + 1}-${jatuhTempoDariMasuk.getDate()}`,
          pengirim: "Kost Aulia",
          judul: "Pengingat Tagihan",
          pesan: `Tagihan Kamar ${nomorKamarLabel} akan jatuh tempo besok, ${formatTanggalBesok}. Jangan lupa cek status pembayarannya!`,
          tanggalJatuhTempo: jatuhTempoDariMasuk.toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        profil: {
          id_user: profilUser.id_user,
          nama: profilUser.nama,
          gmail: profilUser.gmail,
          no_telp: profilUser.no_telp || null,
          foto_profil: profilUser.foto_profil || null,
        },
        hunian: sewaAktif
          ? {
              id_sewa: sewaAktif.id_sewa,
              nomor_kamar: roomAktif?.nomor_kamar ?? sewaAktif.nomor_kamar ?? "-",
              tipe_kamar: roomAktif?.tipe_kamar ?? roomAktif?.tipe ?? "standar",
              harga: Number(roomAktif?.harga ?? tagihanAktif?.nominal ?? 0),
              tanggal_masuk: sewaAktif.tanggal_masuk,
              tanggal_keluar: sewaAktif.tanggal_keluar,
              status_sewa: sewaAktif.status_sewa,
            }
          : null,
        tagihan: tagihanAktif,
        notifikasi,
        wajibUlasan,
        periodeUlasan,
      },
    });
  } catch (err) {
    console.error("DASHBOARD PENGHUNI ERROR:", err);
    return NextResponse.json(
      {
        success: false,
        message: `Gagal memuat data dashboard penghuni: ${err.sqlMessage || err.message}`,
      },
      { status: 500 }
    );
  }
}
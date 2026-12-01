import { NextResponse } from "next/server";
import db from "@/lib/db";
import { wajibRole } from "@/lib/auth";

function hitungJatuhTempoBerikutnya(tanggalMasukRaw, now = new Date()) {
  if (!tanggalMasukRaw) return null;
  const masuk = new Date(tanggalMasukRaw);
  if (Number.isNaN(masuk.getTime())) return null;

  const hariJatuhTempo = masuk.getDate();
  const hariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const buatTanggalValid = (tahun, bulan, tanggal) => {
    const hariTerakhirBulan = new Date(tahun, bulan + 1, 0).getDate();
    return new Date(tahun, bulan, Math.min(tanggal, hariTerakhirBulan));
  };

  let kandidat = buatTanggalValid(
    hariIni.getFullYear(),
    hariIni.getMonth(),
    hariJatuhTempo
  );

  if (kandidat < hariIni) {
    kandidat = buatTanggalValid(
      hariIni.getFullYear(),
      hariIni.getMonth() + 1,
      hariJatuhTempo
    );
  }

  return kandidat;
}

export async function GET(request) {
  const { user, error } = wajibRole(request, ["penghuni"]);
  if (error) return error;

  try {
    // 1. Ambil profil user
    const [userRows] = await db.query(
      `SELECT * FROM users WHERE id_user = ? LIMIT 1`,
      [user.id_user]
    );

    if (userRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Data penghuni tidak ditemukan." },
        { status: 404 }
      );
    }

    const profilUser = userRows[0];

    // 2. Ambil data sewa aktif milik penghuni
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

    if (sewaAktif) {
      // 3. Ambil data kamar secara fleksibel menyesuaikan nama kolom FK di sewa_kamar & rooms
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
            (r) =>
              String(r.id_room) === String(roomKeyVal) ||
              String(r.id_kamar) === String(roomKeyVal) ||
              String(r.id) === String(roomKeyVal) ||
              String(r.nomor_kamar) === String(roomKeyVal)
          ) || null;
      }

      // 4. Ambil tagihan terbaru dari sewa aktif
// 4. Ambil tagihan terbaru dari sewa aktif (tanpa subquery di JOIN)
      const [tagihanRows] = await db.query(
        `SELECT *
         FROM tagihan
         WHERE id_sewa = ?
         ORDER BY tanggal_jatuh_tempo DESC, id_tagihan DESC
         LIMIT 1`,
        [sewaAktif.id_sewa]
      );

      if (tagihanRows.length > 0) {
        const latestTagihan = tagihanRows[0];

        const [pembayaranRows] = await db.query(
          `SELECT status_verifikasi, bukti_pembayaran
           FROM pembayaran
           WHERE id_tagihan = ?
           ORDER BY id_pembayaran DESC
           LIMIT 1`,
          [latestTagihan.id_tagihan]
        );

        tagihanAktif = {
          ...latestTagihan,
          status_verifikasi: pembayaranRows[0]?.status_verifikasi || null,
          bukti_pembayaran: pembayaranRows[0]?.bukti_pembayaran || null,
        };
      }

      // 5. Hitung pengingat H-1 jatuh tempo dari tanggal_masuk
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
        const formatTanggalBesok = jatuhTempoDariMasuk.toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "long",
          }
        );

        const nomorKamarLabel =
          roomAktif?.nomor_kamar ?? sewaAktif.nomor_kamar ?? "-";

        notifikasi.push({
          id: `reminder-${sewaAktif.id_sewa}-${jatuhTempoDariMasuk
            .toISOString()
            .slice(0, 10)}`,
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
              nomor_kamar:
                roomAktif?.nomor_kamar ?? sewaAktif.nomor_kamar ?? "-",
              tipe_kamar: roomAktif?.tipe_kamar ?? "standar",
              harga: roomAktif?.harga ?? tagihanAktif?.nominal ?? 0,
              tanggal_masuk: sewaAktif.tanggal_masuk,
              status_sewa: sewaAktif.status_sewa,
            }
          : null,
        tagihan: tagihanAktif,
        notifikasi,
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
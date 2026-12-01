
      {/* =====================================
          MODAL 1: GRID PINTU KAMAR
      ===================================== */}

      {profilOpen && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setProfilOpen(false);
              setSelectedRoom(null);
            }
          }}
        >
          <section
            style={panelStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profil-title"
          >
            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  DATA PENGHUNI
                </span>

                <h2
                  id="profil-title"
                  style={titleStyle}
                >
                  Profil Penghuni
                </h2>

                <p style={smallTextStyle}>
                  Pilih pintu kamar untuk melihat informasi penghuni.
                </p>
              </div>

              <button
                type="button"
                style={closeStyle}
                onClick={() => {
                  setProfilOpen(false);
                  setSelectedRoom(null);
                }}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div style={bodyStyle}>
              {/* LEGENDA */}

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  gap: "25px",
                  marginBottom: "28px",
                  color: "#082b50",
                  fontWeight: 600,
                  fontSize: "13px",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#ef292d",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Kamar Kosong
                </span>

                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#20ce68",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Kamar Terisi
                </span>

                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span
                    style={{
                      width: 17,
                      height: 22,
                      background: "#e9a33d",
                      borderRadius: "3px 3px 0 0",
                    }}
                  />
                  Dipesan
                </span>
              </div>

              {loading ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>
                  Memuat data kamar...
                </p>
              ) : dataPintuKamar.length === 0 ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>
                  Belum ada data kamar.
                </p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(105px, 1fr))",
                    gap: "25px 15px",
                    justifyItems: "center",
                  }}
                >
                  {dataPintuKamar.map((room) => {
                    const warna =
                      room.status === "terisi"
                        ? "#20ce68"
                        : room.status === "dipesan"
                        ? "#e9a33d"
                        : "#ef292d";

                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() =>
                          setSelectedRoom(room.id)
                        }
                        aria-label={`Lihat Kamar ${room.nomor}`}
                        style={{
                          border: "none",
                          background: "transparent",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "8px",
                          color: "#082b50",
                          minWidth: 0,
                          padding: "4px",
                        }}
                      >
                        {/* BENTUK PINTU */}

                        <div
                          style={{
                            width: "57px",
                            height: "84px",
                            background: warna,
                            borderRadius: "5px 5px 0 0",
                            position: "relative",
                            boxShadow:
                              "inset -5px 0 0 rgba(0,0,0,.06)",
                            transition: "transform .2s",
                          }}
                        >
                          {/* GAGANG PINTU */}

                          <span
                            style={{
                              position: "absolute",
                              right: "8px",
                              top: "48%",
                              width: "9px",
                              height: "9px",
                              borderRadius: "50%",
                              background: "#60412f",
                            }}
                          />

                        </div>

                        {/* GARIS BAWAH PINTU */}

                        <div
                          style={{
                            width: "74px",
                            height: "4px",
                            background: warna,
                            marginTop: "-8px",
                          }}
                        />

                        <strong
                          style={{
                            fontSize: "15px",
                            fontWeight: 800,
                            textAlign: "center",
                          }}
                        >
                          Kamar {room.nomor}
                        </strong>

                        <span
                          style={{
                            fontSize: "11px",
                            color:
                              room.status === "terisi"
                                ? "#138a48"
                                : room.status === "dipesan"
                                ? "#a76b13"
                                : "#d8272c",
                            fontWeight: 700,
                          }}
                        >
                          {room.status === "terisi"
                            ? "Terisi"
                            : room.status === "dipesan"
                            ? "Dipesan"
                            : "Kosong"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={footerStyle}>
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => {
                  setProfilOpen(false);
                  setSelectedRoom(null);
                }}
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 2: DETAIL PENGHUNI
          MUNCUL SETELAH PINTU DIKLIK
      ===================================== */}

      {selectedRoom !== null && kamarDipilih && (
        <div
          style={{
            ...overlayStyle,
            zIndex: 1100,
            background: "rgba(8, 25, 43, .58)",
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedRoom(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-penghuni-title"
            style={{
              width: "100%",
              maxWidth: "460px",
              background: "#fff",
              borderRadius: "23px",
              padding: "27px",
              boxShadow: "0 25px 70px rgba(0,0,0,.25)",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              style={{
                ...closeStyle,
                position: "absolute",
                top: "17px",
                right: "17px",
                background: "#eaeaea",
                width: "36px",
                height: "36px",
              }}
              aria-label="Tutup detail"
            >
              ×
            </button>

            <span style={eyebrowStyle}>
              INFORMASI KAMAR
            </span>

            <h2
              id="detail-penghuni-title"
              style={{
                ...titleStyle,
                marginTop: "10px",
                marginBottom: "6px",
              }}
            >
              Kamar {kamarDipilih.nomor}
            </h2>

            <div
              style={{
                display: "inline-block",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
                marginBottom: "20px",
                color:
                  kamarDipilih.status === "terisi"
                    ? "#128348"
                    : kamarDipilih.status === "dipesan"
                    ? "#a76b13"
                    : "#d8272c",
                background:
                  kamarDipilih.status === "terisi"
                    ? "#e4f8eb"
                    : kamarDipilih.status === "dipesan"
                    ? "#fff2d9"
                    : "#fff0ef",
              }}
            >
              {kamarDipilih.status === "terisi"
                ? "Kamar Terisi"
                : kamarDipilih.status === "dipesan"
                ? "Kamar Dipesan"
                : "Kamar Kosong"}
            </div>

            {penghuniTerpilih?.nama_penghuni ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                {[
                  [
                    "Nama Penghuni",
                    penghuniTerpilih.nama_penghuni,
                  ],
                  [
                    "Tipe Kamar",
                    kamarDipilih.data.tipe || "—",
                  ],
                  [
                    "Nomor Telepon",
                    penghuniTerpilih.no_telp || "—",
                  ],
                  [
                    "Email",
                    penghuniTerpilih.gmail || "—",
                  ],
                  [
                    "Tanggal Masuk",
                    penghuniTerpilih.tanggal_masuk || "—",
                  ],
                  [
                    "Tanggal Keluar",
                    penghuniTerpilih.tanggal_keluar ||
                      "Belum ditentukan",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      paddingBottom: "12px",
                      borderBottom: "1px solid #e8e8e8",
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        color: "#8490a0",
                        fontSize: "12px",
                        marginBottom: "5px",
                      }}
                    >
                      {label}
                    </span>

                    <strong
                      style={{
                        color: "#082b50",
                        fontSize: "14px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {value}
                    </strong>
                  </div>
                ))}

                {penghuniTerpilih.no_telp && (
                  <a
                    href={`https://wa.me/${String(
                      penghuniTerpilih.no_telp
                    ).replace(/\D/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "block",
                      textAlign: "center",
                      textDecoration: "none",
                      padding: "13px",
                      borderRadius: "12px",
                      background: "#e6f7ed",
                      color: "#138348",
                      fontWeight: 700,
                    }}
                  >
                    Hubungi Penghuni
                  </a>
                )}
              </div>
            ) : kamarDipilih.status === "dipesan" ? (
              <p style={{ color: "#64748b", lineHeight: 1.7 }}>
                Kamar ini sudah dipesan, tetapi tanggal
                mulai sewa belum tiba atau belum ada
                data penghuni yang dapat ditampilkan.
              </p>
            ) : (
              <div
                style={{
                  background: "#f7f8fa",
                  borderRadius: "15px",
                  padding: "22px",
                  textAlign: "center",
                }}
              >
                <p
                  style={{
                    color: "#64748b",
                    margin: 0,
                    lineHeight: 1.7,
                  }}
                >
                  Kamar ini belum memiliki penghuni.
                  Informasi penghuni akan muncul setelah
                  ada penyewaan yang aktif.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              style={{
                ...primaryButtonStyle,
                width: "100%",
                marginTop: "23px",
              }}
            >
              Kembali ke Daftar Kamar
            </button>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 3: DAFTAR TAGIHAN
      ===================================== */}

      {tagihanOpen && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setTagihanOpen(false);
              setSelectedBill(null);
            }
          }}
        >
          <section
            style={{
              ...panelStyle,
              maxWidth: "850px",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tagihan-title"
          >
            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  KEUANGAN KOST
                </span>

                <h2
                  id="tagihan-title"
                  style={titleStyle}
                >
                  Daftar Tagihan
                </h2>

                <p style={smallTextStyle}>
                  Pantau tagihan yang belum dibayar dan
                  pembayaran yang memerlukan verifikasi.
                </p>
              </div>

              <button
                type="button"
                style={closeStyle}
                onClick={() => {
                  setTagihanOpen(false);
                  setSelectedBill(null);
                }}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div style={bodyStyle}>
              {/* RINGKASAN TAGIHAN */}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "14px",
                  marginBottom: "25px",
                }}
              >
                <div
                  style={{
                    background: "#fff",
                    padding: "17px",
                    borderRadius: "15px",
                  }}
                >
                  <span
                    style={{
                      color: "#d52b2b",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    BELUM BAYAR
                  </span>

                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "27px",
                      margin: "8px 0 0",
                    }}
                  >
                    {jumlahBelumBayar}
                  </h3>

                  <span style={smallTextStyle}>
                    Tagihan belum dibayar
                  </span>
                </div>

                <div
                  style={{
                    background: "#fff",
                    padding: "17px",
                    borderRadius: "15px",
                  }}
                >
                  <span
                    style={{
                      color: "#b7791f",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    MENUNGGU VERIFIKASI
                  </span>

                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "27px",
                      margin: "8px 0 0",
                    }}
                  >
                    {jumlahMenunggu}
                  </h3>

                  <span style={smallTextStyle}>
                    Pembayaran perlu diperiksa
                  </span>
                </div>
              </div>

              {/* DAFTAR BELUM BAYAR */}

              <section style={{ marginBottom: "28px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "13px",
                  }}
                >
                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "17px",
                      margin: 0,
                    }}
                  >
                    Belum Bayar
                  </h3>

                  <span
                    style={{
                      color: "#d52b2b",
                      background: "#ffe8e6",
                      borderRadius: "20px",
                      padding: "5px 11px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {daftarBelumBayar.length} Tagihan
                  </span>
                </div>

                {daftarBelumBayar.length === 0 ? (
                  <div
                    style={{
                      padding: "19px",
                      borderRadius: "13px",
                      background: "#fff",
                      color: "#8490a0",
                      fontSize: "13px",
                      textAlign: "center",
                    }}
                  >
                    Tidak ada kamar dengan tagihan belum bayar.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {daftarBelumBayar.map((item) => (
                      <article
                        key={item.id_tagihan}
                        style={{
                          background: "#fff",
                          borderRadius: "14px",
                          padding: "16px 18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "15px",
                          border: "1px solid #f0e5dc",
                        }}
                      >
                        <div>
                          <strong
                            style={{
                              display: "block",
                              color: "#082b50",
                              fontSize: "16px",
                            }}
                          >
                            Kamar {item.nomor_kamar}
                          </strong>

                          <span
                            style={{
                              color: "#d52b2b",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            Belum Bayar
                          </span>

                          <p
                            style={{
                              margin: "5px 0 0",
                              fontSize: "12px",
                              color: "#788697",
                            }}
                          >
                            {item.nama_penghuni || "Nama belum tersedia"}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <strong
                            style={{
                              color: "#d52b2b",
                              fontSize: "13px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatRupiah(item.nominal)}
                          </strong>

                          <button
                            type="button"
                            onClick={() => setSelectedBill(item)}
                            aria-label={`Detail tagihan kamar ${item.nomor_kamar}`}
                            style={{
                              border: "none",
                              background: "#f5eadf",
                              color: "#082b50",
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              fontSize: "24px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* DAFTAR MENUNGGU VERIFIKASI */}

              <section>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "13px",
                  }}
                >
                  <h3
                    style={{
                      color: "#082b50",
                      fontSize: "17px",
                      margin: 0,
                    }}
                  >
                    Menunggu Verifikasi
                  </h3>

                  <span
                    style={{
                      color: "#a76b13",
                      background: "#fff1d9",
                      borderRadius: "20px",
                      padding: "5px 11px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {daftarMenungguVerifikasi.length} Tagihan
                  </span>
                </div>

                {daftarMenungguVerifikasi.length === 0 ? (
                  <div
                    style={{
                      padding: "19px",
                      borderRadius: "13px",
                      background: "#fff",
                      color: "#8490a0",
                      fontSize: "13px",
                      textAlign: "center",
                    }}
                  >
                    Tidak ada pembayaran yang menunggu verifikasi.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {daftarMenungguVerifikasi.map((item) => (
                      <article
                        key={item.id_tagihan}
                        style={{
                          background: "#fff",
                          borderRadius: "14px",
                          padding: "16px 18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "15px",
                          border: "1px solid #f0e5dc",
                        }}
                      >
                        <div>
                          <strong
                            style={{
                              display: "block",
                              color: "#082b50",
                              fontSize: "16px",
                            }}
                          >
                            Kamar {item.nomor_kamar}
                          </strong>

                          <span
                            style={{
                              color: "#a76b13",
                              fontSize: "12px",
                              fontWeight: 600,
                            }}
                          >
                            Menunggu Verifikasi
                          </span>

                          <p
                            style={{
                              margin: "5px 0 0",
                              fontSize: "12px",
                              color: "#788697",
                            }}
                          >
                            {item.nama_penghuni || "Nama belum tersedia"}
                          </p>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                          }}
                        >
                          <strong
                            style={{
                              color: "#a76b13",
                              fontSize: "13px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatRupiah(item.nominal)}
                          </strong>

                          <button
                            type="button"
                            onClick={() => setSelectedBill(item)}
                            aria-label={`Detail pembayaran kamar ${item.nomor_kamar}`}
                            style={{
                              border: "none",
                              background: "#f5eadf",
                              color: "#082b50",
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              fontSize: "24px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div style={footerStyle}>
              <button
                type="button"
                style={secondaryButtonStyle}
                onClick={() => setTagihanOpen(false)}
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 4: DETAIL TAGIHAN LANJUTAN
      ===================================== */}

      {selectedBill !== null && (
        <div
          style={{
            ...overlayStyle,
            zIndex: 1100,
            background: "rgba(8, 25, 43, .58)",
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedBill(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-tagihan-title"
            style={{
              width: "100%",
              maxWidth: "430px",
              background: "#fff",
              borderRadius: "23px",
              padding: "27px",
              boxShadow: "0 25px 70px rgba(0,0,0,.25)",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedBill(null)}
              style={{
                ...closeStyle,
                position: "absolute",
                top: "17px",
                right: "17px",
                background: "#eaeaea",
                width: "36px",
                height: "36px",
              }}
              aria-label="Tutup detail tagihan"
            >
              ×
            </button>

            <span style={eyebrowStyle}>
              RINCIAN KEUANGAN
            </span>

            <h2
              id="detail-tagihan-title"
              style={{
                ...titleStyle,
                marginTop: "10px",
              }}
            >
              Kamar {selectedBill.nomor_kamar}
            </h2>

            <p
              style={{
                color:
                  selectedBill.status_tagihan === "belum_bayar"
                    ? "#d52b2b"
                    : "#a76b13",
                fontSize: "13px",
                fontWeight: 700,
                marginBottom: "20px",
              }}
            >
              {selectedBill.status_tagihan === "belum_bayar"
                ? "Belum Bayar"
                : "Menunggu Verifikasi"}
            </p>

            {/* NOMINAL */}

            <div
              style={{
                background: "#f7ebdf",
                borderRadius: "15px",
                padding: "20px",
                marginBottom: "20px",
              }}
            >
              <span
                style={{
                  color: "#64748b",
                  fontSize: "12px",
                }}
              >
                Total Tagihan
              </span>

              <h2
                style={{
                  color: "#d52b2b",
                  fontSize: "27px",
                  fontWeight: 800,
                  margin: "8px 0 0",
                }}
              >
                {formatRupiah(selectedBill.nominal)}
              </h2>
            </div>

            {/* INFORMASI PENGHUNI */}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              {[
                [
                  "Nama Penghuni",
                  selectedBill.nama_penghuni,
                ],
                [
                  "Nomor Telepon",
                  selectedBill.no_telp,
                ],
                [
                  "Email",
                  selectedBill.gmail,
                ],
                [
                  "Tipe Kamar",
                  selectedBill.tipe,
                ],
                [
                  "Periode Mulai",
                  selectedBill.periode_mulai,
                ],
                [
                  "Periode Selesai",
                  selectedBill.periode_selesai,
                ],
                [
                  "Jatuh Tempo",
                  selectedBill.tanggal_jatuh_tempo,
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    paddingBottom: "11px",
                    borderBottom: "1px solid #ededed",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      color: "#8994a2",
                      marginBottom: "5px",
                    }}
                  >
                    {label}
                  </span>

                  <strong
                    style={{
                      display: "block",
                      fontSize: "14px",
                      color: "#082b50",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {value || "—"}
                  </strong>
                </div>
              ))}
            </div>

            {selectedBill.no_telp && (
              <a
                href={`https://wa.me/${String(
                  selectedBill.no_telp
                ).replace(/\D/g, "").replace(/^0/, "62")}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  textDecoration: "none",
                  background: "#e6f7ed",
                  color: "#138348",
                  padding: "13px",
                  borderRadius: "12px",
                  fontWeight: 700,
                  marginTop: "20px",
                }}
              >
                Hubungi Penghuni
              </a>
            )}

            <button
              type="button"
              onClick={() => setSelectedBill(null)}
              style={{
                ...primaryButtonStyle,
                width: "100%",
                marginTop: "12px",
              }}
            >
              Kembali ke Daftar Tagihan
            </button>
          </section>
        </div>
      )}

      {/* =====================================
          MODAL 5: EDIT TIPE KAMAR
      ===================================== */}

      {editId !== null && draft && (
        <div
          style={overlayStyle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              batalEdit();
            }
          }}
        >
          <form
            onSubmit={simpanPratinjau}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-title"
            style={{
              ...panelStyle,
              maxWidth: "760px",
              background: "#fff",
            }}
          >
            {/* HEADER TETAP */}

            <div style={headerStyle}>
              <div>
                <span style={eyebrowStyle}>
                  EDIT INFORMASI
                </span>

                <h2
                  id="edit-title"
                  style={titleStyle}
                >
                  Edit Tipe Kamar
                </h2>

                <p style={smallTextStyle}>
                  Perbarui informasi tipe kamar Kost Aulia.
                </p>
              </div>

              <button
                type="button"
                onClick={batalEdit}
                style={closeStyle}
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            {/* FORM YANG BISA DI-SCROLL */}

            <div style={bodyStyle}>
              <label style={fieldStyle}>
                Nama Tipe Kamar

                <input
                  type="text"
                  value={draft.nama}
                  onChange={(e) =>
                    ubahDraft("nama", e.target.value)
                  }
                  maxLength={100}
                  required
                  style={inputStyle}
                />
              </label>

              <label style={fieldStyle}>
                Harga Sewa Bulanan (Rp)

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={draft.harga}
                  onChange={(e) =>
                    ubahDraft("harga", e.target.value)
                  }
                  required
                  style={inputStyle}
                />
              </label>

              <label style={fieldStyle}>
                Deskripsi Kamar

                <textarea
                  rows={4}
                  value={draft.deskripsi}
                  onChange={(e) =>
                    ubahDraft("deskripsi", e.target.value)
                  }
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                    minHeight: "110px",
                    lineHeight: 1.6,
                  }}
                />
              </label>

              {/* FOTO */}

              <div
                style={{
                  marginBottom: "25px",
                }}
              >
                <label style={fieldStyle}>
                  Foto Tipe Kamar

                  {draft.foto?.startsWith("data:") ? (
                    <img
                      src={draft.foto}
                      alt="Pratinjau foto kamar"
                      style={{
                        width: "100%",
                        height: "190px",
                        objectFit: "cover",
                        borderRadius: "13px",
                      }}
                    />
                  ) : (
                    <Image
                      src={draft.foto}
                      alt="Foto kamar"
                      width={600}
                      height={300}
                      style={{
                        width: "100%",
                        height: "190px",
                        objectFit: "cover",
                        borderRadius: "13px",
                      }}
                    />
                  )}
                </label>

                <label
                  style={{
                    display: "inline-flex",
                    padding: "11px 17px",
                    borderRadius: "10px",
                    background: "#f5eadf",
                    color: "#082b50",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Ganti Foto

                  <input
                    type="file"
                    accept="image/*"
                    onChange={pilihFotoKamar}
                    style={{ display: "none" }}
                  />
                </label>

                <p
                  style={{
                    ...smallTextStyle,
                    marginTop: "9px",
                  }}
                >
                  Format gambar maksimal 5 MB.
                </p>
              </div>

              {/* FASILITAS */}

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "15px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        color: "#082b50",
                        fontSize: "17px",
                        margin: 0,
                      }}
                    >
                      Fasilitas Kamar
                    </h3>

                    <p
                      style={{
                        ...smallTextStyle,
                        margin: "5px 0 0",
                      }}
                    >
                      Tambahkan atau hapus fasilitas kamar.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={tambahFasilitas}
                    style={{
                      border: "none",
                      borderRadius: "10px",
                      padding: "10px 13px",
                      background: "#e8f5eb",
                      color: "#247442",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    + Tambah
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {draft.fasilitas.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "9px",
                      }}
                    >
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          ubahFasilitas(
                            index,
                            e.target.value
                          )
                        }
                        placeholder="Nama fasilitas"
                        style={inputStyle}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          hapusFasilitas(index)
                        }
                        aria-label={`Hapus fasilitas ${index + 1}`}
                        style={{
                          flexShrink: 0,
                          border: "none",
                          borderRadius: "10px",
                          padding: "12px 14px",
                          background: "#fff0ee",
                          color: "#cf3535",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* INFORMASI PRATINJAU */}

              <div
                style={{
                  background: "#fff3df",
                  color: "#987044",
                  borderRadius: "12px",
                  padding: "14px 16px",
                  marginTop: "25px",
                  fontSize: "12px",
                  lineHeight: 1.7,
                }}
              >
                <strong>Catatan:</strong> Perubahan yang
                diterapkan hanya berupa pratinjau lokal.
                Data MySQL dan beranda publik belum diperbarui.
              </div>

              {pesan && (
                <p
                  role="alert"
                  style={{
                    color: "#d52b2b",
                    fontSize: "13px",
                    marginTop: "15px",
                  }}
                >
                  {pesan}
                </p>
              )}
            </div>

            {/* FOOTER TETAP */}

            <div style={footerStyle}>
              <button
                type="button"
                onClick={batalEdit}
                style={secondaryButtonStyle}
              >
                Batal
              </button>

              <button
                type="submit"
                style={primaryButtonStyle}
              >
                Terapkan Pratinjau
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

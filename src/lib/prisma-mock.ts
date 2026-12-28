import bcrypt from "bcryptjs";
import type {
  KategoriKegiatan,
  Role,
  StatusAspirasi,
  StatusKegiatan,
  JenisKas,
} from "@prisma/client";

type AnyRecord = Record<string, any>;

interface MockStore {
  jabatan: AnyRecord[];
  users: AnyRecord[];
  kegiatan: AnyRecord[];
  galeri: AnyRecord[];
  aspirasi: AnyRecord[];
  dokumen: AnyRecord[];
  kasTransaksi: AnyRecord[];
  auditLog: AnyRecord[];
  seq: Record<string, number>;
}

const globalForMock = globalThis as unknown as {
  __osimMockStore?: MockStore;
};

function initStore(): MockStore {
  const adminHash = bcrypt.hashSync("admin123", 10);
  const pengurusHash = bcrypt.hashSync("osim123", 10);
  const siswaHash = bcrypt.hashSync("siswa123", 10);

  const jabatan = [
    {
      id_jabatan: 1,
      nama_jabatan: "Ketua OSIM",
      bidang: "BPH",
      deskripsi:
        "Memimpin dan mengoordinasikan seluruh program kerja serta kebijakan organisasi OSIM.",
    },
    {
      id_jabatan: 2,
      nama_jabatan: "Wakil Ketua OSIM",
      bidang: "BPH",
      deskripsi:
        "Mendampingi ketua dalam memimpin rapat, evaluasi kegiatan, dan pembinaan sekbid.",
    },
    {
      id_jabatan: 3,
      nama_jabatan: "Sekretaris",
      bidang: "BPH",
      deskripsi:
        "Mengelola administrasi, surat-menyurat, notulensi rapat, dan arsip program kerja.",
    },
    {
      id_jabatan: 4,
      nama_jabatan: "Bendahara",
      bidang: "BPH",
      deskripsi:
        "Mengatur anggaran, pencatatan kas masuk-keluar, dan laporan keuangan kegiatan.",
    },
    {
      id_jabatan: 5,
      nama_jabatan: "Koordinator Pendidikan",
      bidang: "Sekbid Pendidikan",
      deskripsi:
        "Mengembangkan kegiatan literasi, diskusi akademik, lomba keilmuan, dan bimbingan belajar siswa.",
    },
    {
      id_jabatan: 6,
      nama_jabatan: "Anggota Pendidikan",
      bidang: "Sekbid Pendidikan",
      deskripsi:
        "Membantu pelaksanaan program literasi, diskusi akademik, dan kegiatan keilmuan siswa.",
    },
    {
      id_jabatan: 7,
      nama_jabatan: "Koordinator Keamanan",
      bidang: "Sekbid Keamanan",
      deskripsi:
        "Menjaga ketertiban, kedisiplinan, serta mendukung keamanan pelaksanaan seluruh kegiatan madrasah.",
    },
    {
      id_jabatan: 8,
      nama_jabatan: "Anggota Keamanan",
      bidang: "Sekbid Keamanan",
      deskripsi:
        "Membantu menjaga ketertiban, kedisiplinan, dan kelancaran keamanan selama kegiatan madrasah.",
    },
    {
      id_jabatan: 9,
      nama_jabatan: "Koordinator Keagamaan",
      bidang: "Sekbid Keagamaan",
      deskripsi:
        "Menyelenggarakan peringatan hari besar Islam, kajian rutin, dan pembinaan ibadah siswa.",
    },
    {
      id_jabatan: 10,
      nama_jabatan: "Anggota Keagamaan",
      bidang: "Sekbid Keagamaan",
      deskripsi:
        "Membantu pelaksanaan peringatan hari besar Islam, kajian rutin, dan pembinaan ibadah siswa.",
    },
    {
      id_jabatan: 11,
      nama_jabatan: "Koordinator Humas",
      bidang: "Sekbid Humas",
      deskripsi:
        "Mengelola dokumentasi, publikasi media sosial, website OSIM, dan informasi sekolah.",
    },
    {
      id_jabatan: 12,
      nama_jabatan: "Anggota Humas",
      bidang: "Sekbid Humas",
      deskripsi:
        "Membantu dokumentasi, pengelolaan media sosial, dan penyebaran informasi kegiatan OSIM.",
    },
    {
      id_jabatan: 13,
      nama_jabatan: "Koordinator Olahraga",
      bidang: "Sekbid Olahraga",
      deskripsi:
        "Mengoordinasikan class meeting, kegiatan olahraga rutin, dan pengembangan minat bakat atletik siswa.",
    },
    {
      id_jabatan: 14,
      nama_jabatan: "Anggota Olahraga",
      bidang: "Sekbid Olahraga",
      deskripsi:
        "Membantu penyelenggaraan class meeting, latihan olahraga rutin, dan lomba minat bakat.",
    },
  ];

  const now = new Date();
  const makeUser = (
    id_user: number,
    id_jabatan: number | null,
    nama: string,
    username: string,
    password: string,
    kelas: string | null,
    role: Role
  ) => ({
    id_user,
    id_jabatan,
    nama,
    username,
    password,
    kelas,
    periode: "2026/2027",
    foto_profil: null as string | null,
    role,
    created_at: now,
    updated_at: now,
  });

  const users = [
    makeUser(1, null, "Ustadz Ahmad Fauzi", "admin", adminHash, null, "admin"),
    makeUser(2, 1, "Muhammad Rayhan Pratama", "ketua_osim", pengurusHash, "XI IPA 1", "pengurus"),
    makeUser(3, 2, "Nadia Rahmawati", "wakil_osim", pengurusHash, "XI IPS 1", "pengurus"),
    makeUser(4, 3, "Aisyah Putri Lestari", "sekretaris", pengurusHash, "XI IPA 2", "pengurus"),
    makeUser(5, 4, "Fajar Hidayatullah", "bendahara", pengurusHash, "XI IPS 2", "pengurus"),
    makeUser(6, 5, "Rina Wulandari", "pendidikan", pengurusHash, "XI IPA 2", "pengurus"),
    makeUser(7, 7, "Farhan Akbar", "keamanan", pengurusHash, "XI IPS 1", "pengurus"),
    makeUser(8, 9, "Siti Khadijah", "agama", pengurusHash, "XI Keagamaan", "pengurus"),
    makeUser(9, 11, "Rizky Maulana", "humas", pengurusHash, "X IPA 1", "pengurus"),
    makeUser(10, 13, "Dimas Arya Saputra", "olahraga", pengurusHash, "X IPS 1", "pengurus"),
    makeUser(11, null, "Zahra Amalia", "siswa1", siswaHash, "X IPA 2", "siswa"),
    makeUser(12, null, "Bagas Kurniawan", "siswa2", siswaHash, "XI IPA 3", "siswa"),
  ];

  const kegiatan = [
    {
      id_kegiatan: 1,
      id_user: 8,
      judul: "Peringatan Maulid Nabi Muhammad SAW 1448 H",
      isi: "Dalam rangka memperingati Maulid Nabi Muhammad SAW, OSIM mengadakan pengajian akbar, penampilan hadrah madrasah, serta lomba adzan dan kaligrafi antar kelas.\n\nSeluruh siswa diimbau mengenakan busana muslim/muslimah rapi dan hadir tepat waktu pukul 07.30 WIB di lapangan utama madrasah. Semoga kegiatan ini mempererat ukhuwah dan menumbuhkan kecintaan kepada Rasulullah SAW.",
      tanggal_kegiatan: new Date("2026-10-15T00:00:00.000Z"),
      kategori_kegiatan: "publik" as KategoriKegiatan,
      lokasi: "Lapangan Utama Madrasah",
      thumbnail: "/images/kegiatan-maulid.svg",
      status: "published" as StatusKegiatan,
      created_at: new Date("2026-10-01T08:00:00.000Z"),
      updated_at: new Date("2026-10-01T08:00:00.000Z"),
    },
    {
      id_kegiatan: 2,
      id_user: 9,
      judul: "Class Meeting & Pentas Seni Akhir Semester",
      isi: "Ajang tahunan untuk menyalurkan bakat olahraga, seni, dan kreativitas seluruh siswa setelah menempuh penilaian akhir semester.\n\nCabang perlombaan meliputi futsal antar kelas, voli, cerdas cermat Islami, baca puisi, dan acoustic showcase. Pendaftaran dilakukan melalui ketua kelas masing-masing kepada panitia Sekbid Olahraga.",
      tanggal_kegiatan: new Date("2026-12-18T00:00:00.000Z"),
      kategori_kegiatan: "publik" as KategoriKegiatan,
      lokasi: "GOR & Aula Madrasah",
      thumbnail: "/images/kegiatan-classmeeting.svg",
      status: "published" as StatusKegiatan,
      created_at: new Date("2026-12-01T09:00:00.000Z"),
      updated_at: new Date("2026-12-01T09:00:00.000Z"),
    },
    {
      id_kegiatan: 3,
      id_user: 2,
      judul: "Bakti Sosial & Santunan Anak Yatim",
      isi: "OSIM mengajak seluruh warga madrasah berbagi kebahagiaan melalui penggalangan dana dan paket sembako untuk panti asuhan di sekitar lingkungan madrasah.\n\nPenyaluran bantuan dilaksanakan secara langsung oleh perwakilan pengurus OSIM dan pembina sebagai bentuk kepedulian sosial pelajar madrasah.",
      tanggal_kegiatan: new Date("2026-09-20T00:00:00.000Z"),
      kategori_kegiatan: "publik" as KategoriKegiatan,
      lokasi: "Aula Madrasah & Panti Asuhan Al-Ikhlas",
      thumbnail: "/images/kegiatan-baksos.svg",
      status: "selesai" as StatusKegiatan,
      created_at: new Date("2026-09-10T08:00:00.000Z"),
      updated_at: new Date("2026-09-21T08:00:00.000Z"),
    },
    {
      id_kegiatan: 4,
      id_user: 4,
      judul: "Rapat Kerja Internal & Evaluasi Proker Triwulan",
      isi: "Agenda khusus pengurus OSIM dan Pembina untuk mengevaluasi realisasi anggaran triwulan berjalan, menyusun rundown kegiatan semester genap, dan membahas hasil rekapitulasi aspirasi siswa.\n\nHarap setiap koordinator sekbid membawa laporan progres dalam bentuk cetak maupun digital.",
      tanggal_kegiatan: new Date("2026-12-28T00:00:00.000Z"),
      kategori_kegiatan: "osim" as KategoriKegiatan,
      lokasi: "Ruang Sekretariat OSIM",
      thumbnail: "/images/kegiatan-rapat.svg",
      status: "published" as StatusKegiatan,
      created_at: new Date("2026-12-15T10:00:00.000Z"),
      updated_at: new Date("2026-12-15T10:00:00.000Z"),
    },
    {
      id_kegiatan: 5,
      id_user: 3,
      judul: "Draft Persiapan Masa Ta'aruf Siswa Madrasah (MATSAMA)",
      isi: "Konsep awal susunan panitia, tema, dan materi pengenalan lingkungan madrasah untuk tahun ajaran mendatang. Belum dipublikasikan ke siswa.",
      tanggal_kegiatan: new Date("2027-07-14T00:00:00.000Z"),
      kategori_kegiatan: "publik" as KategoriKegiatan,
      lokasi: "Aula & Ruang Kelas",
      thumbnail: "/images/kegiatan-matsama.svg",
      status: "draft" as StatusKegiatan,
      created_at: new Date("2026-12-10T10:00:00.000Z"),
      updated_at: new Date("2026-12-10T10:00:00.000Z"),
    },
  ];

  const galeri = [
    {
      id_galeri: 1,
      id_kegiatan: 1,
      id_user: 9,
      judul: "Penampilan Hadrah Pembukaan Maulid Nabi",
      foto: "/images/kegiatan-maulid.svg",
      created_at: new Date("2026-10-16T08:00:00.000Z"),
    },
    {
      id_galeri: 2,
      id_kegiatan: 1,
      id_user: 9,
      judul: "Suasana Pengajian Akbar di Lapangan",
      foto: "/images/galeri-pengajian.svg",
      created_at: new Date("2026-10-16T08:30:00.000Z"),
    },
    {
      id_galeri: 3,
      id_kegiatan: 2,
      id_user: 9,
      judul: "Final Futsal Antar Kelas Class Meeting",
      foto: "/images/kegiatan-classmeeting.svg",
      created_at: new Date("2026-12-19T08:00:00.000Z"),
    },
    {
      id_galeri: 4,
      id_kegiatan: 3,
      id_user: 2,
      judul: "Penyerahan Paket Sembako Bakti Sosial",
      foto: "/images/kegiatan-baksos.svg",
      created_at: new Date("2026-09-21T08:00:00.000Z"),
    },
    {
      id_galeri: 5,
      id_kegiatan: null,
      id_user: 9,
      judul: "Pelantikan Pengurus OSIM Periode 2026/2027",
      foto: "/images/galeri-pelantikan.svg",
      created_at: new Date("2026-08-18T08:00:00.000Z"),
    },
    {
      id_galeri: 6,
      id_kegiatan: null,
      id_user: 1,
      judul: "Foto Bersama Keluarga Besar OSIM Madrasah",
      foto: "/images/galeri-kebersamaan.svg",
      created_at: new Date("2026-08-20T08:00:00.000Z"),
    },
  ];

  const aspirasi = [
    {
      id_aspirasi: 1,
      id_user: 11,
      kode_lacak: "ASP-2026-A1B2C3",
      nama_pengirim: "Zahra Amalia",
      kelas_pengirim: "X IPA 2",
      judul: "Penambahan Rak Buku & Stop Kontak di Perpustakaan",
      pesan:
        "Mohon pertimbangannya untuk menambah stop kontak dan sudut baca yang lebih nyaman agar siswa bisa belajar kelompok dengan laptop sepulang sekolah.",
      status: "selesai" as StatusAspirasi,
      tanggapan:
        "Terima kasih atas masukannya, Zahra! Usulan sudah kami sampaikan ke pihak sarana prasarana dan 2 unit meja baca dengan colokan listrik telah ditambahkan di sisi timur perpustakaan.",
      ditanggapi_oleh: 2,
      tanggal_tanggapan: new Date("2026-11-10T09:30:00.000Z"),
      created_at: new Date("2026-11-05T08:00:00.000Z"),
    },
    {
      id_aspirasi: 2,
      id_user: 11,
      kode_lacak: "ASP-2026-D4E5F6",
      nama_pengirim: "Zahra Amalia",
      kelas_pengirim: "X IPA 2",
      judul: "Usulan Lomba Desain Poster Digital di Class Meeting",
      pesan:
        "Bagaimana kalau di class meeting tahun ini ditambahkan cabang lomba poster digital Islami supaya siswa yang hobi desain grafis juga bisa ikut berpartisipasi?",
      status: "diproses" as StatusAspirasi,
      tanggapan:
        "Ide yang sangat bagus! Saat ini Sekbid Humas sedang berkoordinasi dengan panitia Olahraga untuk menyiapkan juknis lomba poster digital.",
      ditanggapi_oleh: 9,
      tanggal_tanggapan: new Date("2026-12-02T14:15:00.000Z"),
      created_at: new Date("2026-11-28T09:00:00.000Z"),
    },
    {
      id_aspirasi: 3,
      id_user: 12,
      kode_lacak: "ASP-2026-112233",
      nama_pengirim: "Bagas Kurniawan",
      kelas_pengirim: "XI IPA 3",
      judul: "Perbaikan Keran Wudhu Putra Sebelah Kanan",
      pesan:
        "Beberapa keran di area wudhu putra sebelah kanan bocor dan alirannya kurang lancar terutama saat jam shalat dzuhur berjamaah.",
      status: "menunggu" as StatusAspirasi,
      tanggapan: null,
      ditanggapi_oleh: null,
      tanggal_tanggapan: null,
      created_at: new Date("2026-12-20T07:30:00.000Z"),
    },
    {
      id_aspirasi: 4,
      id_user: 12,
      kode_lacak: "ASP-2026-778899",
      nama_pengirim: "Bagas Kurniawan",
      kelas_pengirim: "XI IPA 3",
      judul: "Perpanjangan Jam Pulang Hari Jumat",
      pesan:
        "Mengusulkan kegiatan ekstrakurikuler di hari Jumat diperpanjang sampai jam 17.30 WIB.",
      status: "ditolak" as StatusAspirasi,
      tanggapan:
        "Mohon maaf, usulan ini belum dapat disetujui karena mempertimbangkan keamanan perjalanan pulang siswa serta jadwal kegiatan madrasah yang berakhir pukul 16.30 WIB.",
      ditanggapi_oleh: 1,
      tanggal_tanggapan: new Date("2026-11-21T10:00:00.000Z"),
      created_at: new Date("2026-11-18T11:00:00.000Z"),
    },
  ];

  const kasTransaksi = [
    {
      id_kas: 1,
      id_user: 5,
      jenis: "masuk" as JenisKas,
      tanggal: new Date("2026-09-01T00:00:00.000Z"),
      keterangan: "Iuran Kas Pengurus Periode 2026/2027",
      kategori: "Iuran",
      nominal: 1500000,
      created_at: new Date("2026-09-01T08:00:00.000Z"),
    },
    {
      id_kas: 2,
      id_user: 5,
      jenis: "keluar" as JenisKas,
      tanggal: new Date("2026-09-18T00:00:00.000Z"),
      keterangan: "Paket Sembako Bakti Sosial",
      kategori: "Kegiatan",
      nominal: 650000,
      created_at: new Date("2026-09-18T08:00:00.000Z"),
    },
    {
      id_kas: 3,
      id_user: 5,
      jenis: "masuk" as JenisKas,
      tanggal: new Date("2026-10-10T00:00:00.000Z"),
      keterangan: "Dana Bantuan Kegiatan Maulid dari Madrasah",
      kategori: "Bantuan",
      nominal: 1200000,
      created_at: new Date("2026-10-10T08:00:00.000Z"),
    },
    {
      id_kas: 4,
      id_user: 5,
      jenis: "keluar" as JenisKas,
      tanggal: new Date("2026-10-14T00:00:00.000Z"),
      keterangan: "Konsumsi & Dekorasi Maulid Nabi",
      kategori: "Kegiatan",
      nominal: 820000,
      created_at: new Date("2026-10-14T08:00:00.000Z"),
    },
  ];

  const auditLog = [
    {
      id_log: 1,
      id_user: 1,
      nama_user: "Ustadz Ahmad Fauzi",
      role_user: "admin",
      aksi: "tambah",
      modul: "kegiatan",
      deskripsi: "Data awal portal OSIM MAKN Ende dimuat dalam mode preview lokal.",
      created_at: now,
    },
  ];

  return {
    jabatan,
    users,
    kegiatan,
    galeri,
    aspirasi,
    dokumen: [],
    kasTransaksi,
    auditLog,
    seq: {
      jabatan: jabatan.length + 1,
      users: users.length + 1,
      kegiatan: kegiatan.length + 1,
      galeri: galeri.length + 1,
      aspirasi: aspirasi.length + 1,
      dokumen: 1,
      kasTransaksi: kasTransaksi.length + 1,
      auditLog: auditLog.length + 1,
    },
  };
}

function getStore(): MockStore {
  if (!globalForMock.__osimMockStore) {
    globalForMock.__osimMockStore = initStore();
  }
  return globalForMock.__osimMockStore;
}

function matchCondition(value: any, cond: any): boolean {
  if (cond === undefined) return true;
  if (cond === null) return value === null || value === undefined;
  if (cond instanceof Date) {
    const t = value instanceof Date ? value.getTime() : new Date(value).getTime();
    return t === cond.getTime();
  }
  if (typeof cond !== "object") {
    return value === cond;
  }
  if ("equals" in cond) {
    if (cond.mode === "insensitive" && typeof value === "string" && typeof cond.equals === "string") {
      return value.toLowerCase() === cond.equals.toLowerCase();
    }
    return value === cond.equals;
  }
  if ("not" in cond) {
    return !matchCondition(value, cond.not);
  }
  if ("in" in cond && Array.isArray(cond.in)) {
    return cond.in.includes(value);
  }
  if ("contains" in cond && typeof cond.contains === "string") {
    if (typeof value !== "string") return false;
    if (cond.mode === "insensitive") {
      return value.toLowerCase().includes(cond.contains.toLowerCase());
    }
    return value.includes(cond.contains);
  }
  // Nested relation object match
  if (value && typeof value === "object") {
    return matchWhere(value, cond);
  }
  return false;
}

function matchWhere(row: AnyRecord, where?: AnyRecord, resolveRel?: (row: AnyRecord, key: string) => any): boolean {
  if (!where) return true;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === "AND") {
      const list = Array.isArray(cond) ? cond : [cond];
      if (!list.every((c) => matchWhere(row, c, resolveRel))) return false;
      continue;
    }
    if (key === "OR") {
      const list = Array.isArray(cond) ? cond : [cond];
      if (!list.some((c) => matchWhere(row, c, resolveRel))) return false;
      continue;
    }
    if (key === "NOT") {
      const list = Array.isArray(cond) ? cond : [cond];
      if (list.some((c) => matchWhere(row, c, resolveRel))) return false;
      continue;
    }
    const relVal = resolveRel ? resolveRel(row, key) : undefined;
    const val = relVal !== undefined ? relVal : row[key];
    if (!matchCondition(val, cond)) return false;
  }
  return true;
}

function getNestedValue(row: AnyRecord, path: string[], resolveRel: (row: AnyRecord, key: string) => any): any {
  let curr: any = row;
  for (const part of path) {
    if (curr === null || curr === undefined) return undefined;
    const rel = resolveRel(curr, part);
    curr = rel !== undefined ? rel : curr[part];
  }
  return curr;
}

function flattenOrderBy(orderBy: any): Array<{ path: string[]; dir: "asc" | "desc" }> {
  if (!orderBy) return [];
  const items = Array.isArray(orderBy) ? orderBy : [orderBy];
  const result: Array<{ path: string[]; dir: "asc" | "desc" }> = [];
  for (const item of items) {
    const walk = (obj: AnyRecord, prefix: string[]) => {
      for (const [k, v] of Object.entries(obj)) {
        if (v === "asc" || v === "desc") {
          result.push({ path: [...prefix, k], dir: v });
        } else if (v && typeof v === "object") {
          walk(v, [...prefix, k]);
        }
      }
    };
    walk(item, []);
  }
  return result;
}

function sortRows(rows: AnyRecord[], orderBy: any, resolveRel: (row: AnyRecord, key: string) => any): AnyRecord[] {
  const rules = flattenOrderBy(orderBy);
  if (rules.length === 0) return rows;
  return [...rows].sort((a, b) => {
    for (const rule of rules) {
      const va = getNestedValue(a, rule.path, resolveRel);
      const vb = getNestedValue(b, rule.path, resolveRel);
      let cmp = 0;
      if (va === vb) cmp = 0;
      else if (va === null || va === undefined) cmp = 1;
      else if (vb === null || vb === undefined) cmp = -1;
      else if (va instanceof Date && vb instanceof Date) cmp = va.getTime() - vb.getTime();
      else if (typeof va === "number" && typeof vb === "number") cmp = va - vb;
      else cmp = String(va).localeCompare(String(vb));
      if (cmp !== 0) return rule.dir === "asc" ? cmp : -cmp;
    }
    return 0;
  });
}

function projectRow(
  row: AnyRecord | null,
  args: AnyRecord | undefined,
  resolveRel: (row: AnyRecord, key: string) => any
): AnyRecord | null {
  if (!row) return null;
  const select = args?.select;
  const include = args?.include;
  if (!select && !include) return { ...row };

  if (select) {
    const out: AnyRecord = {};
    for (const [k, v] of Object.entries(select)) {
      if (!v) continue;
      if (k === "_count" && typeof v === "object" && (v as AnyRecord).select) {
        out._count = {};
        for (const ck of Object.keys((v as AnyRecord).select)) {
          const relVal = resolveRel(row, ck);
          out._count[ck] = Array.isArray(relVal) ? relVal.length : 0;
        }
        continue;
      }
      const relVal = resolveRel(row, k);
      if (relVal !== undefined) {
        if (Array.isArray(relVal)) {
          out[k] = typeof v === "object" ? relVal.map((r) => projectRow(r, v as AnyRecord, resolveRel)) : relVal;
        } else if (relVal === null) {
          out[k] = null;
        } else {
          out[k] = typeof v === "object" ? projectRow(relVal, v as AnyRecord, resolveRel) : relVal;
        }
      } else {
        out[k] = row[k];
      }
    }
    return out;
  }

  const out: AnyRecord = { ...row };
  if (include) {
    for (const [k, v] of Object.entries(include)) {
      if (!v) continue;
      if (k === "_count" && typeof v === "object" && (v as AnyRecord).select) {
        out._count = {};
        for (const ck of Object.keys((v as AnyRecord).select)) {
          const relVal = resolveRel(row, ck);
          out._count[ck] = Array.isArray(relVal) ? relVal.length : 0;
        }
        continue;
      }
      const relVal = resolveRel(row, k);
      if (Array.isArray(relVal)) {
        const subArgs = typeof v === "object" ? (v as AnyRecord) : undefined;
        let items = relVal;
        if (subArgs?.where) items = items.filter((r) => matchWhere(r, subArgs.where, resolveRel));
        if (subArgs?.orderBy) items = sortRows(items, subArgs.orderBy, resolveRel);
        if (subArgs?.take) items = items.slice(0, subArgs.take);
        out[k] = items.map((r) => projectRow(r, subArgs, resolveRel));
      } else if (relVal === null) {
        out[k] = null;
      } else if (relVal !== undefined) {
        out[k] = typeof v === "object" ? projectRow(relVal, v as AnyRecord, resolveRel) : relVal;
      }
    }
  }
  return out;
}

function applyDistinct(rows: AnyRecord[], distinct?: string | string[]): AnyRecord[] {
  if (!distinct) return rows;
  const fields = Array.isArray(distinct) ? distinct : [distinct];
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = fields.map((f) => String(row[f])).join("::");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function resolveRelation(store: MockStore, row: AnyRecord, key: string): any {
  if (key === "jabatan" && "id_jabatan" in row && !("nama_jabatan" in row)) {
    return row.id_jabatan ? store.jabatan.find((j) => j.id_jabatan === row.id_jabatan) ?? null : null;
  }
  if (key === "users" && "nama_jabatan" in row) {
    return store.users.filter((u) => u.id_jabatan === row.id_jabatan);
  }
  if (key === "user" && "id_user" in row && !("username" in row)) {
    return store.users.find((u) => u.id_user === row.id_user) ?? null;
  }
  if (key === "pengirim" && "kode_lacak" in row) {
    return row.id_user ? store.users.find((u) => u.id_user === row.id_user) ?? null : null;
  }
  if (key === "penanggap" && "kode_lacak" in row) {
    return row.ditanggapi_oleh
      ? store.users.find((u) => u.id_user === row.ditanggapi_oleh) ?? null
      : null;
  }
  if (key === "kegiatan" && "id_galeri" in row) {
    return row.id_kegiatan
      ? store.kegiatan.find((k) => k.id_kegiatan === row.id_kegiatan) ?? null
      : null;
  }
  if (key === "kegiatan" && "username" in row) {
    return store.kegiatan.filter((k) => k.id_user === row.id_user);
  }
  if (key === "galeri" && "tanggal_kegiatan" in row) {
    return store.galeri.filter((g) => g.id_kegiatan === row.id_kegiatan);
  }
  return undefined;
}

function applyRelationInput(data: AnyRecord, out: AnyRecord) {
  for (const [k, v] of Object.entries(data)) {
    if (k === "jabatan" && v && typeof v === "object") {
      if ("disconnect" in v) out.id_jabatan = null;
      else if ("connect" in v && v.connect?.id_jabatan) out.id_jabatan = v.connect.id_jabatan;
    } else if (k === "user" && v && typeof v === "object" && "connect" in v) {
      out.id_user = v.connect.id_user;
    } else if (k === "kegiatan" && v && typeof v === "object") {
      if ("disconnect" in v) out.id_kegiatan = null;
      else if ("connect" in v && v.connect?.id_kegiatan) out.id_kegiatan = v.connect.id_kegiatan;
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
}

export function createMockPrisma() {
  const store = getStore();
  const rel = (row: AnyRecord, key: string) => resolveRelation(store, row, key);

  const makeModel = (tableName: keyof Omit<MockStore, "seq">, idField: string, defaults: () => AnyRecord) => ({
    findMany: async (args?: AnyRecord) => {
      let rows = store[tableName].filter((r) => matchWhere(r, args?.where, rel));
      if (args?.orderBy) rows = sortRows(rows, args.orderBy, rel);
      if (args?.distinct) rows = applyDistinct(rows, args.distinct);
      if (typeof args?.take === "number") rows = rows.slice(0, args.take);
      return rows.map((r) => projectRow(r, args, rel));
    },
    findFirst: async (args?: AnyRecord) => {
      let rows = store[tableName].filter((r) => matchWhere(r, args?.where, rel));
      if (args?.orderBy) rows = sortRows(rows, args.orderBy, rel);
      return projectRow(rows[0] ?? null, args, rel);
    },
    findUnique: async (args?: AnyRecord) => {
      const row = store[tableName].find((r) => matchWhere(r, args?.where, rel)) ?? null;
      return projectRow(row, args, rel);
    },
    count: async (args?: AnyRecord) => {
      return store[tableName].filter((r) => matchWhere(r, args?.where, rel)).length;
    },
    aggregate: async (args?: AnyRecord) => {
      const rows = store[tableName].filter((r) => matchWhere(r, args?.where, rel));
      const res: AnyRecord = {};
      if (args?._sum) {
        res._sum = {};
        for (const field of Object.keys(args._sum)) {
          res._sum[field] = rows.reduce((sum, r) => sum + (Number(r[field]) || 0), 0);
        }
      }
      return res;
    },
    create: async (args: AnyRecord) => {
      const id = store.seq[tableName]++;
      const row: AnyRecord = { [idField]: id, ...defaults() };
      applyRelationInput(args.data ?? {}, row);
      store[tableName].push(row);
      return projectRow(row, args, rel);
    },
    update: async (args: AnyRecord) => {
      const row = store[tableName].find((r) => matchWhere(r, args.where, rel));
      if (!row) {
        const err = new Error(`Record not found in ${tableName}`) as Error & { code?: string };
        err.code = "P2025";
        throw err;
      }
      applyRelationInput(args.data ?? {}, row);
      if ("updated_at" in row) row.updated_at = new Date();
      return projectRow(row, args, rel);
    },
    updateMany: async (args: AnyRecord) => {
      const rows = store[tableName].filter((r) => matchWhere(r, args.where, rel));
      for (const row of rows) {
        applyRelationInput(args.data ?? {}, row);
      }
      return { count: rows.length };
    },
    delete: async (args: AnyRecord) => {
      const idx = store[tableName].findIndex((r) => matchWhere(r, args.where, rel));
      if (idx === -1) {
        const err = new Error(`Record not found in ${tableName}`) as Error & { code?: string };
        err.code = "P2025";
        throw err;
      }
      const [removed] = store[tableName].splice(idx, 1);
      return projectRow(removed, args, rel);
    },
  });

  const client: AnyRecord = {
    jabatan: makeModel("jabatan", "id_jabatan", () => ({ deskripsi: null })),
    user: makeModel("users", "id_user", () => ({
      id_jabatan: null,
      kelas: null,
      periode: "2026/2027",
      foto_profil: null,
      role: "siswa",
      created_at: new Date(),
      updated_at: new Date(),
    })),
    kegiatan: makeModel("kegiatan", "id_kegiatan", () => ({
      kategori_kegiatan: "publik",
      status: "draft",
      created_at: new Date(),
      updated_at: new Date(),
    })),
    galeri: makeModel("galeri", "id_galeri", () => ({
      id_kegiatan: null,
      created_at: new Date(),
    })),
    aspirasi: makeModel("aspirasi", "id_aspirasi", () => ({
      id_user: null,
      kode_lacak: null,
      nama_pengirim: null,
      kelas_pengirim: null,
      status: "menunggu",
      tanggapan: null,
      ditanggapi_oleh: null,
      tanggal_tanggapan: null,
      created_at: new Date(),
    })),
    dokumen: makeModel("dokumen", "id_dokumen", () => ({
      publik: true,
      created_at: new Date(),
    })),
    kasTransaksi: makeModel("kasTransaksi", "id_kas", () => ({
      created_at: new Date(),
    })),
    auditLog: makeModel("auditLog", "id_log", () => ({
      id_user: null,
      created_at: new Date(),
    })),
    $transaction: async (fn: (tx: AnyRecord) => Promise<any>) => fn(client),
    $disconnect: async () => {},
  };

  return client;
}

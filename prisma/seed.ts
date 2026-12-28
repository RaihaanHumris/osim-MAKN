import { PrismaClient, Role, KategoriKegiatan, StatusKegiatan, StatusAspirasi } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database Website OSIM...");

  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log("Data sudah ada, melewati seed awal agar tidak duplikat.");
    return;
  }

  // 1. Seed Jabatan
  const jabatanData = [
    {
      nama_jabatan: "Ketua OSIM",
      bidang: "BPH",
      deskripsi: "Memimpin dan mengoordinasikan seluruh program kerja serta kebijakan organisasi OSIM.",
    },
    {
      nama_jabatan: "Wakil Ketua OSIM",
      bidang: "BPH",
      deskripsi: "Mendampingi ketua dalam memimpin rapat, evaluasi kegiatan, dan pembinaan sekbid.",
    },
    {
      nama_jabatan: "Sekretaris",
      bidang: "BPH",
      deskripsi: "Mengelola administrasi, surat-menyurat, notulensi rapat, dan arsip program kerja.",
    },
    {
      nama_jabatan: "Bendahara",
      bidang: "BPH",
      deskripsi: "Mengatur anggaran, pencatatan kas masuk-keluar, dan laporan keuangan kegiatan.",
    },
    {
      nama_jabatan: "Koordinator Pendidikan",
      bidang: "Sekbid Pendidikan",
      deskripsi: "Mengembangkan kegiatan literasi, diskusi akademik, lomba keilmuan, dan bimbingan belajar siswa.",
    },
    {
      nama_jabatan: "Anggota Pendidikan",
      bidang: "Sekbid Pendidikan",
      deskripsi: "Membantu pelaksanaan program literasi, diskusi akademik, dan kegiatan keilmuan siswa.",
    },
    {
      nama_jabatan: "Koordinator Keamanan",
      bidang: "Sekbid Keamanan",
      deskripsi: "Menjaga ketertiban, kedisiplinan, serta mendukung keamanan pelaksanaan seluruh kegiatan madrasah.",
    },
    {
      nama_jabatan: "Anggota Keamanan",
      bidang: "Sekbid Keamanan",
      deskripsi: "Membantu menjaga ketertiban, kedisiplinan, dan kelancaran keamanan selama kegiatan madrasah.",
    },
    {
      nama_jabatan: "Koordinator Keagamaan",
      bidang: "Sekbid Keagamaan",
      deskripsi: "Menyelenggarakan peringatan hari besar Islam, kajian rutin, dan pembinaan ibadah siswa.",
    },
    {
      nama_jabatan: "Anggota Keagamaan",
      bidang: "Sekbid Keagamaan",
      deskripsi: "Membantu pelaksanaan peringatan hari besar Islam, kajian rutin, dan pembinaan ibadah siswa.",
    },
    {
      nama_jabatan: "Koordinator Humas",
      bidang: "Sekbid Humas",
      deskripsi: "Mengelola dokumentasi, publikasi media sosial, website OSIM, dan informasi sekolah.",
    },
    {
      nama_jabatan: "Anggota Humas",
      bidang: "Sekbid Humas",
      deskripsi: "Membantu dokumentasi, pengelolaan media sosial, dan penyebaran informasi kegiatan OSIM.",
    },
    {
      nama_jabatan: "Koordinator Olahraga",
      bidang: "Sekbid Olahraga",
      deskripsi: "Mengoordinasikan class meeting, kegiatan olahraga rutin, dan pengembangan minat bakat atletik siswa.",
    },
    {
      nama_jabatan: "Anggota Olahraga",
      bidang: "Sekbid Olahraga",
      deskripsi: "Membantu penyelenggaraan class meeting, latihan olahraga rutin, dan lomba minat bakat.",
    },
  ];

  const jabatanMap: Record<string, number> = {};
  for (const item of jabatanData) {
    const created = await prisma.jabatan.create({ data: item });
    jabatanMap[item.nama_jabatan] = created.id_jabatan;
  }

  // 2. Seed Users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const pengurusPassword = await bcrypt.hash("osim123", 10);
  const siswaPassword = await bcrypt.hash("siswa123", 10);

  const admin = await prisma.user.create({
    data: {
      nama: "Ustadz Ahmad Fauzi",
      username: "admin",
      password: adminPassword,
      kelas: null,
      role: Role.admin,
      id_jabatan: null,
    },
  });

  const ketua = await prisma.user.create({
    data: {
      nama: "Muhammad Rayhan Pratama",
      username: "ketua_osim",
      password: pengurusPassword,
      kelas: "XI IPA 1",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Ketua OSIM"],
    },
  });

  const wakil = await prisma.user.create({
    data: {
      nama: "Nadia Rahmawati",
      username: "wakil_osim",
      password: pengurusPassword,
      kelas: "XI IPS 1",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Wakil Ketua OSIM"],
    },
  });

  const sekretaris = await prisma.user.create({
    data: {
      nama: "Aisyah Putri Lestari",
      username: "sekretaris",
      password: pengurusPassword,
      kelas: "XI IPA 2",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Sekretaris"],
    },
  });

  await prisma.user.create({
    data: {
      nama: "Fajar Hidayatullah",
      username: "bendahara",
      password: pengurusPassword,
      kelas: "XI IPS 2",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Bendahara"],
    },
  });

  await prisma.user.create({
    data: {
      nama: "Rina Wulandari",
      username: "pendidikan",
      password: pengurusPassword,
      kelas: "XI IPA 2",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Koordinator Pendidikan"],
    },
  });

  await prisma.user.create({
    data: {
      nama: "Farhan Akbar",
      username: "keamanan",
      password: pengurusPassword,
      kelas: "XI IPS 1",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Koordinator Keamanan"],
    },
  });

  const agama = await prisma.user.create({
    data: {
      nama: "Siti Khadijah",
      username: "agama",
      password: pengurusPassword,
      kelas: "XI Keagamaan",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Koordinator Keagamaan"],
    },
  });

  const humas = await prisma.user.create({
    data: {
      nama: "Rizky Maulana",
      username: "humas",
      password: pengurusPassword,
      kelas: "X IPA 1",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Koordinator Humas"],
    },
  });

  await prisma.user.create({
    data: {
      nama: "Dimas Arya Saputra",
      username: "olahraga",
      password: pengurusPassword,
      kelas: "X IPS 1",
      role: Role.pengurus,
      id_jabatan: jabatanMap["Koordinator Olahraga"],
    },
  });

  const siswa1 = await prisma.user.create({
    data: {
      nama: "Zahra Amalia",
      username: "siswa1",
      password: siswaPassword,
      kelas: "X IPA 2",
      role: Role.siswa,
      id_jabatan: null,
    },
  });

  const siswa2 = await prisma.user.create({
    data: {
      nama: "Bagas Kurniawan",
      username: "siswa2",
      password: siswaPassword,
      kelas: "XI IPA 3",
      role: Role.siswa,
      id_jabatan: null,
    },
  });

  // 3. Seed Kegiatan (publik, osim, draft, selesai)
  const keg1 = await prisma.kegiatan.create({
    data: {
      id_user: agama.id_user,
      judul: "Peringatan Maulid Nabi Muhammad SAW 1448 H",
      isi: "Dalam rangka memperingati Maulid Nabi Muhammad SAW, OSIM mengadakan pengajian akbar, penampilan hadrah madrasah, serta lomba adzan dan kaligrafi antar kelas.\n\nSeluruh siswa diimbau mengenakan busana muslim/muslimah rapi dan hadir tepat waktu pukul 07.30 WIB di lapangan utama madrasah. Semoga kegiatan ini mempererat ukhuwah dan menumbuhkan kecintaan kepada Rasulullah SAW.",
      tanggal_kegiatan: new Date("2026-10-15"),
      kategori_kegiatan: KategoriKegiatan.publik,
      lokasi: "Lapangan Utama Madrasah",
      thumbnail: "/images/kegiatan-maulid.svg",
      status: StatusKegiatan.published,
    },
  });

  const keg2 = await prisma.kegiatan.create({
    data: {
      id_user: humas.id_user,
      judul: "Class Meeting & Pentas Seni Akhir Semester",
      isi: "Ajang tahunan untuk menyalurkan bakat olahraga, seni, dan kreativitas seluruh siswa setelah menempuh penilaian akhir semester.\n\nCabang perlombaan meliputi futsal antar kelas, voli, cerdas cermat Islami, baca puisi, dan acoustic showcase. Pendaftaran dilakukan melalui ketua kelas masing-masing kepada panitia Sekbid Olahraga.",
      tanggal_kegiatan: new Date("2026-12-18"),
      kategori_kegiatan: KategoriKegiatan.publik,
      lokasi: "GOR & Aula Madrasah",
      thumbnail: "/images/kegiatan-classmeeting.svg",
      status: StatusKegiatan.published,
    },
  });

  const keg3 = await prisma.kegiatan.create({
    data: {
      id_user: ketua.id_user,
      judul: "Bakti Sosial & Santunan Anak Yatim",
      isi: "OSIM mengajak seluruh warga madrasah berbagi kebahagiaan melalui penggalangan dana dan paket sembako untuk panti asuhan di sekitar lingkungan madrasah.\n\nPenyaluran bantuan dilaksanakan secara langsung oleh perwakilan pengurus OSIM dan pembina sebagai bentuk kepedulian sosial pelajar madrasah.",
      tanggal_kegiatan: new Date("2026-09-20"),
      kategori_kegiatan: KategoriKegiatan.publik,
      lokasi: "Aula Madrasah & Panti Asuhan Al-Ikhlas",
      thumbnail: "/images/kegiatan-baksos.svg",
      status: StatusKegiatan.selesai,
    },
  });

  await prisma.kegiatan.create({
    data: {
      id_user: sekretaris.id_user,
      judul: "Rapat Kerja Internal & Evaluasi Proker Triwulan",
      isi: "Agenda khusus pengurus OSIM dan Pembina untuk mengevaluasi realisasi anggaran triwulan berjalan, menyusun rundown kegiatan semester genap, dan membahas hasil rekapitulasi aspirasi siswa.\n\nHarap setiap koordinator sekbid membawa laporan progres dalam bentuk cetak maupun digital.",
      tanggal_kegiatan: new Date("2026-12-28"),
      kategori_kegiatan: KategoriKegiatan.osim,
      lokasi: "Ruang Sekretariat OSIM",
      thumbnail: "/images/kegiatan-rapat.svg",
      status: StatusKegiatan.published,
    },
  });

  await prisma.kegiatan.create({
    data: {
      id_user: wakil.id_user,
      judul: "Draft Persiapan Masa Ta'aruf Siswa Madrasah (MATSAMA)",
      isi: "Konsep awal susunan panitia, tema, dan materi pengenalan lingkungan madrasah untuk tahun ajaran mendatang. Belum dipublikasikan ke siswa.",
      tanggal_kegiatan: new Date("2027-07-14"),
      kategori_kegiatan: KategoriKegiatan.publik,
      lokasi: "Aula & Ruang Kelas",
      thumbnail: "/images/kegiatan-matsama.svg",
      status: StatusKegiatan.draft,
    },
  });

  // 4. Seed Galeri
  await prisma.galeri.createMany({
    data: [
      {
        id_kegiatan: keg1.id_kegiatan,
        id_user: humas.id_user,
        judul: "Penampilan Hadrah Pembukaan Maulid Nabi",
        foto: "/images/kegiatan-maulid.svg",
      },
      {
        id_kegiatan: keg1.id_kegiatan,
        id_user: humas.id_user,
        judul: "Suasana Pengajian Akbar di Lapangan",
        foto: "/images/galeri-pengajian.svg",
      },
      {
        id_kegiatan: keg2.id_kegiatan,
        id_user: humas.id_user,
        judul: "Final Futsal Antar Kelas Class Meeting",
        foto: "/images/kegiatan-classmeeting.svg",
      },
      {
        id_kegiatan: keg3.id_kegiatan,
        id_user: ketua.id_user,
        judul: "Penyerahan Paket Sembako Bakti Sosial",
        foto: "/images/kegiatan-baksos.svg",
      },
      {
        id_kegiatan: null,
        id_user: humas.id_user,
        judul: "Pelantikan Pengurus OSIM Periode 2026/2027",
        foto: "/images/galeri-pelantikan.svg",
      },
      {
        id_kegiatan: null,
        id_user: admin.id_user,
        judul: "Foto Bersama Keluarga Besar OSIM Madrasah",
        foto: "/images/galeri-kebersamaan.svg",
      },
    ],
  });

  // 5. Seed Aspirasi
  await prisma.aspirasi.createMany({
    data: [
      {
        id_user: siswa1.id_user,
        judul: "Penambahan Rak Buku & Stop Kontak di Perpustakaan",
        pesan: "Mohon pertimbangannya untuk menambah stop kontak dan sudut baca yang lebih nyaman agar siswa bisa belajar kelompok dengan laptop sepulang sekolah.",
        status: StatusAspirasi.selesai,
        tanggapan: "Terima kasih atas masukannya, Zahra! Usulan sudah kami sampaikan ke pihak sarana prasarana dan 2 unit meja baca dengan colokan listrik telah ditambahkan di sisi timur perpustakaan.",
        ditanggapi_oleh: ketua.id_user,
        tanggal_tanggapan: new Date("2026-11-10T09:30:00Z"),
      },
      {
        id_user: siswa1.id_user,
        judul: "Usulan Lomba Desain Poster Digital di Class Meeting",
        pesan: "Bagaimana kalau di class meeting tahun ini ditambahkan cabang lomba poster digital Islami supaya siswa yang hobi desain grafis juga bisa ikut berpartisipasi?",
        status: StatusAspirasi.diproses,
        tanggapan: "Ide yang sangat bagus! Saat ini Sekbid Humas sedang berkoordinasi dengan panitia Olahraga untuk menyiapkan juknis lomba poster digital.",
        ditanggapi_oleh: humas.id_user,
        tanggal_tanggapan: new Date("2026-12-02T14:15:00Z"),
      },
      {
        id_user: siswa2.id_user,
        judul: "Perbaikan Keran Wudhu Putra Sebelah Kanan",
        pesan: "Beberapa keran di area wudhu putra sebelah kanan bocor dan alirannya kurang lancar terutama saat jam shalat dzuhur berjamaah.",
        status: StatusAspirasi.menunggu,
        tanggapan: null,
        ditanggapi_oleh: null,
        tanggal_tanggapan: null,
      },
      {
        id_user: siswa2.id_user,
        judul: "Perpanjangan Jam Pulang Hari Jumat",
        pesan: "Mengusulkan kegiatan ekstrakurikuler di hari Jumat diperpanjang sampai jam 17.30 WIB.",
        status: StatusAspirasi.ditolak,
        tanggapan: "Mohon maaf, usulan ini belum dapat disetujui karena mempertimbangkan keamanan perjalanan pulang siswa serta jadwal kegiatan madrasah yang berakhir pukul 16.30 WIB.",
        ditanggapi_oleh: admin.id_user,
        tanggal_tanggapan: new Date("2026-11-21T10:00:00Z"),
      },
    ],
  });

  console.log("Seed selesai! Akun login demo (hanya admin & pengurus): admin/admin123, ketua_osim/osim123");
}

main()
  .catch((e) => {
    console.error("Seed gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

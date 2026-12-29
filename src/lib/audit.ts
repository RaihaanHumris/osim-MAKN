import { prisma } from "@/lib/prisma";

export type AuditAksi =
  | "tambah"
  | "ubah"
  | "hapus"
  | "tanggapi"
  | "unggah"
  | "login_sukses"
  | "login_gagal"
  | "logout"
  | "ganti_password";
export type AuditModul =
  | "auth"
  | "kegiatan"
  | "galeri"
  | "dokumen"
  | "kas"
  | "aspirasi"
  | "user"
  | "jabatan"
  | "foto_profil"
  | "portofolio";

interface LogAuditParams {
  user: { id_user: number | null; nama: string; role: string };
  aksi: AuditAksi;
  modul: AuditModul;
  deskripsi: string;
}

/**
 * Mencatat aktivitas admin/pengurus ke tabel audit_log.
 * Dibungkus try/catch agar kegagalan pencatatan tidak menggagalkan aksi utama.
 */
export async function logAudit({ user, aksi, modul, deskripsi }: LogAuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        id_user: user.id_user,
        nama_user: user.nama.slice(0, 100),
        role_user: user.role.slice(0, 20),
        aksi,
        modul,
        deskripsi: deskripsi.slice(0, 300),
      },
    });
  } catch (err) {
    console.error("Audit log error:", err);
  }
}

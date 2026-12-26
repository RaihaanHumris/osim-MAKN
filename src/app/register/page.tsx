import { redirect } from "next/navigation";

// Hanya role admin & pengurus yang dapat login; registrasi publik dinonaktifkan.
export default function RegisterPage() {
  redirect("/login");
}

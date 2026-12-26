import { NextResponse } from "next/server";

// Registrasi publik dinonaktifkan: hanya role admin & pengurus yang dapat login.
export async function POST() {
  return NextResponse.json(
    {
      error:
        "Registrasi publik dinonaktifkan. Akun Pengurus dan Admin hanya dibuat oleh Admin melalui Dashboard.",
    },
    { status: 403 }
  );
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OSIM MAKN Ende",
    short_name: "OSIM MAKN",
    description:
      "Portal resmi Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#065F46",
    icons: [
      {
        src: "/images/logo-osim.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
  };
}

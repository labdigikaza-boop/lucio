import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lucio Loan Financial",
    short_name: "Lucio Loan",
    description:
      "Solutions de financement transparentes et multilingues — Lucio Loan Financial",
    start_url: "/fr",
    display: "standalone",
    background_color: "#fcfbf8",
    theme_color: "#0b1f3a",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}

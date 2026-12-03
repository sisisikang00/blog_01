import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "픽클노트 (PickleNote)",
    short_name: "PickleNote",
    description:
      "AI 툴 · PC 오류해결 · 소프트웨어 생산성 꿀팁을 한 번에 찾고 해결하는 IT 실용 노트",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#172BDB",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

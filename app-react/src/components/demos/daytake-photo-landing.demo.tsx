"use client";
import { DaytakeLandingPage } from "@/components/ui/daytake-photo-landing";

// As imagens dos destaques são as capas dos vídeos, hospedadas no R2 (veja src/dados/trabalhos.ts).

// Vídeo do botão "Watch video": o showreel do portfólio, servido da pasta public/
const film = "/videos/abertura.mp4";

export default function EditorialLandingPageDemo() {
  return <DaytakeLandingPage film={film} />;
}

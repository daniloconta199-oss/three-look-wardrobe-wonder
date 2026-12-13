import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import bg from "../assets/glam_studio_entrada.jpg.asset.json";
import logo from "../assets/glam_studio_logo.png.asset.json";
import { MenuPrincipal } from "../components/MenuPrincipal";
import abertura from "../assets/glam_studio_abertura.png.asset.json";

const BRILHOS = [
  { l: 8, t: 12, d: 0 }, { l: 88, t: 9, d: 0.6 }, { l: 20, t: 38, d: 1.2 },
  { l: 78, t: 34, d: 1.8 }, { l: 50, t: 48, d: 0.9 }, { l: 32, t: 58, d: 2.2 },
  { l: 68, t: 62, d: 1.5 }, { l: 12, t: 70, d: 2.6 }, { l: 90, t: 72, d: 0.3 },
  { l: 45, t: 22, d: 2.9 },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Glam Studio" },
      { name: "description", content: "Tela de entrada do jogo Glam Studio." },
      { property: "og:title", content: "Glam Studio" },
      { property: "og:description", content: "Tela de entrada do jogo Glam Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DURACAO_MS = 7000;
const ABERTURA_MS = 4000;

function Index() {
  const [progresso, setProgresso] = useState(0);
  const [pontos, setPontos] = useState(1);
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setIntro(false), ABERTURA_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (intro) return;
    const inicio = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(100, ((t - inicio) / DURACAO_MS) * 100);
      setProgresso(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const id = setInterval(() => setPontos((d) => (d % 3) + 1), 400);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, [intro]);

  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (progresso < 100) return;
    const id = setTimeout(() => setMenu(true), 400);
    return () => clearTimeout(id);
  }, [progresso]);

  const pct = Math.round(progresso);

  return (
    <main className="game-shell flex min-h-screen items-center justify-center bg-glam-floor">
      <div className="game-canvas relative aspect-[9/16] h-screen max-w-full overflow-hidden bg-glam-floor">
        <div className="absolute inset-x-0 top-0">
          <img src={bg.url} alt="Glam Studio" fetchPriority="high" className="block w-full" />
          <div className="glam-luz absolute inset-0" />
          <div className="glam-logo absolute left-[15.28%] top-[4.95%] w-[69.44%]">
            <img src={logo.url} alt="" className="block w-full" />
            <div className="glam-brilho absolute inset-0" />
          </div>
          {BRILHOS.map((b, i) => (
            <span
              key={i}
              className="glam-estrela absolute"
              style={{ left: `${b.l}%`, top: `${b.t}%`, animationDelay: `${b.d}s` }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-glam-floor" />
        </div>
        <div className="absolute inset-x-0 bottom-[6%] flex flex-col items-center gap-[1.2vh] px-[12%]">
          <p className="glam-text text-[2.6vh] font-extrabold tracking-wide">
            CARREGANDO{".".repeat(pontos)}
          </p>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative h-[3.6vh] w-full rounded-full border-[0.4vh] border-glam-gold bg-white"
          >
            <div
              className="h-full rounded-full bg-glam-pink"
              style={{ width: `${progresso}%` }}
            />
            <div
              className="absolute top-1/2 size-[2.6vh] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[0.3vh] border-[0.25vh] border-white bg-glam-pink"
              style={{ left: `${progresso}%` }}
            />
          </div>
          <p className="glam-text text-[2vh] font-bold">{pct}%</p>
          <p className="glam-text text-center text-[1.9vh] font-bold">
            Dica: combine o sapato com a bolsa!
          </p>
        </div>
        {menu && <MenuPrincipal />}
        <div
          className={`splash absolute inset-0 z-10 ${intro ? "" : "splash-sai"}`}
        >
          <img
            src={abertura.url}
            alt="Glam Studio"
            fetchPriority="high"
            className="splash-img h-full w-full object-cover"
          />
        </div>
      </div>
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import logo from "../assets/glam_studio_logo.png.asset.json";
import camarim from "../assets/glam_menu_camarim.png.asset.json";
import carregamento from "../assets/camarim-carregamento.png.asset.json";
import { playMenuSound } from "../lib/menu-sound";
import { Vestiario } from "./Vestiario";

const G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

export function MenuPrincipal() {
  const [config, setConfig] = useState(false);
  const [som, setSom] = useState(true);
  const [musica, setMusica] = useState(true);
  const [aviso, setAviso] = useState("");
  const [jogando, setJogando] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [imagemPronta, setImagemPronta] = useState(false);
  const [mostrarCarga, setMostrarCarga] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const bloqueado = useRef(false);

  useEffect(() => {
    if (!entrando) return;
    const timer = setTimeout(() => setMostrarCarga(true), 650);
    return () => clearTimeout(timer);
  }, [entrando]);

  useEffect(() => {
    if (!mostrarCarga || !imagemPronta || progresso >= 100) return;
    const timer = setInterval(() => setProgresso((p) => Math.min(100, p + 5)), 75);
    return () => clearInterval(timer);
  }, [mostrarCarga, imagemPronta, progresso >= 100]);

  useEffect(() => {
    if (!entrando || progresso < 100) return;
    const timer = setTimeout(() => {
      setJogando(true);
      setEntrando(false);
      setMostrarCarga(false);
      bloqueado.current = false;
    }, 250);
    return () => clearTimeout(timer);
  }, [entrando, progresso]);

  return (
    <>
    <img src={carregamento.url} alt="" aria-hidden="true" className="hidden" fetchPriority="low" onLoad={() => setImagemPronta(true)} onError={() => setImagemPronta(true)} data-testid="preload-camarim" />
    {jogando ? <Vestiario bloqueado={entrando} som={som} onSom={() => setSom(!som)} onVoltar={() => { if (!bloqueado.current) setJogando(false); }} /> : (
    <div
      className={`menu-fundo absolute inset-0 z-20 ${entrando ? "lobby-em-passagem" : ""}`}
      aria-busy={entrando}
      onClickCapture={(event) => {
        if (bloqueado.current) { event.preventDefault(); event.stopPropagation(); return; }
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest("button");
        if (!button || button.getAttribute("aria-label") === "Som") return;
        playMenuSound(som);
      }}
    >
      <div className="lobby-cena absolute inset-0 flex flex-col items-center px-[17%] pt-[6%] pb-[23%]" data-testid="lobby-cena">
      <img src={camarim.url} alt="" aria-hidden="true" data-testid="lobby-cenario" className="lobby-cenario pointer-events-none absolute inset-0 h-full w-full object-cover" />
      <div className="glam-logo relative z-10 w-full">
        <img src={logo.url} alt="Glam Studio" className="block w-full" />
        <div className="glam-brilho absolute inset-0" />
      </div>

      <div className="lobby-controles relative z-10 flex w-full flex-1 flex-col items-center justify-center gap-[2.6vh]" data-testid="lobby-controles">
        <button disabled={entrando} onClick={() => { if (bloqueado.current) return; bloqueado.current = true; setProgresso(0); setEntrando(true); }} className="menu-entra btn-jogar w-full py-[2.4vh] text-[4.2vh] font-black tracking-widest" style={{ animationDelay: entrando ? "0s" : ".3s" }}>
          <span>JOGAR</span>
          {entrando && <span className="jogar-glitter" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ rotate: `${i * 36}deg` }}><b>✦</b></i>)}</span>}
        </button>
        <button
          onClick={() => setConfig(true)}
          className="menu-entra btn-sec flex w-full items-center justify-center gap-[1.2vh] py-[1.6vh] text-[2.4vh] font-bold"
          style={{ animationDelay: ".5s" }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[2.8vh]" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          Configurações
        </button>
      </div>

      <div className="lobby-conta menu-entra relative z-10 flex w-full flex-col items-center gap-[1.4vh]" style={{ animationDelay: ".7s" }}>
        <button
          onClick={() => setAviso("Login com Google em breve!")}
          className="btn-google flex w-full items-center justify-center gap-[10px] rounded-full px-3 py-[1.4vh]"
        >
          <span aria-hidden="true" className="size-[18px]" dangerouslySetInnerHTML={{ __html: G }} />
          Continuar com o Google
        </button>
        <p className="menu-status text-[1.8vh] font-semibold">
          <span className="menu-ponto" /> {aviso || "Jogando como Convidado"}
        </p>
      </div>

      {entrando && <svg className="lobby-lampadas" viewBox="0 0 900 1600" aria-hidden="true" data-testid="lobby-lampadas">
        {Array.from({ length: 18 }, (_, i) => {
          const x = i < 7 ? 244 : i < 14 ? 656 : 306 + (i - 14) * 96;
          const y = i < 7 ? 400 + i * 84 : i < 14 ? 400 + (i - 7) * 84 : 342;
          return <circle key={i} cx={x} cy={y} r="10" style={{ animationDelay: `${150 + i * 24}ms` }} />;
        })}
      </svg>}
      {config && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-glam-black/70 px-[10%]" onClick={() => setConfig(false)}>
          <div className="menu-painel w-full p-[3vh]" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-[2vh] text-center text-[3vh] font-black text-glam-gold">Configurações</h2>
            {[["Som", som, setSom], ["Música", musica, setMusica]].map(([n, v, set]) => (
              <label key={n as string} className="mb-[1.6vh] flex items-center justify-between text-[2.2vh] font-bold text-glam-ivory">
                {n as string}
                <button
                  role="switch"
                  aria-label={n as string}
                  aria-checked={v as boolean}
                  onClick={() => {
                    const enabled = !(v as boolean);
                    if (n === "Som") playMenuSound(enabled);
                    (set as (b: boolean) => void)(enabled);
                  }}
                  className={`menu-switch ${v ? "ligado" : ""}`}
                />
              </label>
            ))}
            <button onClick={() => setConfig(false)} className="btn-jogar mt-[1vh] w-full py-[1.2vh] text-[2.2vh] font-black">OK</button>
          </div>
        </div>
      )}
      </div>
    </div>
    )}
      {mostrarCarga && (
        <div className="entrada-jogo" role="status" aria-label="Entrando no vestiário" data-testid="fashion-passagem">
          <img src={carregamento.url} alt="Camarim Glam Studio" width={768} height={1364} className="camarim-carga-imagem" fetchPriority="high" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-glam-floor" />
          <div className="absolute inset-x-0 bottom-[6%] flex flex-col items-center gap-[1.2vh] px-[12%]">
            <p className="glam-text text-[2.6vh] font-extrabold tracking-wide">CARREGANDO CAMARIM…</p>
            <div role="progressbar" aria-label="Preparação do camarim" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100} className="relative h-[3.6vh] w-full rounded-full border-[0.4vh] border-glam-gold bg-white">
              <div className="h-full rounded-full bg-glam-pink" style={{ width: `${progresso}%` }} />
              <i aria-hidden="true" className="absolute top-1/2 size-[2.6vh] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[0.3vh] border-[0.25vh] border-white bg-glam-pink" style={{ left: `${progresso}%` }} />
            </div>
            <p className="glam-text text-[2vh] font-bold">{progresso}%</p>
          </div>
        </div>
      )}
    </>
  );
}

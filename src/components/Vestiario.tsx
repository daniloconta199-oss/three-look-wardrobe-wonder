import { useState } from "react";
import { ArrowLeft, Bookmark, Check, RotateCcw, Shuffle, Sparkles, Volume2, VolumeX } from "lucide-react";
import personagem from "../assets/glam-personagem.png.asset.json";
import { playMenuSound } from "../lib/menu-sound";

type Props = { som: boolean; onSom: () => void; onVoltar: () => void; bloqueado?: boolean };
type IconKind = "vestido" | "sapato" | "laco" | "batom";

const CARDS: readonly { kind: IconKind; variant: number }[] = [
  { kind: "vestido", variant: 0 },
  { kind: "laco", variant: 1 },
  { kind: "sapato", variant: 2 },
  { kind: "batom", variant: 3 },
  { kind: "vestido", variant: 4 },
  { kind: "laco", variant: 5 },
];

function FashionIcon({ kind, variant = 0 }: { kind: IconKind; variant?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "vestido" && <><path d="M17 6h5l2 5 2-5h5l-2 13 12 22H7l12-22Z" fill="currentColor" fillOpacity=".14" /><path d="M19 19h10M18 32l-3 9m15-9 3 9" /></>}
      {kind === "sapato" && <><path d="M6 28c5 0 8-3 9-10l7 5 4 8 14 3c3 1 3 7 0 7H7Z" fill="currentColor" fillOpacity=".14" /><path d="M7 41v-9m7 9v-6m10-7 4-10 5-3" /></>}
      {kind === "laco" && <><path d="M21 21C12 9 4 11 6 24c-2 13 6 15 15 3m6-6c9-12 17-10 15 3 2 13-6 15-15 3" fill="currentColor" fillOpacity=".14" /><rect x="20" y="19" width="8" height="10" rx="3" /><path d={variant % 2 === 0 ? "m21 29-7 12 8-3 2 4 2-4 8 3-7-12" : "m21 29-4 11 7-4 7 4-4-11"} /></>}
      {kind === "batom" && <><path d="M18 23V11l12-6v18Z" fill="currentColor" fillOpacity=".25" /><path d="M16 23h16v18H16Z" fill="currentColor" fillOpacity=".14" /><path d="M16 30h16M18 23h12M16 41h16" /></>}
    </svg>
  );
}

export function Vestiario({ som, onSom, onVoltar, bloqueado = false }: Props) {
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [aviso, setAviso] = useState("Novos looks chegando em breve");

  function selecionar(index: number) {
    setSelecionado(index);
    setAviso(`Card ${index + 1} selecionado`);
    playMenuSound(som);
  }

  function sortear() {
    selecionar(Math.min(CARDS.length - 1, Math.floor(Math.random() * CARDS.length)));
    setAviso("Um card foi sorteado para você");
  }

  function limpar() {
    setSelecionado(null);
    setAviso("Seleção limpa");
    playMenuSound(som);
  }

  return (
    <section className="vestiario absolute inset-0 z-20" aria-label="Vestiário" aria-busy={bloqueado}>
      <div className="vestiario-cena">
        <div className="vestiario-decoracao" aria-hidden="true">
          <div className="vestiario-cortina-decor esquerda" /><div className="vestiario-cortina-decor direita" />
          {Array.from({ length: 14 }, (_, i) => <span className="vestiario-cintila" key={i} style={{ left: `${5 + (i * 23) % 90}%`, top: `${12 + (i * 17) % 76}%`, animationDelay: `${i * .17}s` }}>{i % 3 === 0 ? "♥" : "✦"}</span>)}
        </div>
        <header className="vestiario-topo">
          <button disabled={bloqueado} className="vestiario-circular" aria-label="Voltar ao menu" onClick={() => { playMenuSound(som); onVoltar(); }}><ArrowLeft /></button>
          <div><span className="vestiario-marca">GLAM STUDIO</span><h1 data-title="Vestiário"><span>Vestiário</span></h1></div>
          <button disabled={bloqueado} className="vestiario-circular" aria-label="Som do vestiário" aria-pressed={som} onClick={() => { playMenuSound(!som); onSom(); }}>{som ? <Volume2 /> : <VolumeX />}</button>
        </header>
        <div className="vestiario-parede" aria-hidden="true">
          <div className="vestiario-espelho" />
          <div className="vestiario-luzes">{Array.from({ length: 15 }, (_, i) => <i key={i} style={{ left: `${i < 6 ? 1 : i < 12 ? 99 : 24 + (i - 12) * 26}%`, top: `${i < 6 ? 17 + i * 15 : i < 12 ? 17 + (i - 6) * 15 : 2}%` }} />)}</div>
        </div>
        <div className="vestiario-palco">
          <div className="vestiario-pedestal" aria-hidden="true" />
          <img src={personagem.url} alt="Personagem no vestiário" width={1024} height={1536} fetchPriority="high" className="vestiario-personagem" />
        </div>
        <aside className="vestiario-closet" aria-label="Meus Looks">
          <div className="vestiario-closet-titulo"><Sparkles /><h2 data-title="Meus Looks"><span>Meus Looks</span></h2></div>
          <div className="vestiario-prateleiras" role="group" aria-label="Looks em breve">
            {CARDS.map((item, index) => <button key={index} type="button" disabled={bloqueado} aria-label={`Look ${index + 1}: em breve`} aria-pressed={selecionado === index} onClick={() => selecionar(index)}>
              <FashionIcon kind={item.kind} variant={item.variant} />
              <span className="vestiario-em-breve-card">Em breve</span>
              {selecionado === index && <span className="vestiario-escolhido" aria-hidden="true"><Check /></span>}
            </button>)}
          </div>
          <p>Seu estilo começa aqui</p><span className="vestiario-em-breve" role="status">{aviso}</span>
        </aside>
        <footer className="vestiario-acoes" aria-label="Ações do look">
          <button disabled={bloqueado} onClick={sortear}><Shuffle /><span>Aleatório</span></button>
          <button disabled={bloqueado} onClick={limpar}><RotateCcw /><span>Limpar</span></button>
          <button disabled={bloqueado} onClick={() => { setAviso(selecionado === null ? "Escolha um card primeiro" : "Salvar chega junto com os novos looks"); playMenuSound(som); }}><Bookmark /><span>Salvar look</span></button>
        </footer>
      </div>
      {bloqueado && <div className="vestiario-chegada" aria-hidden="true" />}
    </section>
  );
}

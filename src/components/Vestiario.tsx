import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ArrowLeft, Volume2, VolumeX, Sparkles, Shuffle, RotateCcw, Bookmark, Shirt, Scissors, Footprints, Gem } from "lucide-react";
import { playMenuSound } from "../lib/menu-sound";
import { HAIRS, LOOKS, isLookId, lookUrl, randomLook, type HairId, type LookId } from "../lib/looks";
import { readSavedLook, saveSelectedLook } from "../lib/looks.functions";

type Props = { som: boolean; onSom: () => void; onVoltar: () => void; bloqueado?: boolean };

type IconKind = "vestido" | "sapato" | "laco" | "batom" | "cabelo";

const CATEGORIAS = [
  { nome: "Cabelos", icon: Scissors, itens: ["Ondulado", "Cacheado", "Liso", "Curto", "Coque", "Tranças"], kinds: ["cabelo", "cabelo", "cabelo", "cabelo", "cabelo", "cabelo"] },
  { nome: "Roupas", icon: Shirt, itens: ["Vestido festa", "Vestido casual", "Vestido princesa", "Vestido floral", "Vestido elegante", "Vestido brilho"], kinds: ["vestido", "vestido", "vestido", "vestido", "vestido", "vestido"] },
  { nome: "Sapatos", icon: Footprints, itens: ["Salto clássico", "Salto festa", "Salto laço", "Salto brilho", "Salto casual", "Salto dourado"], kinds: ["sapato", "sapato", "sapato", "sapato", "sapato", "sapato"] },
  { nome: "Acessórios", icon: Gem, itens: ["Laço clássico", "Batom rosa", "Laço festa", "Batom brilho", "Laço princesa", "Batom glamour"], kinds: ["laco", "batom", "laco", "batom", "laco", "batom"] },
] as const;

function FashionIcon({ kind, variant = 0 }: { kind: IconKind; variant?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "cabelo" && <><path d="M10 39C4 26 9 6 24 6s20 20 14 33l-8-6V19c-6 0-9-5-9-5s-3 7-9 7v12Z" fill="currentColor" fillOpacity=".2" /><path d={variant % 2 === 0 ? "M12 23c-5 4 4 7-1 11m25-11c5 4-4 7 1 11" : "M12 22v16m24-16v16"} /></>}
      {kind === "vestido" && <><path d="M17 6h5l2 5 2-5h5l-2 13 12 22H7l12-22Z" fill="currentColor" fillOpacity=".14" /><path d="M19 19h10M18 32l-3 9m15-9 3 9" /></>}
      {kind === "sapato" && <><path d="M6 28c5 0 8-3 9-10l7 5 4 8 14 3c3 1 3 7 0 7H7Z" fill="currentColor" fillOpacity=".14" /><path d="M7 41v-9m7 9v-6m10-7 4-10 5-3" /></>}
      {kind === "laco" && <><path d="M21 21C12 9 4 11 6 24c-2 13 6 15 15 3m6-6c9-12 17-10 15 3 2 13-6 15-15 3" fill="currentColor" fillOpacity=".14" /><rect x="20" y="19" width="8" height="10" rx="3" /><path d="m21 29-7 12 8-3 2 4 2-4 8 3-7-12" /></>}
      {kind === "batom" && <><path d="M18 23V11l12-6v18Z" fill="currentColor" fillOpacity=".25" /><path d="M16 23h16v18H16Z" fill="currentColor" fillOpacity=".14" /><path d="M16 30h16M18 23h12M16 41h16" /></>}
    </svg>
  );
}

export function Vestiario({ som, onSom, onVoltar, bloqueado = false }: Props) {
  const [categoria, setCategoria] = useState(0);
  const [escolhas, setEscolhas] = useState<Record<number, number>>({});
  const [look, setLook] = useState<LookId>("basic");
  const [hair, setHair] = useState<HairId | null>(null);
  const [aviso, setAviso] = useState("Escolha um look em Roupas");
  const [hydrated, setHydrated] = useState(false);
  const touched = useRef(false);
  const read = useServerFn(readSavedLook);
  const save = useServerFn(saveSelectedLook);
  const queryClient = useQueryClient();
  const saved = useQuery({ queryKey: ["saved-look"], queryFn: () => read(), enabled: hydrated, retry: false, refetchOnWindowFocus: false });
  useEffect(() => {
    setHydrated(true);
    for (const item of LOOKS) { const image = new Image(); image.src = item.url; const overlay = new Image(); overlay.src = item.overlay; }
  }, []);
  useEffect(() => {
    if (!touched.current && saved.data && isLookId(saved.data.lookId)) setLook(saved.data.lookId);
  }, [saved.data]);
  const saving = useMutation({
    mutationFn: (lookId: LookId) => save({ data: { lookId } }),
    onSuccess: (data) => { queryClient.setQueryData(["saved-look"], data); setAviso("Look salvo!"); },
    onError: () => setAviso("Não foi possível salvar"),
  });
  function vestir(id: LookId) { touched.current = true; if (id === "basic") setHair(null); setLook(id); setAviso(id === "basic" ? "Roupa básica restaurada" : "Salve para guardar seu look"); playMenuSound(som); }
  const activeHair = HAIRS.find((item) => item.id === hair);
  const activeLook = LOOKS.find((item) => item.id === look);
  const controlsLocked = bloqueado || saving.isPending;
  const atual = CATEGORIAS[categoria] ?? CATEGORIAS[0];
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
          <img src={activeHair ? (activeLook ? activeHair.dressedUrl : activeHair.url) : lookUrl(look)} alt="Personagem no vestiário" data-look={look} data-hair={hair ?? ""} width={1024} height={1536} fetchPriority="high" className="vestiario-personagem" />
          {activeHair && activeLook && <img src={activeLook.overlay} alt={`Roupa: ${activeLook.nome}`} data-testid="roupa-sobreposta" data-look={look} width={1024} height={1536} className="vestiario-personagem vestiario-roupa" />}
        </div>
        <aside className="vestiario-closet" aria-label="Meu closet">
          <div className="vestiario-closet-titulo"><Sparkles /><h2 data-title="Meu closet"><span>Meu closet</span></h2></div>
          <div className="vestiario-categorias" role="group" aria-label="Categorias">
            {CATEGORIAS.map(({ nome, icon: Icon }, i) => <button key={nome} type="button" disabled={bloqueado} aria-pressed={categoria === i} onClick={() => { setCategoria(i); playMenuSound(som); }}><Icon aria-hidden="true" /><small>{nome}</small></button>)}
          </div>
          <div className="vestiario-prateleiras" role="group" aria-label={`Itens de ${atual.nome}`}>
            {categoria === 0 ? HAIRS.map((item) => <button key={item.id} type="button" disabled={controlsLocked} aria-label={item.nome} aria-pressed={hair === item.id} onClick={() => { touched.current = true; setHair(item.id); setAviso("Penteado escolhido! Sua roupa continua vestida."); playMenuSound(som); }}>
              <img src={item.thumbnail} alt="" width={320} height={400} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              {hair === item.id && <span className="vestiario-escolhido" aria-hidden="true"><Check /></span>}
            </button>) : categoria === 1 ? LOOKS.map((item) => <button key={item.id} type="button" disabled={controlsLocked} aria-label={item.nome} aria-pressed={look === item.id} onClick={() => vestir(item.id)}>
              <img className="vestiario-miniatura" src={item.url} alt="" width={1024} height={1536} />
              {look === item.id && <span className="vestiario-escolhido" aria-hidden="true"><Check /></span>}
            </button>) : atual.itens.map((nome, i) => <button key={`${categoria}-${i}`} type="button" disabled={bloqueado} aria-label={nome} aria-pressed={escolhas[categoria] === i} onClick={() => { setEscolhas((prev) => ({ ...prev, [categoria]: i })); playMenuSound(som); }}>
              <FashionIcon kind={atual.kinds[i] ?? atual.kinds[0]} variant={i} />
              <span className="vestiario-item-numero" aria-hidden="true">{i + 1}</span>
              {escolhas[categoria] === i && <span className="vestiario-escolhido" aria-hidden="true"><Check /></span>}
            </button>)}
          </div>
          <p>Seu estilo começa aqui</p><span className="vestiario-em-breve" role="status">{saving.isPending ? "Salvando seu look…" : saved.isError ? "Falha ao recuperar seu look" : aviso}</span>
        </aside>
        <footer className="vestiario-acoes" aria-label="Ações do look">
          <button disabled={controlsLocked} onClick={() => vestir(randomLook(Math.random()))}><Shuffle /><span>Aleatório</span></button>
          <button disabled={controlsLocked} onClick={() => vestir("basic")}><RotateCcw /><span>Limpar</span></button>
          <button disabled={controlsLocked || !!hair} onClick={() => { touched.current = true; playMenuSound(som); saving.mutate(look); }}><Bookmark /><span>Salvar look</span></button>
        </footer>
      </div>
      {bloqueado && <div className="vestiario-chegada" aria-hidden="true" />}
    </section>
  );
}
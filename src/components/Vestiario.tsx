import { useEffect, useState } from "react";
import { ArrowLeft, Bookmark, Check, Play, RotateCcw, Shuffle, Sparkles, Volume2, VolumeX } from "lucide-react";
import { playMenuSound } from "../lib/menu-sound";
import { LOOKS, LOOK_STORAGE_KEY, isLookId, lookUrl, randomLook, type LookId } from "../lib/looks";

type Props = { som: boolean; onSom: () => void; onVoltar: () => void; bloqueado?: boolean };

export function Vestiario({ som, onSom, onVoltar, bloqueado = false }: Props) {
  const [look, setLook] = useState<LookId>("basic");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOOK_STORAGE_KEY);
      if (isLookId(saved)) setLook(saved);
    } catch {
      setAviso("O navegador não permitiu recuperar o look salvo");
    }
    for (const item of LOOKS) {
      const image = new Image();
      image.src = item.url;
    }
  }, []);

  function vestir(id: LookId) {
    setLook(id);
    setAviso("");
    playMenuSound(som);
  }

  function salvar() {
    try {
      window.localStorage.setItem(LOOK_STORAGE_KEY, look);
      setAviso("Look salvo!");
    } catch {
      setAviso("Não foi possível salvar neste navegador");
    }
    playMenuSound(som);
  }

  function limpar() {
    setLook("basic");
    setAviso("Roupa básica restaurada");
    try {
      window.localStorage.removeItem(LOOK_STORAGE_KEY);
    } catch {
      // A roupa básica ainda é restaurada mesmo se o armazenamento estiver bloqueado.
    }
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
          <img src={lookUrl(look)} alt="Personagem no vestiário" data-look={look} width={1024} height={1536} fetchPriority="high" className="vestiario-personagem" />
        </div>
        <aside className="vestiario-closet" aria-label="Meus Looks">
          <div className="vestiario-closet-titulo"><Sparkles /><h2 data-title="Meus Looks"><span>Meus Looks</span></h2></div>
          <div className="vestiario-prateleiras" role="group" aria-label="Looks disponíveis">
            {LOOKS.map((item) => <button key={item.id} type="button" disabled={bloqueado} aria-label={item.nome} aria-pressed={look === item.id} onClick={() => vestir(item.id)}>
              <span className="vestiario-look-imagem"><img className="vestiario-miniatura" src={item.url} alt="" width={1024} height={1536} /></span>
              <span className="vestiario-look-nome">{item.nome}</span>
              {look === item.id && <span className="vestiario-escolhido" aria-hidden="true"><Check /></span>}
            </button>)}
          </div>
          <div className="vestiario-closet-base">
            <p>Seu estilo começa aqui</p>
            <button type="button" className="vestiario-comecar" disabled aria-describedby="comecar-descricao"><Play aria-hidden="true" /><span>COMEÇAR</span></button>
            <span id="comecar-descricao" className="sr-only">Disponível em uma próxima etapa. Ainda não inicia o jogo.</span>
          </div>
          <span className="sr-only" role="status">{aviso}</span>
        </aside>
        <footer className="vestiario-acoes" aria-label="Ações do look">
          <button disabled={bloqueado} onClick={() => vestir(randomLook(Math.random()))}><Shuffle /><span>Aleatório</span></button>
          <button disabled={bloqueado} onClick={limpar}><RotateCcw /><span>Limpar</span></button>
          <button disabled={bloqueado} onClick={salvar}><Bookmark /><span>Salvar look</span></button>
        </footer>
      </div>
      {bloqueado && <div className="vestiario-chegada" aria-hidden="true" />}
    </section>
  );
}

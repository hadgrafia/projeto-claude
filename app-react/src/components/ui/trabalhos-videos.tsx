import { useEffect, useMemo, useRef, useState, type KeyboardEvent as TecladoReact } from "react";
import {
  ChevronLeft, ChevronRight, Gauge, LoaderCircle, Maximize, Minimize, Pause, Play,
  RectangleHorizontal, RectangleVertical, SquareSplitHorizontal, Volume2, VolumeX,
} from "lucide-react";
import {
  arquivo, categorias, qualidades, trabalhos,
  type Categoria, type Formato, type Qualidade, type Trabalho,
} from "@/dados/trabalhos";

export const formatoPadrao = (t: Trabalho): Formato => (t.duracao.v ? "v" : "h");

const tempo = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/** Qualidade inicial: 480p em conexão lenta ou economia de dados, 720p no celular, 1080p no resto. */
function qualidadeInicial(): Qualidade {
  const salva = Number(sessionStorage.getItem("hadgrafia-qualidade"));
  if ((qualidades as readonly number[]).includes(salva)) return salva as Qualidade;
  const conexao = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conexao?.saveData || /2g|3g/.test(conexao?.effectiveType ?? "")) return 480;
  return matchMedia("(max-width: 760px)").matches ? 720 : 1080;
}

const rotuloQualidade: Record<Qualidade, string> = { 1080: "1080p HD", 720: "720p", 480: "480p" };

/**
 * Player dos trabalhos: escolha de qualidade, som ligado ou desligado, formato vertical ou
 * horizontal (quando o trabalho tem os dois) e comparação de antes e depois (quando existe o bruto).
 */
export function PlayerVideo({ trabalho, formato, aoMudarFormato }: {
  trabalho: Trabalho;
  formato: Formato;
  aoMudarFormato: (f: Formato) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const antes = useRef<HTMLVideoElement>(null);
  const moldura = useRef<HTMLDivElement>(null);
  const retomar = useRef<{ t: number; tocando: boolean } | null>(null);
  const [qualidade, setQualidade] = useState<Qualidade>(qualidadeInicial);
  const [mudo, setMudo] = useState(() => sessionStorage.getItem("hadgrafia-som") === "desligado");
  const [tocando, setTocando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [atual, setAtual] = useState(0);
  const [total, setTotal] = useState(trabalho.duracao[formato] ?? 0);
  const [menu, setMenu] = useState(false);
  const [telaCheia, setTelaCheia] = useState(false);
  const [comparar, setComparar] = useState(false);
  const [corte, setCorte] = useState(50);
  const [aviso, setAviso] = useState("");

  const temAntes = trabalho.antesDepois?.includes(formato) ?? false;
  const src = arquivo(trabalho, formato, `${qualidade}.mp4`);
  const formatos = (["v", "h"] as Formato[]).filter(f => trabalho.duracao[f]);

  // Ao abrir: tenta tocar com o som escolhido. Se o navegador bloquear o som, toca mudo e avisa.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = mudo;
    v.play().catch(() => {
      v.muted = true;
      setMudo(true);
      v.play().catch(() => {});
      setAviso("O navegador começou sem som. Toque em “Com som” para ouvir.");
    });
    // Só na abertura e na troca de formato; trocas de qualidade cuidam do próprio retorno.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formato]);

  useEffect(() => { if (!temAntes) setComparar(false); }, [temAntes]);

  useEffect(() => {
    const mudou = () => setTelaCheia(document.fullscreenElement === moldura.current);
    document.addEventListener("fullscreenchange", mudou);
    return () => document.removeEventListener("fullscreenchange", mudou);
  }, []);

  function trocaQualidade(q: Qualidade) {
    const v = video.current;
    if (v) retomar.current = { t: v.currentTime, tocando: !v.paused };
    setQualidade(q);
    sessionStorage.setItem("hadgrafia-qualidade", String(q));
    setMenu(false);
  }

  function trocaFormato(f: Formato) {
    retomar.current = null;
    setAtual(0);
    setComparar(false);
    aoMudarFormato(f);
  }

  function alternaSom() {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMudo(v.muted);
    setAviso("");
    sessionStorage.setItem("hadgrafia-som", v.muted ? "desligado" : "ligado");
  }

  function alternaPlay() {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  }

  function busca(t: number) {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(t, v.duration || t));
    if (antes.current) antes.current.currentTime = v.currentTime;
  }

  function alternaTelaCheia() {
    if (document.fullscreenElement) document.exitFullscreen();
    else moldura.current?.requestFullscreen?.().catch(() => {});
  }

  // O vídeo bruto acompanha o final: mesmo tempo, mesmo play e pausa, sempre mudo.
  function sincroniza() {
    const v = video.current, a = antes.current;
    if (!v || !a || !comparar) return;
    if (Math.abs(a.currentTime - v.currentTime) > .2) a.currentTime = v.currentTime;
    if (v.paused !== a.paused) (v.paused ? a.pause() : a.play().catch(() => {}));
  }

  function teclado(e: TecladoReact<HTMLDivElement>) {
    if ((e.target as HTMLElement).matches("input, button")) {
      if (e.key !== "m" && e.key !== "f") return;
    }
    const v = video.current;
    if (!v) return;
    const acoes: Record<string, () => void> = {
      " ": alternaPlay, k: alternaPlay, m: alternaSom, f: alternaTelaCheia,
      ArrowRight: () => busca(v.currentTime + 5), ArrowLeft: () => busca(v.currentTime - 5),
    };
    const acao = acoes[e.key];
    if (acao) { e.preventDefault(); acao(); }
  }

  const progresso = total ? (atual / total) * 100 : 0;

  return (
    <div className={"player " + (formato === "v" ? "player-v" : "player-h")} onKeyDown={teclado}>
      <div className="player-moldura" ref={moldura} data-comparar={comparar} data-tela-cheia={telaCheia}>
        <video
          ref={video}
          key={formato}
          className="player-video"
          src={src}
          poster={arquivo(trabalho, formato, "capa.jpg")}
          playsInline
          preload="auto"
          onClick={alternaPlay}
          onPlay={() => { setTocando(true); sincroniza(); }}
          onPause={() => { setTocando(false); sincroniza(); }}
          onWaiting={() => setCarregando(true)}
          onPlaying={() => setCarregando(false)}
          onCanPlay={() => setCarregando(false)}
          onTimeUpdate={e => { setAtual(e.currentTarget.currentTime); sincroniza(); }}
          onSeeked={sincroniza}
          onLoadedMetadata={e => {
            const v = e.currentTarget;
            setTotal(v.duration);
            v.muted = mudo;
            const r = retomar.current;
            if (r) {
              v.currentTime = r.t;
              if (r.tocando) v.play().catch(() => {});
              retomar.current = null;
            }
          }}
          onEnded={() => setTocando(false)}
          onError={() => { setCarregando(false); setAviso("Este vídeo não pôde ser carregado agora. Tente de novo em instantes."); }}
        />
        {comparar && temAntes && <>
          <video
            ref={antes}
            className="player-video player-antes"
            src={arquivo(trabalho, formato, "antes-720.mp4")}
            muted playsInline preload="auto" aria-hidden="true"
            style={{ clipPath: `inset(0 ${100 - corte}% 0 0)` }}
            onLoadedMetadata={sincroniza}
          />
          <div className="player-corte" style={{ left: corte + "%" }} aria-hidden="true"><i /></div>
          <span className="player-etiqueta player-etiqueta-antes">Antes</span>
          <span className="player-etiqueta player-etiqueta-depois">Depois</span>
          <input className="player-corte-range" type="range" min={0} max={100} value={corte}
            aria-label="Divisão entre o antes e o depois" onChange={e => setCorte(Number(e.target.value))} />
        </>}
        {carregando && <LoaderCircle className="player-carregando" aria-label="Carregando" />}
        {!tocando && !carregando && <button className="player-play-grande" type="button" onClick={alternaPlay} aria-label="Tocar">
          <Play fill="currentColor" aria-hidden="true" />
        </button>}

        <div className="player-controles">
          <div className="player-barra">
            <div className="player-barra-cheia" style={{ width: progresso + "%" }} aria-hidden="true" />
            <input type="range" min={0} max={total || 1} step={.1} value={atual}
              aria-label="Posição do vídeo" aria-valuetext={`${tempo(atual)} de ${tempo(total)}`}
              onChange={e => busca(Number(e.target.value))} />
          </div>
          <div className="player-botoes">
            <button type="button" onClick={alternaPlay} aria-label={tocando ? "Pausar" : "Tocar"}>
              {tocando ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
            <button type="button" className="player-som" onClick={alternaSom} aria-pressed={!mudo}>
              {mudo ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              <span>{mudo ? "Sem som" : "Com som"}</span>
            </button>
            <span className="player-tempo">{tempo(atual)} / {tempo(total)}</span>
            <span className="player-espaco" />
            <div className="player-qualidade">
              <button type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}
                aria-label={"Qualidade: " + rotuloQualidade[qualidade]}>
                <Gauge aria-hidden="true" /><span>{qualidade}p</span>
              </button>
              {menu && <div className="player-menu" role="menu" aria-label="Qualidade do vídeo">
                {qualidades.map(q => <button key={q} type="button" role="menuitemradio" aria-checked={q === qualidade}
                  onClick={() => trocaQualidade(q)}>{rotuloQualidade[q]}</button>)}
              </div>}
            </div>
            <button type="button" onClick={alternaTelaCheia} aria-label={telaCheia ? "Sair da tela cheia" : "Tela cheia"}>
              {telaCheia ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {aviso && <p className="player-aviso" role="status">{aviso}</p>}

      {(formatos.length > 1 || temAntes) && <div className="player-opcoes">
        {formatos.length > 1 && <div className="player-alterna" role="group" aria-label="Formato">
          {formatos.map(f => <button key={f} type="button" aria-pressed={f === formato} onClick={() => trocaFormato(f)}>
            {f === "v" ? <RectangleVertical aria-hidden="true" /> : <RectangleHorizontal aria-hidden="true" />}
            {f === "v" ? "Vertical 9:16" : "Horizontal 16:9"}
          </button>)}
        </div>}
        {temAntes && <button type="button" className="player-comparar" aria-pressed={comparar}
          onClick={() => setComparar(c => !c)}>
          <SquareSplitHorizontal aria-hidden="true" />{comparar ? "Ver só o final" : "Antes e depois"}
        </button>}
      </div>}
    </div>
  );
}

/** Cartão do catálogo: capa fixa e, ao passar o mouse ou focar, uma prévia muda de 4 segundos. */
function Cartao({ t, aoAbrir }: { t: Trabalho; aoAbrir: (t: Trabalho) => void }) {
  const f = formatoPadrao(t);
  const previa = useRef<HTMLVideoElement>(null);
  const [ativa, setAtiva] = useState(false);
  const toca = () => {
    if (matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    setAtiva(true);
    previa.current?.play().catch(() => {});
  };
  const para = () => { setAtiva(false); previa.current?.pause(); };
  const minutos = tempo(t.duracao[f] ?? 0);
  return (
    <li className={"trab-cartao trab-" + f}>
      <button type="button" onClick={() => aoAbrir(t)} onMouseEnter={toca} onMouseLeave={para} onFocus={toca} onBlur={para}
        aria-label={`Assistir: ${t.titulo}, ${minutos}`}>
        <span className="trab-midia">
          <img src={arquivo(t, f, "capa.jpg")} alt="" loading="lazy" decoding="async"
            onError={e => e.currentTarget.setAttribute("data-falhou", "")} />
          <video ref={previa} src={ativa ? arquivo(t, f, "previa.mp4") : undefined} muted loop playsInline
            preload="none" aria-hidden="true" data-ativa={ativa} />
          <span className="trab-play" aria-hidden="true"><Play fill="currentColor" /></span>
          <span className="trab-selos" aria-hidden="true">
            {t.duracao.v && <i>9:16</i>}{t.duracao.h && <i>16:9</i>}
            {t.antesDepois?.length ? <i className="trab-selo-ad">antes e depois</i> : null}
          </span>
        </span>
        <span className="trab-texto">
          <small>{t.categoria} · {minutos}</small>
          <strong>{t.titulo}</strong>
        </span>
      </button>
    </li>
  );
}

/** Seção com todos os trabalhos: filtro por categoria e uma fileira deslizante de cartões. */
export function TodosTrabalhos({ aoAbrir }: { aoAbrir: (t: Trabalho) => void }) {
  const [filtro, setFiltro] = useState<Categoria | "Todos">("Todos");
  const trilho = useRef<HTMLUListElement>(null);
  const [pontas, setPontas] = useState({ inicio: true, fim: false });
  const lista = useMemo(() => filtro === "Todos" ? trabalhos : trabalhos.filter(t => t.categoria === filtro), [filtro]);

  const mede = () => {
    const el = trilho.current;
    if (!el) return;
    setPontas({ inicio: el.scrollLeft < 8, fim: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    trilho.current?.scrollTo({ left: 0 });
    mede();
  }, [filtro]);

  const desliza = (lado: 1 | -1) => {
    const el = trilho.current;
    if (el) el.scrollBy({ left: lado * el.clientWidth * .8, behavior: "smooth" });
  };

  return (
    <section className="trab daytake-wrap" id="trabalhos" aria-labelledby="trab-titulo">
      <div className="trab-topo">
        <div>
          <span className="daytake-eyebrow">Portfólio</span>
          <h2 id="trab-titulo">Todos os <span>trabalhos.</span></h2>
        </div>
        <p>Escolha a qualidade, assista com ou sem som e, quando houver, compare o antes e o depois.</p>
      </div>
      <div className="trab-filtros" role="group" aria-label="Filtrar por categoria">
        {(["Todos", ...categorias] as const).map(c =>
          <button key={c} type="button" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>{c}</button>)}
      </div>
      <div className="trab-trilho-area">
        <ul className="trab-trilho" ref={trilho} onScroll={mede} aria-label={"Trabalhos: " + filtro}>
          {lista.map(t => <Cartao key={t.id} t={t} aoAbrir={aoAbrir} />)}
        </ul>
        <button type="button" className="trab-seta trab-seta-esq" onClick={() => desliza(-1)} disabled={pontas.inicio} aria-label="Trabalhos anteriores"><ChevronLeft aria-hidden="true" /></button>
        <button type="button" className="trab-seta trab-seta-dir" onClick={() => desliza(1)} disabled={pontas.fim} aria-label="Próximos trabalhos"><ChevronRight aria-hidden="true" /></button>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft, ArrowRight, Check, ChevronsLeftRight, ClipboardList, CloudUpload, Handshake,
  Mail, MessageCircle, MessageSquareText, Play, Plus, Scissors, Send, X,
} from "lucide-react";

import { MidiaViva, reavaliaLoops } from "@/components/ui/midia-viva";
import { arquivo, posicao as focoDe, type Formato, type Trabalho } from "@/dados/trabalhos";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type ItemVideo = { t: Trabalho; f: Formato };

/* ---------- Contato ---------- */

const WHATSAPP = "5511989135902";
export const EMAIL = "hadgrafia.profissional@gmail.com";
export const BEHANCE = "https://www.behance.net/hadgrafia";

/** Mensagem que já chega escrita no WhatsApp: o cliente só completa com o projeto. */
export const MENSAGEM_PRONTA =
  "Oi, Giovanna! Vi o seu portfólio e quero conversar sobre um projeto de edição.\n\nMeu projeto é: ";

export const linkWhats = (texto = MENSAGEM_PRONTA) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Showreel animado ---------- */

const PALAVRAS = ["Gancho.", "Ritmo.", "Cor.", "Som.", "Motion.", "Entrega."];

/**
 * Showreel curto feito com a estética do site: monitor de programa com timecode, cortes secos
 * entre os trabalhos, palavras em serifa itálica e uma linha do tempo de edição com a agulha andando.
 */
export function ShowreelAnimado({ itens, aoAbrir }: { itens: ItemVideo[]; aoAbrir: () => void }) {
  const raiz = useRef<HTMLElement>(null);
  const quadros = itens.slice(0, PALAVRAS.length);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(raiz);
      const telas = q<HTMLElement>(".reel-quadro"), palavras = q<HTMLElement>(".reel-palavra");
      const clipes = q<HTMLElement>(".reel-clipe"), tc = q<HTMLElement>(".reel-tc")[0];
      // Cada vídeo fica 3 s no ar e passa para o próximo numa fusão suave, sem corte seco.
      const dur = 3, fusao = 0.7;
      const tl = gsap.timeline({ repeat: -1, paused: true });
      gsap.set(telas, { autoAlpha: 0 });
      gsap.set(telas[0], { autoAlpha: 1 });
      telas.forEach((tela, i) => {
        const t = i * dur;
        const anterior = telas[(i - 1 + telas.length) % telas.length];
        if (i > 0 || telas.length > 1) {
          tl.fromTo(tela, { autoAlpha: i === 0 ? 1 : 0 }, { autoAlpha: 1, duration: i === 0 ? 0 : fusao, ease: "sine.inOut" }, t);
          if (i > 0) tl.to(anterior, { autoAlpha: 0, duration: fusao, ease: "sine.inOut" }, t);
        }
        tl.fromTo(tela.querySelectorAll("img, video"), { scale: 1.06 }, { scale: 1, duration: dur + fusao, ease: "none" }, t)
          .set(palavras, { autoAlpha: 0 }, t)
          .fromTo(palavras[i], { autoAlpha: 0, yPercent: 40, filter: "blur(8px)" },
            { autoAlpha: 1, yPercent: 0, filter: "blur(0px)", duration: .8, ease: "power3.out" }, t + .3)
          .set(clipes, { attr: { "data-ativo": "nao" } }, t)
          .set(clipes[i], { attr: { "data-ativo": "sim" } }, t)
          .call(reavaliaLoops, [], t + .01)            // o próximo já começa a tocar durante a fusão
          .call(reavaliaLoops, [], t + fusao + .02);   // e o anterior para quando some
      });
      // Fecha o ciclo: o último se funde no primeiro.
      tl.to(telas[telas.length - 1], { autoAlpha: 0, duration: fusao, ease: "sine.inOut" }, telas.length * dur)
        .to(telas[0], { autoAlpha: 1, duration: fusao, ease: "sine.inOut" }, telas.length * dur);
      const total = telas.length * dur + fusao;
      tl.fromTo(q(".reel-agulha"), { left: "0%" }, { left: "100%", duration: total, ease: "none" }, 0);
      tl.eventCallback("onUpdate", () => {
        const s = tl.time();
        tc.textContent = "00:00:" + String(Math.floor(s)).padStart(2, "0") + ":" + String(Math.floor((s % 1) * 24)).padStart(2, "0");
      });
      const gatilho = ScrollTrigger.create({
        trigger: raiz.current, start: "top 75%", end: "bottom 25%",
        onToggle: self => self.isActive ? tl.play() : tl.pause(),
      });
      return () => { gatilho.kill(); tl.kill(); };
    });
  }, { scope: raiz });

  return (
    <section className="cap-reel daytake-wrap" id="showreel" ref={raiz} aria-labelledby="cap-reel-titulo">
      <div className="cap-reel-texto">
        <span className="daytake-eyebrow">Showreel</span>
        <h2 id="cap-reel-titulo">Edição em <span>movimento.</span></h2>
        <p>Um gostinho do meu ritmo: cortes no tempo certo, cor com identidade e som que segura a atenção.</p>
        <button type="button" className="daytake-primary" onClick={aoAbrir}>
          <Play fill="currentColor" aria-hidden="true" />Assistir ao showreel
        </button>
      </div>
      <div className="cap-reel-mesa" aria-hidden="true">
        <div className="reel-monitor">
          {quadros.map((q, i) => <div className="reel-quadro" key={i}><MidiaViva t={q.t} f={q.f} /></div>)}
          <span className="reel-guia" />
          <span className="reel-rotulo">Programa · hadgrafia</span>
          <span className="reel-tc">00:00:00:00</span>
          <div className="reel-palavras">{PALAVRAS.map(p => <span className="reel-palavra" key={p}>{p}</span>)}</div>
        </div>
        <div className="reel-linha">
          <span className="reel-trilha-nome">V1</span>
          <div className="reel-trilha">{quadros.map((q, i) =>
            <span className="reel-clipe" key={i} data-ativo={i === 0 ? "sim" : "nao"}
              style={{ backgroundImage: `url(${arquivo(q.t, q.f, "capa.jpg")})`, backgroundPosition: focoDe(q.t, q.f) }} />)}</div>
          <span className="reel-trilha-nome">A1</span>
          <div className="reel-trilha reel-audio">{Array.from({ length: 48 }, (_, i) =>
            <i key={i} style={{ height: 22 + Math.round(Math.abs(Math.sin(i * 1.7) * 60 + Math.cos(i * .6) * 18)) + "%" }} />)}</div>
          <span className="reel-agulha-area"><span className="reel-agulha" /></span>
        </div>
      </div>
    </section>
  );
}

/* ---------- Antes e depois ---------- */

export function AntesDepois({ foto, foco }: { foto: string; foco?: CSSProperties }) {
  const raiz = useRef<HTMLElement>(null);
  const [posicao, setPosicao] = useState(50);

  // Ao entrar na tela, a barra passeia uma vez para mostrar que dá para arrastar.
  useGSAP(() => {
    if (semMovimento()) return;
    const valor = { v: 50 };
    gsap.timeline({ scrollTrigger: { trigger: raiz.current, start: "top 55%", once: true } })
      .to(valor, { v: 78, duration: .8, ease: "power2.inOut", onUpdate: () => setPosicao(valor.v) })
      .to(valor, { v: 24, duration: 1, ease: "power2.inOut", onUpdate: () => setPosicao(valor.v) })
      .to(valor, { v: 50, duration: .7, ease: "power2.inOut", onUpdate: () => setPosicao(valor.v) });
  }, { scope: raiz });

  return (
    <section className="cap-antes daytake-wrap" id="antes-depois" ref={raiz} aria-labelledby="cap-antes-titulo">
      <div className="cap-cabeca">
        <span className="daytake-eyebrow">Antes e depois</span>
        <h2 id="cap-antes-titulo">Do bruto ao <span>pós.</span></h2>
        <p>Arraste a barra e compare o material como ele chega até mim e como ele sai da edição.</p>
      </div>
      <div className="cap-comparador" style={{ "--pos": posicao + "%" } as CSSProperties}>
        <img className="cap-bruto" src={foto} style={foco} alt="Quadro do material bruto, sem tratamento de cor" />
        <div className="cap-pos"><img src={foto} style={foco} alt="O mesmo quadro depois da edição, com cor e contraste tratados" /></div>
        <span className="cap-rotulo cap-rotulo-bruto">Bruto</span>
        <span className="cap-rotulo cap-rotulo-pos">Pós</span>
        <span className="cap-barra" aria-hidden="true"><span className="cap-alca"><ChevronsLeftRight /></span></span>
        <input type="range" min="0" max="100" step="1" value={Math.round(posicao)}
          aria-label="Comparar o material bruto com o editado" aria-valuetext={Math.round(posicao) + "% do quadro editado à esquerda"}
          onChange={e => setPosicao(Number(e.target.value))} />
      </div>
      <ul className="cap-ajustes" aria-label="O que muda na edição">
        <li>Correção de cor</li><li>Contraste e tons de pele</li><li>Tratamento de áudio</li><li>Cortes e ritmo</li>
      </ul>
    </section>
  );
}

/* ---------- Como funciona ---------- */

const PASSOS = [
  { titulo: "Briefing", texto: "Você me conta o projeto pelo formulário ou pelo WhatsApp: tipo de vídeo, formato, referências e prazo.", Icone: ClipboardList },
  { titulo: "Proposta", texto: "Te envio o orçamento e o prazo de entrega. Tudo combinado, a gente começa.", Icone: Handshake },
  { titulo: "Material", texto: "Você manda o material bruto por um link do Google Drive ou do WeTransfer.", Icone: CloudUpload },
  { titulo: "Edição", texto: "Cortes, ritmo, cor, áudio, legendas e motion, com a vinheta da sua marca se você quiser.", Icone: Scissors },
  { titulo: "Revisão no Frame.io", texto: "Você assiste e comenta no segundo exato do vídeo. Sem instalar nada e sem pagar nada.", Icone: MessageSquareText },
  { titulo: "Entrega", texto: "Arquivo final em alta qualidade, nos formatos combinados, pronto para postar.", Icone: Send },
];

const COMENTARIOS = [
  { tempo: "00:04", em: 14, texto: "Dá para deixar esse corte mais rápido?" },
  { tempo: "00:17", em: 52, texto: "Troca a legenda para “agora”." },
  { tempo: "00:26", em: 81, texto: "Amei essa cor, pode manter!" },
];

export function ComoFunciona({ foto, item }: { foto: string; item?: ItemVideo }) {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(raiz);
      gsap.from(q(".cap-passo"), {
        y: 34, autoAlpha: 0, duration: .6, stagger: .08, ease: "power3.out",
        scrollTrigger: { trigger: raiz.current, start: "top 60%", once: true },
      });
      // Revisão simulada: a agulha anda e cada comentário aparece no seu segundo.
      const tl = gsap.timeline({ repeat: -1, repeatDelay: .6, paused: true });
      tl.set(q(".fio-marca, .fio-comentario"), { autoAlpha: 0 })
        .fromTo(q(".fio-agulha"), { left: "0%" }, { left: "100%", duration: 6, ease: "none" }, 0);
      COMENTARIOS.forEach((c, i) => {
        const t = 6 * c.em / 100;
        tl.fromTo(q(".fio-marca")[i], { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .3, ease: "back.out(3)" }, t)
          .fromTo(q(".fio-comentario")[i], { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: .45, ease: "power3.out" }, t);
      });
      tl.to({}, { duration: 1.4 });
      const gatilho = ScrollTrigger.create({
        trigger: q(".cap-fio")[0], start: "top 85%", end: "bottom 15%",
        onToggle: self => self.isActive ? tl.play() : tl.pause(),
      });
      return () => { gatilho.kill(); tl.kill(); };
    });
  }, { scope: raiz });

  return (
    <section className="cap-processo daytake-wrap" id="processo" ref={raiz} aria-labelledby="cap-processo-titulo">
      <div className="cap-processo-lado">
        <span className="daytake-eyebrow">Como funciona</span>
        <h2 id="cap-processo-titulo">Do briefing à <span>entrega.</span></h2>
        <p>Um processo simples, sem burocracia. Os ajustes são feitos pelo <strong>Frame.io</strong>: você recebe um link,
          assiste e marca o que quer mudar no segundo exato do vídeo.</p>
        <figure className="cap-fio" aria-label="Exemplo de revisão no Frame.io com comentários na minutagem">
          <div className="fio-tela">{item ? <MidiaViva t={item.t} f={item.f} /> : <img src={foto} alt="" loading="lazy" />}<span className="fio-selo">Revisão · Frame.io</span></div>
          <div className="fio-barra">
            <span className="fio-agulha" />
            {COMENTARIOS.map(c => <span className="fio-marca" key={c.tempo} style={{ left: c.em + "%" }} />)}
          </div>
          <ul className="fio-comentarios">{COMENTARIOS.map(c =>
            <li className="fio-comentario" key={c.tempo}><b>{c.tempo}</b>{c.texto}</li>)}</ul>
        </figure>
      </div>
      <ol className="cap-passos">{PASSOS.map(({ titulo, texto, Icone }, i) =>
        <li className="cap-passo" key={titulo}>
          <span className="cap-passo-n">{String(i + 1).padStart(2, "0")}</span>
          <span className="cap-passo-icone"><Icone aria-hidden="true" /></span>
          <div><h3>{titulo}</h3><p>{texto}</p></div>
        </li>)}</ol>
    </section>
  );
}

/* ---------- Pacotes ---------- */

const PACOTES = [
  { nome: "Avulso", resumo: "Para um vídeo pontual ou para começar a parceria.", unidade: "por vídeo",
    itens: ["1 vídeo editado", "Cortes, cor e tratamento de áudio", "Legendas dinâmicas", "Revisão pelo Frame.io"] },
  { nome: "Mensal", resumo: "Para quem posta sempre e quer constância no feed.", unidade: "por mês", destaque: "Para quem posta sempre",
    itens: ["Pacote de vídeos todo mês", "Prioridade na agenda", "Identidade visual padronizada", "Vinheta com a sua marca"] },
  { nome: "Temporada", resumo: "Para séries, podcasts e projetos com vários episódios.", unidade: "por temporada",
    itens: ["Episódios com a mesma identidade", "Cortes de cada episódio para as redes", "Abertura e vinheta da série", "Cronograma de entregas"] },
];

export function Pacotes({ aoEscolher }: { aoEscolher: (pacote: string) => void }) {
  const raiz = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (semMovimento()) return;
    gsap.from(gsap.utils.selector(raiz)(".cap-pacote"), {
      y: 60, rotate: (i: number) => (i - 1) * 3, autoAlpha: 0, duration: .8, stagger: .12, ease: "power3.out",
      scrollTrigger: { trigger: raiz.current, start: "top 60%", once: true },
    });
  }, { scope: raiz });

  return (
    <section className="cap-pacotes daytake-wrap" id="pacotes" ref={raiz} aria-labelledby="cap-pacotes-titulo">
      <div className="cap-cabeca">
        <span className="daytake-eyebrow">Pacotes</span>
        <h2 id="cap-pacotes-titulo">Escolha o seu <span>ritmo.</span></h2>
        <p>Todos os pacotes incluem revisão pelo Frame.io e entrega nos formatos que você precisa.</p>
      </div>
      <div className="cap-pacotes-grade">{PACOTES.map(p =>
        <article className={"cap-pacote" + (p.destaque ? " cap-pacote-destaque" : "")} key={p.nome}>
          {p.destaque && <span className="cap-pacote-selo">{p.destaque}</span>}
          <h3>{p.nome}</h3>
          <p>{p.resumo}</p>
          {/* Provisório: os valores entram quando a Giovanna definir. */}
          <div className="cap-preco"><strong>R$ —</strong><span>{p.unidade}</span></div>
          <ul>{p.itens.map(item => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
          <button type="button" className={p.destaque ? "daytake-primary" : "cap-botao-vidro"} onClick={() => aoEscolher(p.nome)}>
            Quero o {p.nome} <ArrowRight aria-hidden="true" />
          </button>
        </article>)}
      </div>
    </section>
  );
}

/* ---------- Briefing ---------- */

type Dados = {
  nome: string; contato: string; marca: string;
  tipos: string[]; pacote: string; quantidade: string;
  formatos: string[]; duracao: string; legendas: string; trilha: string; identidade: string; referencias: string;
  material: string; prazo: string; observacoes: string;
};

const VAZIO: Dados = {
  nome: "", contato: "", marca: "", tipos: [], pacote: "", quantidade: "",
  formatos: [], duracao: "", legendas: "", trilha: "", identidade: "", referencias: "",
  material: "", prazo: "", observacoes: "",
};

const ETAPAS = ["Você", "Projeto", "Estilo", "Material", "Envio"];

function Fichas({ legenda, opcoes, valor, multiplo, aoMudar }: {
  legenda: string; opcoes: string[]; valor: string | string[]; multiplo?: boolean; aoMudar: (v: string) => void;
}) {
  const marcado = (o: string) => multiplo ? (valor as string[]).includes(o) : valor === o;
  return (
    <fieldset className="brf-grupo">
      <legend>{legenda}</legend>
      <div className="brf-fichas">{opcoes.map(o =>
        <button type="button" key={o} className="brf-ficha" aria-pressed={marcado(o)} onClick={() => aoMudar(o)}>
          {marcado(o) ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}{o}
        </button>)}</div>
    </fieldset>
  );
}

function Campo({ rotulo, children, dica }: { rotulo: string; children: ReactNode; dica?: string }) {
  return <label className="brf-campo"><span>{rotulo}</span>{children}{dica && <small>{dica}</small>}</label>;
}

function montaMensagem(d: Dados) {
  const data = d.prazo ? d.prazo.split("-").reverse().join("/") : "";
  const linhas: [string, string][] = [
    ["Nome", d.nome], ["Contato", d.contato], ["Marca ou perfil", d.marca],
    ["Tipo de vídeo", d.tipos.join(", ")], ["Pacote", d.pacote], ["Quantidade de vídeos", d.quantidade],
    ["Formatos", d.formatos.join(", ")], ["Duração", d.duracao], ["Legendas", d.legendas], ["Trilha", d.trilha],
    ["Identidade visual", d.identidade], ["Referências", d.referencias],
    ["Material bruto", d.material], ["Prazo desejado", data], ["Observações", d.observacoes],
  ];
  return "*Briefing de edição (pelo portfólio)*\n\n" + linhas.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`).join("\n");
}

/**
 * Briefing em etapas, desenhado como uma linha do tempo de edição: cada etapa é um clipe,
 * a agulha avança e o timecode acompanha. No fim, o briefing sai pronto pelo WhatsApp ou e-mail.
 */
export function Briefing({ pacoteEscolhido }: { pacoteEscolhido: string }) {
  const raiz = useRef<HTMLElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const [etapa, setEtapa] = useState(0);
  const [dados, setDados] = useState<Dados>(VAZIO);
  const [erro, setErro] = useState("");

  useEffect(() => { if (pacoteEscolhido) setDados(d => ({ ...d, pacote: pacoteEscolhido })); }, [pacoteEscolhido]);

  // A etapa nova entra deslizando, com as fichas em cascata.
  useGSAP(() => {
    if (semMovimento() || !corpo.current) return;
    gsap.fromTo(corpo.current, { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, ease: "power3.out" });
    gsap.fromTo(corpo.current.querySelectorAll(".brf-ficha, .brf-campo, .brf-resumo li"),
      { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .4, stagger: .025, ease: "power2.out", delay: .1 });
  }, { dependencies: [etapa], scope: raiz });

  const muda = <K extends keyof Dados>(campo: K, valor: Dados[K]) => { setDados(d => ({ ...d, [campo]: valor })); setErro(""); };
  const alterna = (campo: "tipos" | "formatos", valor: string) =>
    muda(campo, dados[campo].includes(valor) ? dados[campo].filter(v => v !== valor) : [...dados[campo], valor]);
  const escolhe = (campo: "pacote" | "duracao" | "legendas" | "trilha" | "identidade", valor: string) =>
    muda(campo, dados[campo] === valor ? "" : valor);

  function avanca() {
    if (etapa === 0 && (!dados.nome.trim() || !dados.contato.trim())) { setErro("Preencha o seu nome e um contato para eu te responder."); return; }
    if (etapa === 1 && dados.tipos.length === 0) { setErro("Escolha pelo menos um tipo de vídeo."); return; }
    setErro(""); setEtapa(e => Math.min(e + 1, ETAPAS.length - 1));
  }
  const volta = () => { setErro(""); setEtapa(e => Math.max(e - 1, 0)); };
  const mensagem = montaMensagem(dados);

  return (
    <section className="cap-briefing daytake-wrap" id="briefing" ref={raiz} aria-labelledby="cap-briefing-titulo">
      <div className="cap-cabeca">
        <span className="daytake-eyebrow">Briefing</span>
        <h2 id="cap-briefing-titulo">Vamos montar o seu <span>projeto?</span></h2>
        <p>Leva uns 2 minutos. Quanto mais você me contar, mais certeira fica a edição.</p>
      </div>
      <form className="brf" onSubmit={e => { e.preventDefault(); avanca(); }} noValidate>
        <div className="brf-linha" aria-hidden="true">
          <span className="brf-tc">00:00:{String(etapa * 12).padStart(2, "0")}:00</span>
          <div className="brf-clipes">
            {ETAPAS.map((nome, i) => <span key={nome} className="brf-clipe" data-estado={i < etapa ? "feito" : i === etapa ? "atual" : "falta"}>{nome}</span>)}
            <span className="brf-agulha" style={{ left: `calc(${(etapa + 1) / ETAPAS.length * 100}% - 2px)` }} />
          </div>
        </div>
        <p className="brf-contagem">Etapa {etapa + 1} de {ETAPAS.length}: {ETAPAS[etapa]}</p>

        <div className="brf-corpo" ref={corpo} key={etapa}>
          {etapa === 0 && <>
            <h3 className="brf-pergunta">Prazer! <span>Quem é você?</span></h3>
            <div className="brf-campos">
              <Campo rotulo="Seu nome *"><input value={dados.nome} onChange={e => muda("nome", e.target.value)} autoComplete="name" placeholder="Como posso te chamar?" /></Campo>
              <Campo rotulo="WhatsApp ou e-mail *"><input value={dados.contato} onChange={e => muda("contato", e.target.value)} placeholder="Para eu te responder" /></Campo>
              <Campo rotulo="Marca, empresa ou perfil"><input value={dados.marca} onChange={e => muda("marca", e.target.value)} placeholder="Opcional" /></Campo>
            </div>
          </>}
          {etapa === 1 && <>
            <h3 className="brf-pergunta">Qual é o <span>projeto?</span></h3>
            <Fichas legenda="Tipo de vídeo *" multiplo valor={dados.tipos} aoMudar={v => alterna("tipos", v)}
              opcoes={["Reels / TikTok", "Podcast", "VT institucional", "Evento", "YouTube", "Videoclipe", "Outro"]} />
            <Fichas legenda="Pacote" valor={dados.pacote} aoMudar={v => escolhe("pacote", v)}
              opcoes={["Avulso", "Mensal", "Temporada", "Ainda não sei"]} />
            <div className="brf-campos"><Campo rotulo="Quantos vídeos?"><input value={dados.quantidade} onChange={e => muda("quantidade", e.target.value)} placeholder="Ex.: 4 por mês" /></Campo></div>
          </>}
          {etapa === 2 && <>
            <h3 className="brf-pergunta">Formato e <span>estilo.</span></h3>
            <Fichas legenda="Formatos de entrega" multiplo valor={dados.formatos} aoMudar={v => alterna("formatos", v)}
              opcoes={["9:16 (Reels, TikTok)", "4:5 (feed)", "1:1", "16:9 (YouTube)"]} />
            <Fichas legenda="Duração aproximada" valor={dados.duracao} aoMudar={v => escolhe("duracao", v)}
              opcoes={["Até 30 s", "30 s a 1 min", "1 a 3 min", "3 a 10 min", "Mais de 10 min"]} />
            <div className="brf-duplo">
              <Fichas legenda="Legendas" valor={dados.legendas} aoMudar={v => escolhe("legendas", v)} opcoes={["Sim", "Não"]} />
              <Fichas legenda="Trilha sonora" valor={dados.trilha} aoMudar={v => escolhe("trilha", v)} opcoes={["Já tenho", "Quero sugestão", "Sem trilha"]} />
            </div>
            <Fichas legenda="Identidade visual" valor={dados.identidade} aoMudar={v => escolhe("identidade", v)}
              opcoes={["Tenho logo e cores", "Ainda não tenho", "Quero uma vinheta com a minha marca"]} />
            <div className="brf-campos"><Campo rotulo="Referências" dica="Links de vídeos com o estilo que você gosta.">
              <input value={dados.referencias} onChange={e => muda("referencias", e.target.value)} placeholder="Cole os links aqui" /></Campo></div>
          </>}
          {etapa === 3 && <>
            <h3 className="brf-pergunta">Material e <span>prazo.</span></h3>
            <div className="brf-campos">
              <Campo rotulo="Link do material bruto" dica="Google Drive, WeTransfer ou Dropbox. Pode mandar depois também.">
                <input value={dados.material} onChange={e => muda("material", e.target.value)} placeholder="https://" inputMode="url" /></Campo>
              <Campo rotulo="Para quando você precisa?"><input type="date" value={dados.prazo} onChange={e => muda("prazo", e.target.value)} /></Campo>
              <Campo rotulo="Algo mais que eu deva saber?"><textarea rows={3} value={dados.observacoes} onChange={e => muda("observacoes", e.target.value)}
                placeholder="Objetivo do vídeo, público, o que não pode faltar…" /></Campo>
            </div>
          </>}
          {etapa === 4 && <>
            <h3 className="brf-pergunta">Tudo <span>pronto!</span></h3>
            <ul className="brf-resumo">{mensagem.split("\n").slice(2).map(linha => {
              const [k, ...v] = linha.split(": ");
              return <li key={k}><span>{k}</span>{v.join(": ")}</li>;
            })}</ul>
            <p className="brf-nota">Depois de editado, você revisa pelo Frame.io: recebe um link e comenta no segundo exato do vídeo, sem pagar nada.</p>
            <div className="brf-envio">
              <a className="daytake-primary" href={linkWhats(mensagem)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />Enviar pelo WhatsApp</a>
              <a className="cap-botao-vidro" href={`mailto:${EMAIL}?subject=${encodeURIComponent("Briefing de edição: " + dados.nome)}&body=${encodeURIComponent(mensagem.replaceAll("*", ""))}`}>
                <Mail aria-hidden="true" />Enviar por e-mail</a>
            </div>
          </>}
        </div>

        <p className="brf-erro" role="alert">{erro}</p>
        <div className="brf-navegacao">
          {etapa > 0 ? <button type="button" className="cap-botao-vidro" onClick={volta}><ArrowLeft aria-hidden="true" />Voltar</button> : <span />}
          {etapa < ETAPAS.length - 1 && <button type="submit" className="daytake-primary">Continuar <ArrowRight aria-hidden="true" /></button>}
        </div>
      </form>
    </section>
  );
}

/* ---------- Perguntas frequentes ---------- */

const PERGUNTAS = [
  ["Como eu envio o material bruto?", "Por um link do Google Drive, do WeTransfer ou do Dropbox. Se o material for grande, o Drive costuma ser o caminho mais fácil."],
  ["Você também grava os vídeos?", "Meu foco é a edição: você grava e eu transformo o material em um vídeo pronto para postar."],
  ["Qual é o prazo de entrega?", "Depende do tipo e da quantidade de vídeos. O prazo é combinado antes de começar e cumprido."],
  ["Como funcionam as revisões?", "Pelo Frame.io. Você recebe um link, assiste e deixa comentários no segundo exato que quer mudar. Eu ajusto e te mando a nova versão."],
  ["Preciso pagar ou instalar algo para usar o Frame.io?", "Não. Você abre o link no navegador e, para comentar, só informa o seu nome e e-mail."],
  ["Em quais formatos você entrega?", "9:16 para Reels e TikTok, 4:5 para o feed, 1:1 e 16:9 para o YouTube, em alta qualidade."],
  ["Você faz legendas, trilha e motion?", "Sim. Legendas dinâmicas, escolha de trilha, efeitos sonoros, motion graphics e até a vinheta com a sua marca."],
  ["Como é o pagamento?", "As condições são combinadas junto com o orçamento, antes de começar."],
];

export function Perguntas() {
  return (
    <section className="cap-perguntas daytake-wrap" id="perguntas" aria-labelledby="cap-perguntas-titulo">
      <div className="cap-cabeca">
        <span className="daytake-eyebrow">Perguntas frequentes</span>
        <h2 id="cap-perguntas-titulo">Ficou alguma <span>dúvida?</span></h2>
      </div>
      <div className="cap-faq">{PERGUNTAS.map(([pergunta, resposta]) =>
        <details key={pergunta}><summary>{pergunta}<Plus aria-hidden="true" /></summary><p>{resposta}</p></details>)}
      </div>
      <p className="cap-faq-mais">Não achou a sua? <a href={linkWhats()} target="_blank" rel="noreferrer">Me chama no WhatsApp</a>.</p>
    </section>
  );
}

/* ---------- Botão de contato fixo ---------- */

export function ContatoFixo() {
  const raiz = useRef<HTMLDivElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState(false);

  // Entrada do botão: aparece com um salto depois que a página carrega.
  useGSAP(() => {
    if (semMovimento()) return;
    gsap.from(".contato-botao", { scale: 0, rotate: -120, duration: .8, delay: 1.2, ease: "back.out(2.2)" });
  }, { scope: raiz });

  // Abertura do painel: cresce a partir do botão e os itens entram em cascata.
  useGSAP(() => {
    if (!aberto || !painel.current || semMovimento()) return;
    gsap.timeline()
      .fromTo(painel.current, { scale: .4, autoAlpha: 0, borderRadius: 60 }, { scale: 1, autoAlpha: 1, borderRadius: 22, duration: .5, ease: "back.out(1.6)" })
      .fromTo(painel.current.querySelectorAll(".contato-item, .contato-topo > *"), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .35, stagger: .05, ease: "power2.out" }, "-=.25");
  }, { dependencies: [aberto], scope: raiz });

  // Enquanto o briefing está na tela, o botão se recolhe: ali o contato já é o próprio formulário.
  const [recolhido, setRecolhido] = useState(false);
  useEffect(() => {
    const alvo = document.getElementById("briefing");
    if (!alvo) return;
    const olho = new IntersectionObserver(([e]) => setRecolhido(e.isIntersecting), { threshold: .35 });
    olho.observe(alvo);
    return () => olho.disconnect();
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("pointerdown", fora); document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", tecla); };
  }, [aberto]);

  return (
    <div className="contato-fixo" ref={raiz} data-recolhido={recolhido && !aberto}>
      {aberto && <div className="contato-painel" id="contato-painel" ref={painel} role="dialog" aria-label="Fale comigo">
        <div className="contato-topo">
          <strong>Vamos editar o seu <span>projeto?</span></strong>
          <p>Me conta qual é o seu projeto que logo te respondo.</p>
        </div>
        <a className="contato-item contato-item-principal" href={linkWhats()} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />Conversar no WhatsApp</a>
        <a className="contato-item" href="#briefing" onClick={() => setAberto(false)}><ClipboardList aria-hidden="true" />Preencher o briefing</a>
        <a className="contato-item" href={`mailto:${EMAIL}`}><Mail aria-hidden="true" />Mandar um e-mail</a>
        <a className="contato-item" href={BEHANCE} target="_blank" rel="noreferrer"><ArrowRight aria-hidden="true" />Ver o Behance</a>
      </div>}
      <button type="button" className="contato-botao" aria-expanded={aberto} aria-controls="contato-painel"
        aria-label={aberto ? "Fechar o contato" : "Fale comigo"} onClick={() => setAberto(a => !a)}>
        {aberto ? <X aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
        <span className="contato-pulso" aria-hidden="true" />
      </button>
    </div>
  );
}

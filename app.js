/* =====================================================================
   OS Granjas — protótipo de interface (do zero)
   Usa a mesma API do sistema real (sb.from / sb.rpc / sb.functions),
   aqui ligada a um simulador com dados de exemplo.
   ===================================================================== */
"use strict";
const C = window.CONFIG;
const VERSAO = "9.9.8";
// Toda chamada ao servidor tem prazo: com sinal fraco, em vez de ficar "carregando" para sempre, avisa e deixa tentar de novo
function fetchComPrazo(url, opts = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  opts.signal?.addEventListener("abort", () => c.abort());
  return fetch(url, { ...opts, signal: c.signal }).finally(() => clearTimeout(t));
}
const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { global: { fetch: fetchComPrazo } });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TZ = "America/Sao_Paulo";
const isMob = () => matchMedia("(max-width: 860px)").matches;

/* ---------------- ícones (traço Lucide) ---------------- */
const P = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  list: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  cog: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkc: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9"/>',
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  send: '<path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.03.94l7.93 3.18a2 2 0 0 1 1.11 1.11zM21.85 2.15 10.91 13.09"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73zM12 22V12"/><path d="m3.3 7 7.7 4.73a2 2 0 0 0 2 0L20.7 7"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  fan: '<path d="M10.83 12.66a2 2 0 1 1 2.34-3.32M12 12c-4 0-7-2-7-5a3 3 0 0 1 6 0M12 12c0 4-2 7-5 7a3 3 0 0 1 0-6M12 12c4 0 7 2 7 5a3 3 0 0 1-6 0M12 12c0-4 2-7 5-7a3 3 0 0 1 0 6"/>',
  wheat: '<path d="M2 22 16 8M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  blinds: '<path d="M3 3h18M20 7H8M20 11H8M10 19h10M8 15h12M4 3v14"/><circle cx="4" cy="19" r="2"/>',
  cloud: '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.24M16 14v6M8 14v6M12 16v6"/>',
  silo: '<path d="M6 21V8a6 6 0 0 1 12 0v13M4 21h16M6 12h12M6 16h12"/>',
  roof: '<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>',
  gate: '<path d="M3 21V5M21 21V5M3 9h18M3 15h18M8 9v6M13 9v6M18 9v6"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  coffee: '<path d="M10 2v2M14 2v2M6 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  wifioff: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M2 2l20 20"/>',
  bell: '<path d="M10.27 21a2 2 0 0 0 3.46 0M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  sheet: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  battery: '<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
};
const ic = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------------- domínio ---------------- */
const STATUS = {
  "ABERTA": { rot: "Aberta", c: "var(--s-aberta)", i: "inbox" },
  "DIRECIONADA": { rot: "Direcionada", c: "var(--s-direcionada)", i: "send" },
  "EM ATENDIMENTO": { rot: "Em atendimento", c: "var(--s-atendimento)", i: "tool" },
  "AGUARDANDO CONFIRMAÇÃO": { rot: "Aguardando confirmação", c: "var(--s-aguardando)", i: "clock" },
  "PENDENTE DE ATENDIMENTO": { rot: "Pendente", c: "var(--s-pendente)", i: "undo" },
  "CONCLUÍDA": { rot: "Concluída", c: "var(--s-concluida)", i: "checkc" },
  "CANCELADA": { rot: "Cancelada", c: "#8B8079", i: "x" },
};
// Cancelar: gestor/admin antes do serviço começar; técnico só a própria OS, enquanto ninguém iniciou
const MOTIVO_CANC = { RESOLVIDA: "Já resolvida em preventiva ou em outra OS", ENGANO: "Aberta por engano ou duplicada", NAO_MANUT: "Não é serviço de manutenção", OUTRO: "Outro motivo" };
const podeCancelar = (o) => (tem("gestor") || tem("admin")) ? ["ABERTA", "DIRECIONADA", "PENDENTE DE ATENDIMENTO"].includes(o.status)
  : tem("tecnico") && o.solicitante_id === S.eu.id && ["ABERTA", "DIRECIONADA"].includes(o.status);
const ABERTOS = ["ABERTA", "DIRECIONADA", "EM ATENDIMENTO", "AGUARDANDO CONFIRMAÇÃO", "PENDENTE DE ATENDIMENTO"];
const PRIO = {
  EMERGENCIA: { rot: "Emergência", n: 4, desc: "Risco imediato às aves ou às pessoas: sem água, ventilação ou energia; risco elétrico." },
  ALTA: { rot: "Alta", n: 3, desc: "Afeta o lote, mas há contorno provisório." },
  MEDIA: { rot: "Média", n: 2, desc: "Atrapalha a rotina, sem efeito direto no lote nos próximos dias." },
  BAIXA: { rot: "Baixa", n: 1, desc: "Pode ser programada: cerca, pintura, roçada, aviário vazio." },
};
const PCOR = { EMERGENCIA: "#D11A2A", ALTA: "#D9590B", MEDIA: "#C9A227", BAIXA: "#9AA0A8" };
const PERFIS = {
  tecnico: { nome: "Técnico Agropecuário", faz: "abre e confirma OS" },
  gestor: { nome: "Gestor de Manutenção", faz: "classifica e direciona" },
  manutentor: { nome: "Manutentor", faz: "executa OS" },
  gerente: { nome: "Gerente das Granjas", faz: "acompanha o painel" },
  admin: { nome: "Administrador", faz: "gerencia acessos" },
};
const EQUIP = [
  ["Linha de ração", "wheat"], ["Linha de água / bebedouros", "drop"], ["Comedouros", "wheat"], ["Exaustores / ventilação", "fan"],
  ["Cortinas", "blinds"], ["Nebulização / resfriamento", "cloud"], ["Aquecimento / fornalha", "flame"], ["Elétrica / iluminação", "zap"],
  ["Silo", "silo"], ["Estrutura / telhado", "roof"], ["Portão / cerca", "gate"], ["Gerador", "battery"],
];
// Pausas do atendimento (lim = minutos a partir dos quais o cartão alerta)
const MOTIVOS = {
  ALMOCO: { rot: "Almoço / intervalo", i: "coffee", lim: 90 },
  PECA: { rot: "Aguardando peça ou material", i: "box", lim: null },
  EXPEDIENTE: { rot: "Fim do expediente", i: "moon", lim: 16 * 60 },
  OUTRA_OS: { rot: "Atender outra OS", i: "alert", lim: null },
  OUTRO: { rot: "Outro motivo", i: "dots", lim: 120 },
  // etapas do atendimento: contam como TRABALHO (horas), mas não como execução do serviço
  DESLOCAMENTO: { rot: "Deslocamento", i: "truck", lim: 90, etapa: "Em deslocamento", volta: "Cheguei · iniciar serviço" },
  MATERIAL: { rot: "Buscando material (almoxarifado)", i: "box", lim: 60, etapa: "Buscando material", volta: "Voltei · continuar serviço" },
};
const ehEtapa = (m) => !!MOTIVOS[m]?.etapa;
const pausaMin = (o) => (o.pausada_em ? (Date.now() - new Date(o.pausada_em)) / 6e4 : 0);
const pausaLonga = (o) => o.pausada_em && MOTIVOS[o.pausa_motivo]?.lim != null && pausaMin(o) > MOTIVOS[o.pausa_motivo].lim;
const UNIDADES = ["un", "m", "kg", "L", "pç", "cx", "rolo", "par"];

/* ---------------- formatação ---------------- */
const fmtD = (ts) => ts ? new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(ts)) : "—";
const osId = (n) => `OS-${String(n).padStart(4, "0")}`;
const fmtDH = (ts) => ts ? new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(ts)).replace(",", " ·") : "—";
function fmtMin(m) {
  if (m == null || isNaN(m)) return "—";
  m = Math.max(0, Math.round(+m));
  if (m < 60) return `${m} min`;
  if (m < 1440) { const h = Math.floor(m / 60), r = m % 60; return r ? `${h} h ${r} min` : `${h} h`; }
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return h ? `${d} d ${h} h` : `${d} d`;
}
const idade = (ts) => fmtMin((Date.now() - new Date(ts)) / 6e4);
const idadeCurta = (ts) => { const m = (Date.now() - new Date(ts)) / 6e4; if (m < 60) return `há ${Math.max(1, Math.round(m))} min`; if (m < 48 * 60) return `há ${Math.floor(m / 60)} h`; return `há ${Math.floor(m / 1440)} dias`; };
const nomeU = (id) => (id && S.usuarios[id] ? S.usuarios[id].nome : "—");
// avatar com foto (quando houver) ou iniciais
const av = (id, cls = "") => { const u = S.usuarios[id]; return u?.foto ? `<span class="avatar ${cls}"><img src="${u.foto}" alt=""></span>` : `<span class="avatar ${cls}">${ini(u?.nome)}</span>`; };
const ini = (n) => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
const nomeN = (id) => S.nucleoPorId[id]?.nome ?? "—";
const local = (l) => { const v = [...(l || [])].sort((a, b) => a - b); return !v.length ? "Toda a granja" : v.length === 1 ? `Aviário ${v[0]}` : `Aviários ${v.join(", ")}`; };
const localCurto = (l) => { const v = [...(l || [])].sort((a, b) => a - b); return !v.length ? "Granja toda" : `Av. ${v.join(", ")}`; };
const sev = (p) => p ? `<span class="sev" style="--pc:${PCOR[p]}">${PRIO[p].rot}</span>` : `<span class="sev none">A classificar</span>`;
const stTag = (s, o) => ehPredial(o) ? `<span class="st predial">${ic("home")}Com o serviço predial</span>` : o?.pausada_em && s === "EM ATENDIMENTO" && ehEtapa(o.pausa_motivo)
  ? `<span class="st etapa${pausaLonga(o) ? " longa" : ""}">${ic(MOTIVOS[o.pausa_motivo].i)}${MOTIVOS[o.pausa_motivo].etapa} · ${fmtMin(pausaMin(o))}</span>`
  : o?.pausada_em && s === "EM ATENDIMENTO"
  ? `<span class="st pausa${pausaLonga(o) ? " longa" : ""}">${ic("pause")}Pausada · ${MOTIVOS[o.pausa_motivo].rot.split(" /")[0].split(" ou")[0]} · ${fmtMin(pausaMin(o))}</span>`
  : `<span class="st" style="--sc:${STATUS[s].c}">${ic(STATUS[s].i)}${STATUS[s].rot}</span>`;
const eqIcon = (e) => (EQUIP.find(([n]) => n === e) || [0, "cog"])[1];
const hojeISO = (d = 0) => new Date(Date.now() + d * 864e5).toLocaleDateString("sv-SE", { timeZone: TZ });

/* ---------------- estado ---------------- */
const S = { eu: null, nucleos: [], nucleoPorId: {}, usuarios: {}, rota: null, sel: null, tok: 0, lista: { grupo: "abertas", q: "", nuc: "", prio: "" } };
const tem = (p) => S.eu?.perfis.includes(p);
const podeVerTudo = () => tem("gestor") || tem("gerente") || tem("admin");

function toast(msg, bad = false) {
  const t = $("#toast"); t.innerHTML = `${ic(bad ? "alert" : "checkc")}<span>${esc(msg)}</span>`; t.className = "on" + (bad ? " bad" : "");
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ""), bad ? 5000 : 2600);
}
const erroRede = (e) => /fetch|network|abort|timeout|Load failed/i.test(e?.message || e?.name || String(e));
const errMsg = (e) => { const m = e?.message || String(e); return erroRede(e) ? (navigator.onLine ? "O servidor demorou para responder. Verifique o sinal e tente de novo." : "Sem conexão. Verifique a internet e tente de novo.") : m; };
async function rpc(n, a) { const { data, error } = await sb.rpc(n, a); if (error) throw error; return data; }
// O Supabase devolve no máximo 1.000 linhas por consulta: busca em partes até acabar (painel, relatórios, controles)
async function todas(q, limite = 200000) {
  const LOTE = 1000; let tudo = [];
  for (let i = 0; i < limite; i += LOTE) {
    const { data, error } = await q.range(i, i + LOTE - 1);
    if (error) return { data: null, error };
    tudo = tudo.concat(data || []);
    if (!data || data.length < LOTE) break;
  }
  return { data: tudo, error: null };
}
// OS preventivas: ids (são poucas) para separar corretiva × preventiva no painel e no relatório
async function idsPreventivas() { const { data } = await todas(sb.from("ordens_servico").select("id").eq("tipo", "PREVENTIVA").order("id")); return new Set((data || []).map((x) => x.id)); }
const filtroTipo = (tipo, prev, id) => !tipo || (tipo === "PREVENTIVA" ? prev.has(id) : !prev.has(id));
async function busy(btn, fn) { btn.disabled = true; try { await fn(); } catch (e) { toast(errMsg(e), true); } finally { btn.disabled = false; } }

/* ---------------- login ---------------- */
function telaLogin(msg = "") {
  S.eu = null; S.tok++;
  const chk = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
  $("#app").innerHTML = `
  <section class="login">
    <div class="login-marca">
      <img src="${C.LOGO}" alt="${esc(C.NOME_EMPRESA)}">
      <h1>${esc(C.NOME_SISTEMA)}</h1>
      <p>Abertura e acompanhamento das ordens de serviço de manutenção dos núcleos.</p>
      <ul class="login-pontos"><li>${chk}Abra a OS direto da granja, pelo celular</li><li>${chk}Acompanhe cada etapa do atendimento</li><li>${chk}Histórico completo de cada serviço</li></ul>
    </div>
    <div class="login-lado">
      <form class="caixa-login" id="fLogin">
        ${S.status?.em_manutencao ? `<div class="note" style="margin-bottom:14px"><b>Sistema em manutenção.</b> ${esc(S.status.mensagem || "Voltamos em breve.")} Só administradores conseguem entrar agora.</div>` : ""}
        <h2>Entrar</h2>
        <p class="sub-login">Use o usuário e a senha fornecidos pelo administrador.</p>
        <label class="lg">Usuário<span class="campo-ic">${ic("user", "")}<input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ex.: joao.silva"></span></label>
        <label class="lg">Senha<span class="campo-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
          <input name="senha" type="password" autocomplete="current-password" placeholder="Sua senha"><button type="button" class="ver-senha" id="verSenha">Mostrar</button></span></label>
        <p class="err" id="erroLogin">${esc(msg)}</p>
        <button class="btn-login" type="submit">Entrar</button>
        <p class="login-rodape">Esqueceu a senha? Fale com o administrador do sistema.</p>
        ${window.DEMO ? `<div class="demo-users">Demonstração — entre como:<div>
          ${[["joao", "João", "Técnico"], ["marcos", "Marcos", "Gestor"], ["pedro", "Pedro", "Manutentor"], ["rafael", "Rafael", "Manutentor"], ["ana", "Ana", "Gerente"], ["admin", "Admin", "Administrador"]]
            .map(([l, n, p]) => `<button type="button" data-l="${l}"><b>${n}</b><span>${p}</span></button>`).join("")}
        </div></div>` : ""}
      </form>
    </div>
  </section>`;
  const f = $("#fLogin");
  $("#verSenha").onclick = (e) => { const m = f.senha.type === "password"; f.senha.type = m ? "text" : "password"; e.currentTarget.textContent = m ? "Ocultar" : "Mostrar"; };
  if ($(".demo-users")) $(".demo-users").onclick = (e) => { const b = e.target.closest("[data-l]"); if (b) { f.login.value = b.dataset.l; f.senha.value = "demo"; f.requestSubmit(); } };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: `${f.login.value.trim().toLowerCase()}@${C.DOMINIO_LOGIN}`, password: f.senha.value });
    if (error) { $("#erroLogin").textContent = /banned/i.test(error.message) ? "Seu acesso foi retirado. Procure o administrador." : "Usuário ou senha incorretos."; return; }
    iniciar();
  };
}

// usuários sem a foto (a lista fica leve mesmo com muita gente); as fotos vêm do cache local e só baixam quando mudam
const COLS_USU = "id,nome,login,perfis,ativo,excluido_em,foto_em,push_em";
// Ajudantes: equipe de apoio do manutentor líder (sem login). Recebem as mesmas horas do atendimento.
async function carregarAjudantes() {
  const { data, error } = await sb.from("ajudantes").select("id,nome,ativo").order("nome");
  S.ajudantes = error ? {} : Object.fromEntries(data.map((a) => [a.id, a]));
}
const nomeAj = (id) => S.ajudantes?.[id]?.nome || "Ajudante";
const ajAtivos = () => Object.values(S.ajudantes || {}).filter((a) => a.ativo);
function chipsAjudantes(sel = []) {
  const lst = ajAtivos();
  if (!lst.length) return `<div class="note">Nenhum ajudante cadastrado ainda. O administrador cadastra em <b>Usuários → Ajudantes</b>.</div>`;
  return `<div class="aj-chips" id="ajs">${lst.map((a) => `<button type="button" class="aj-chip" data-aj="${a.id}" aria-pressed="${sel.includes(a.id)}">${ic("user")}${esc(a.nome)}</button>`).join("")}</div>`;
}
const ligarChips = (el) => $("#ajs", el)?.addEventListener("click", (e) => { const b = e.target.closest("[data-aj]"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); });
const lerChips = (el) => $$("#ajs .aj-chip[aria-pressed=true]", el).map((b) => b.dataset.aj);
// Líder de apoio: outro manutentor que acompanha o serviço. As horas dele contam só enquanto apoia
// (se iniciar ou retomar a própria OS, o apoio encerra sozinho) — nunca em dobro.
async function ocupacaoAgora() {
  const { data } = await sb.from("ordens_servico").select("id,manutentor_id,pausada_em").eq("status", "EM ATENDIMENTO").range(0, 999);
  return Object.fromEntries((data || []).filter((o) => !o.pausada_em).map((o) => [o.manutentor_id, `em andamento na ${osId(o.id)}`]));
}
function chipsApoio(sel = [], excluir = [], ocup = {}) {
  const lst = Object.values(S.usuarios).filter((u) => u.ativo && !u.excluido_em && u.perfis.includes("manutentor") && !excluir.includes(u.id)).sort((a, b) => a.nome.localeCompare(b.nome));
  if (!lst.length) return `<div class="muted" style="font-size:13px">Nenhum outro manutentor disponível.</div>`;
  return `<div class="aj-chips" id="aps">${lst.map((u) => `<button type="button" class="aj-chip ap" data-ap="${u.id}" aria-pressed="${sel.includes(u.id)}">${ic("tool")}${esc(u.nome)}${ocup[u.id] ? `<em>${ocup[u.id]}</em>` : ""}</button>`).join("")}</div>`;
}
const ligarApoio = (el) => $("#aps", el)?.addEventListener("click", (e) => { const b = e.target.closest("[data-ap]"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); });
const lerApoio = (el) => $$("#aps .aj-chip[aria-pressed=true]", el).map((b) => b.dataset.ap);
const NOTA_APOIO = `<p class="muted" style="font-size:12.5px;margin-top:8px">O líder de apoio soma horas só enquanto apoia. Se ele iniciar ou retomar a própria OS, o apoio encerra sozinho, então <b>nunca conta em dobro</b>.</p>`;
async function carregarUsuarios() {
  const { data, error } = await sb.from("usuarios").select(COLS_USU).order("nome");
  if (error) throw error;
  let cache = {}; try { cache = JSON.parse(localStorage.getItem("osg_fotos") || "{}"); } catch {}
  const faltam = data.filter((u) => u.foto_em && cache[u.id]?.em !== u.foto_em).map((u) => u.id);
  if (faltam.length) {
    const { data: f } = await sb.from("usuarios").select("id,foto,foto_em").in("id", faltam);
    (f || []).forEach((x) => (cache[x.id] = { em: x.foto_em, foto: x.foto }));
    try { localStorage.setItem("osg_fotos", JSON.stringify(cache)); } catch {}
  }
  S.usuarios = Object.fromEntries(data.map((u) => [u.id, { ...u, foto: u.foto_em ? cache[u.id]?.foto || null : null }]));
}
async function statusSistema() {
  try { const { data, error } = await sb.from("app_status").select("*").maybeSingle(); return error ? { erro: error } : data || {}; }
  catch (e) { return { erro: e }; }
}
async function iniciar() {
  const st = await statusSistema();
  if (st.erro && erroRede(st.erro)) return telaForaDoAr();
  S.status = st;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return telaLogin();
  const { data: eu, error: eEu } = await sb.from("usuarios").select(COLS_USU).eq("id", session.user.id).maybeSingle();
  if (eEu && erroRede(eEu)) return telaForaDoAr();
  if (!eu?.ativo || eu.excluido_em || !eu.perfis.length) { await sb.auth.signOut(); return telaLogin("Seu usuário não tem acesso liberado. Procure o administrador."); }
  S.eu = eu;
  if (st.em_manutencao && !eu.perfis.includes("admin")) return telaManutencao(st);
  const [n, g, c, j] = await Promise.all([sb.from("nucleos").select("*").order("nome"), sb.from("galpoes").select("*").order("numero"),
    sb.from("carros_almoxarifado").select("*").order("codigo"), sb.from("jornada_config").select("*").maybeSingle(), carregarUsuarios(), carregarAjudantes(), carregarJornadas()]);
  if (n.error || g.error) return telaForaDoAr();
  S.nucleos = n.data.map((x) => ({ ...x, galpoes: g.data.filter((y) => y.nucleo_id === x.id).map((y) => y.numero) }));
  S.nucleoPorId = Object.fromEntries(S.nucleos.map((x) => [x.id, x]));
  S.carros = (c.data || []).filter((x) => x.ativo); S.carroNome = Object.fromEntries((c.data || []).map((x) => [x.codigo, x.nome]));
  S.jornada = j.data || { fim_expediente: "17:00:00", almoco_max_min: 120 };
  MOTIVOS.ALMOCO.lim = S.jornada.almoco_max_min;
  vigiarAcesso();
  const r = rotas();
  ir(r.find((x) => x.id === S.rota) ? S.rota : r[0].id);
  setTimeout(sugerirNotificacoes, 1500);
  const mOs = location.hash.match(/#os=(\d+)/);
  if (mOs) { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => abrirOS(+mOs[1]), 500); }
}
// toque na notificação com o app já aberto: o service worker manda abrir a OS
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { const m = String(e.data?.abrirOS || "").match(/os=(\d+)/); if (m && S.eu) abrirOS(+m[1]); });
// Telas de "fora do ar": manutenção programada (ligada pelo admin) e servidor sem resposta. Ambas se atualizam sozinhas.
function telaAviso({ icone, titulo, texto, detalhe = "", seg = 30, acao }) {
  clearInterval(telaAviso.t); S.eu = S.eu && acao === "manut" ? S.eu : null;
  $$(".sheet-wrap, .page").forEach((x) => x.remove());
  $("#app").innerHTML = `<section class="fora"><div class="fora-box">
    <img src="${C.LOGO}" alt="${esc(C.NOME_EMPRESA)}">
    <div class="fora-ic">${ic(icone)}</div><h1>${titulo}</h1><p>${texto}</p>${detalhe ? `<div class="fora-msg">${detalhe}</div>` : ""}
    <p class="fora-cont" id="foraCont"></p>
    <button class="btn btn-primary" id="foraTentar">${ic("refresh")}Tentar agora</button>
    ${acao === "manut" ? `<button class="btn btn-ghost" id="foraSair">Entrar com outro usuário</button>` : ""}</div></section>`;
  let falta = seg;
  const tick = () => { $("#foraCont").textContent = `Nova tentativa automática em ${falta} s`; if (--falta < 0) { clearInterval(telaAviso.t); iniciar().catch(() => telaForaDoAr()); } };
  tick(); telaAviso.t = setInterval(tick, 1000);
  $("#foraTentar").onclick = () => { clearInterval(telaAviso.t); $("#foraCont").textContent = "Conectando…"; iniciar().catch(() => telaForaDoAr()); };
  $("#foraSair")?.addEventListener("click", () => { clearInterval(telaAviso.t); sair(); });
}
function telaManutencao(st) {
  telaAviso({ icone: "tool", titulo: "Sistema em manutenção", acao: "manut",
    texto: "Estamos fazendo uma atualização. O app volta sozinho assim que terminar — não precisa fazer nada.",
    detalhe: st?.mensagem ? esc(st.mensagem) : "", seg: 30 });
}
function telaForaDoAr() {
  const off = !navigator.onLine;
  telaAviso({ icone: off ? "wifioff" : "cloud", titulo: off ? "Sem internet" : "Sistema temporariamente fora do ar",
    texto: off ? "Seu celular está sem conexão. Assim que a internet voltar, o app reconecta sozinho."
      : "Não conseguimos falar com o servidor agora. Pode ser uma instabilidade passageira ou uma atualização em andamento. Aguarde: o app tenta de novo sozinho.",
    detalhe: "Nada do que já foi registrado se perde: tudo fica guardado no banco de dados.", seg: 20 });
}

// Bloqueio vale na hora: o banco já nega os dados; aqui o app confere o acesso a cada minuto e ao voltar para a tela
function vigiarAcesso() {
  clearInterval(vigiarAcesso.t);
  const conferir = async () => {
    if (!S.eu || $(".fora")) return;
    let { data, error } = await sb.from("usuarios").select("ativo,excluido_em").eq("id", S.eu.id).maybeSingle();
    if (error && !erroRede(error)) {   // token vencido (celular parado muito tempo): renova antes de desistir
      await sb.auth.refreshSession().catch(() => {});
      ({ data, error } = await sb.from("usuarios").select("ativo,excluido_em").eq("id", S.eu.id).maybeSingle());
      if (error && !erroRede(error)) return sair("Sua sessão expirou. Entre novamente.");
    }
    if (!error && (!data || !data.ativo || data.excluido_em)) return sair("Seu acesso foi retirado pelo administrador.");
    const st = await statusSistema();
    if (!st.erro) { S.status = st; if (st.em_manutencao && !tem("admin")) return telaManutencao(st); }
    const bm = $("#bannerManut"); if (bm) bm.hidden = !(st.em_manutencao && tem("admin")); pintarAvisoApp();
  };
  vigiarAcesso.t = setInterval(conferir, 60000);
  if (!vigiarAcesso.ligado) { vigiarAcesso.ligado = true; document.addEventListener("visibilitychange", () => { if (!document.hidden) conferir(); }); }
}
// Atualizar: botão no topo e automático ao voltar para o app depois de alguns minutos
async function atualizarTudo() {
  const b = $("#btnAtualizar"); b?.classList.add("girando");
  try { await carregarUsuarios(); await carregarAjudantes(); recarregar(); toast("Atualizado."); } catch (e) { toast(errMsg(e), true); }
  setTimeout(() => $("#btnAtualizar")?.classList.remove("girando"), 600);
}
let saiuEm = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { saiuEm = Date.now(); return; }
  if (S.eu && saiuEm && Date.now() - saiuEm > 120000 && !$(".sheet-wrap") && !$(".page")) recarregar();
});
// Sem internet: faixa no topo; ao voltar, atualiza sozinho
function avisoConexao() {
  let f = $("#offline");
  if (!f) { f = document.createElement("div"); f.id = "offline"; f.innerHTML = `${ic("wifioff")}<span><b>Sem internet.</b> Você pode ver o que já está na tela, mas abrir, direcionar, iniciar, pausar ou finalizar só funciona com conexão.</span>`; document.body.appendChild(f); }
  f.classList.toggle("on", !navigator.onLine);
}
addEventListener("offline", avisoConexao);
addEventListener("online", () => { avisoConexao(); if (S.eu) { toast("Conexão restabelecida."); recarregar(); } });
function relatarErro(e) {
  console.error(e);
  if (!S.eu || erroRede(e)) return;
  clearTimeout(relatarErro.t); relatarErro.t = setTimeout(() => toast("Algo não saiu como esperado. Toque em Atualizar (↻) e tente de novo.", true), 80);
}
addEventListener("error", (e) => relatarErro(e.error || e.message));
addEventListener("unhandledrejection", (e) => relatarErro(e.reason));
async function sair(msg) { clearInterval(vigiarAcesso.t); S.eu = null; S.avisou = false; S.avisos = null; badgesEm = 0; $$(".sheet-wrap, .page").forEach((x) => x.remove()); await sb.auth.signOut(); telaLogin(msg); }
// a rolagem acontece dentro do app (não na página), o que mantém a barra inferior no lugar no iOS e no Android
const rolagem = () => $(".main") || document.scrollingElement;
// carregando: barra fina no topo enquanto houver esqueleto na tela; mensagem depois de 3 s e 10 s
(function indicadorCarga() {
  let ini = 0, t3, t10;
  const barra = Object.assign(document.createElement("div"), { id: "cargaBarra", hidden: true }); document.body.append(barra);
  const msg = (txt, retry) => { const alvo = document.querySelector(".skel"); if (!alvo) return; let m = document.getElementById("cargaMsg");
    if (!m) { m = document.createElement("div"); m.id = "cargaMsg"; } alvo.parentElement.insertBefore(m, alvo);
    m.className = retry ? "lento" : ""; m.innerHTML = `${ic(retry ? "wifi" : "refresh")}<span>${txt}</span>${retry ? `<button class="btn btn-sm">Tentar de novo</button>` : ""}`;
    if (retry) m.querySelector("button").onclick = () => recarregar(); };
  const checar = () => { const carregando = !!document.querySelector(".skel, .carregando");
    if (carregando && !ini) { ini = Date.now(); barra.hidden = false; barra.className = "on";
      t3 = setTimeout(() => msg("Carregando as informações…"), 3000);
      t10 = setTimeout(() => msg("Conexão lenta. Continuamos tentando…", true), 10000); }
    if (!carregando && ini) { ini = 0; clearTimeout(t3); clearTimeout(t10); barra.className = "fim"; setTimeout(() => { if (!ini) barra.hidden = true; }, 350); document.getElementById("cargaMsg")?.remove(); } };
  new MutationObserver(() => requestAnimationFrame(checar)).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
})();
// celular: puxar a tela para baixo (no topo) atualiza
(function puxarParaAtualizar() {
  let y0 = null, dy = 0, ind = null;
  const alvo = (e) => e.target.closest?.(".main") && !document.querySelector(".sheet-wrap, .page");
  addEventListener("touchstart", (e) => { if (!S.eu || !isMob() || !alvo(e) || rolagem().scrollTop > 0) return; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  addEventListener("touchmove", (e) => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy < 8) return;
    ind ??= Object.assign(document.createElement("div"), { className: "ptr", innerHTML: `${ic("refresh")}<span></span>` }); if (!ind.isConnected) document.body.append(ind);
    const p = Math.min(1, dy / 90); ind.style.setProperty("--p", p); ind.classList.toggle("pronto", p >= 1);
    ind.querySelector("span").textContent = p >= 1 ? "Solte para atualizar" : S.atualizadoEm ? `Atualizado às ${new Date(S.atualizadoEm).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : "Puxe para atualizar"; }, { passive: true });
  addEventListener("touchend", () => { if (y0 == null) return; const ok = dy >= 90; y0 = null;
    if (!ind?.isConnected) return; if (ok) { ind.classList.add("girando"); ind.querySelector("span").textContent = "Atualizando…"; Promise.resolve(recarregar()).finally(() => setTimeout(() => ind.remove(), 500)); } else ind.remove(); });
})();

/* ---------------- navegação ---------------- */
function rotas() {
  const r = [];
  if (tem("tecnico") || tem("gestor") || tem("manutentor")) r.push({ id: "inicio", rot: "Início", i: "home" });
  r.push({ id: "ordens", rot: tem("tecnico") && !podeVerTudo() ? "Minhas OS" : tem("manutentor") && !podeVerTudo() ? "Histórico" : "Ordens", i: "list" });
  if (podeVerTudo()) r.push({ id: "painel", rot: "Painel", i: "chart" });
  if (tem("admin")) r.push({ id: "controles", rot: "Controles", i: "box" }, { id: "usuarios", rot: "Usuários", i: "users" });
  if (podeVerTudo()) r.splice(r.findIndex((x) => x.id === "painel") + 1, 0, { id: "relatorios", rot: "Relatórios", i: "file" });
  if (tem("gerente") && !tem("gestor") && !tem("admin")) r.unshift(r.splice(r.findIndex((x) => x.id === "painel"), 1)[0]);
  return r;
}
const TITULOS = {
  inicio: () => ["Início", "O que precisa da sua atenção agora"],
  ordens: () => [tem("tecnico") && !podeVerTudo() ? "Minhas OS" : "Ordens de serviço", "Busque e acompanhe as OS"],
  painel: () => (ehDesk() ? ["Painel de gestão", "Visão consolidada da manutenção das granjas"] : ["Painel", "Tempos, classificação, equipe e locais"]),
  usuarios: () => ["Usuários", "Quem acessa o sistema e o que pode fazer"],
  relatorios: () => (ehDesk() ? ["Relatórios", "Individuais por manutentor e consolidado"] : ["Relatórios", "Resumo consolidado para exportar em PDF ou Excel"]),
  controles: () => ["Controles", "Materiais dos carros e jornada da equipe"],
};
/* =====================================================================
   VISÃO WEB (computador) — Painel de gestão e Relatórios individuais.
   No celular nada muda: as telas antigas continuam valendo.
   ===================================================================== */
const ehDesk = () => matchMedia("(min-width: 861px)").matches;
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const MES3 = MESES.map((m) => m.slice(0, 3));
const DIAS3 = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const W_COR = { abertas: "#CBD5E1", concl: "#1E293B", backlog: "#C8102E", serv: "#1E293B", des: "#94A3B8", mat: "#CBD5E1", par: "#EEF2F6", destaque: "#C8102E", destaque2: "#F4B5BB" };
const W_SIT = { "ABERTA": "#1E293B", "DIRECIONADA": "#475569", "EM ATENDIMENTO": "#94A3B8", "AGUARDANDO CONFIRMAÇÃO": "#CBD5E1", "PENDENTE DE ATENDIMENTO": "#C8102E" };

function wFiltro() {
  if (!S.wf) { const h = new Date(); S.wf = { ano: h.getFullYear(), mes: h.getMonth() + 1, nuc: "", tipo: "" }; }
  return S.wf;
}
function wFaixa(f) {
  const ini = f.mes ? new Date(f.ano, f.mes - 1, 1) : new Date(f.ano, 0, 1), fim = f.mes ? new Date(f.ano, f.mes, 1) : new Date(f.ano + 1, 0, 1);
  const ant = f.mes ? new Date(f.ano, f.mes - 2, 1) : new Date(f.ano - 1, 0, 1);
  const t0 = f.mes ? new Date(f.ano, f.mes - 12, 1) : new Date(f.ano, 0, 1);
  return { ini, fim, ant, t0, rot: f.mes ? `${MESES[f.mes - 1]} de ${f.ano}` : `Ano de ${f.ano}`, rotAnt: f.mes ? `${MESES[(f.mes + 10) % 12]}` : `${f.ano - 1}` };
}
const wDentro = (ts, a, b) => ts && new Date(ts) >= a && new Date(ts) < b;
const wReal = (a, b) => (a && b ? Math.max(0, (new Date(b) - new Date(a)) / 6e4) : 0);

// barra de filtros (Ano, Mês, Granja, Tipo) usada no Painel e nos Relatórios
function wBarraFiltros(extra = "") {
  const f = wFiltro(), anoAtual = new Date().getFullYear();
  return `<div class="wf">
    <label><span>Ano</span><select id="wAno">${[anoAtual, anoAtual - 1, anoAtual - 2].map((a) => `<option ${a === f.ano ? "selected" : ""}>${a}</option>`).join("")}</select></label>
    <label><span>Mês</span><select id="wMes"><option value="0" ${!f.mes ? "selected" : ""}>Ano inteiro</option>${MESES.map((m, i) => `<option value="${i + 1}" ${f.mes === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></label>
    <label><span>Granja</span><select id="wNuc"><option value="">Todas as granjas</option>${S.nucleos.map((n) => `<option value="${n.id}" ${String(f.nuc) === String(n.id) ? "selected" : ""}>${esc(n.nome)}</option>`).join("")}</select></label>
    <label><span>Tipo</span><select id="wTipo"><option value="">Corretivas e preventivas</option><option value="CORRETIVA" ${f.tipo === "CORRETIVA" ? "selected" : ""}>Só corretivas</option><option value="PREVENTIVA" ${f.tipo === "PREVENTIVA" ? "selected" : ""}>Só preventivas</option></select></label>
    ${extra}</div>`;
}
function wLigarFiltros(fn) {
  const f = wFiltro();
  $("#wAno").onchange = (e) => { f.ano = +e.target.value; fn(); };
  $("#wMes").onchange = (e) => { f.mes = +e.target.value; fn(); };
  $("#wNuc").onchange = (e) => { f.nuc = e.target.value; fn(); };
  $("#wTipo").onchange = (e) => { f.tipo = e.target.value; fn(); };
}

// ---------- dados (uma consulta para as duas telas)
async function wCarregar() {
  const f0 = wFiltro(), chave = JSON.stringify(f0);
  if (S.wCache && S.wCache.chave === chave && Date.now() - S.wCache.em < 60e3) return S.wCache.D;
  const D = await wCarregarBanco(); S.wCache = { chave, em: Date.now(), D }; return D;
}
async function wCarregarBanco() {
  const f = wFiltro(), F = wFaixa(f), desde = new Date(Math.min(F.t0, F.ant)).toISOString();
  const [rL, rA, rP, rAb, rAp, rNr, rOs, rOs2] = await Promise.all([
    todas(sb.from("vw_os_lead").select("*").gte("aberta_em", desde).lt("aberta_em", F.fim.toISOString()).order("id")),
    todas(sb.from("os_atendimentos").select("*").gte("direcionada_em", desde).order("id")),
    todas(sb.from("os_pausas").select("*").gte("inicio", desde).order("id")),
    todas(sb.from("vw_os_lead").select("*").in("status", ABERTOS).order("id")),
    todas(sb.from("os_apoios").select("*").gte("inicio", desde).order("id")),
    todas(sb.from("os_historico").select("os_id,em,detalhe").eq("evento", "Técnico informou que não foi resolvido").gte("em", desde).order("id")),
    todas(sb.from("ordens_servico").select("id,tipo,descricao,predial,predial_obs,pausada_em,pausa_motivo,cancelada_em,cancelada_por,cancel_motivo,cancel_detalhe").gte("aberta_em", desde).order("id")),
    todas(sb.from("ordens_servico").select("id,tipo,descricao,predial,predial_obs,pausada_em,pausa_motivo").in("status", ABERTOS).order("id")),
  ]);
  const extra = new Map([...(rOs.data || []), ...(rOs2.data || [])].map((o) => [o.id, o]));   // a view não traz tipo/descrição: completa aqui
  [rL, rAb].forEach((r) => (r.data || []).forEach((o) => { const x = extra.get(o.id); if (x) Object.keys(x).forEach((k) => { if (o[k] == null) o[k] = x[k]; }); }));
  const erro = [rL, rA, rP, rAb].find((r) => r.error); if (erro) throw erro.error;
  const ok = (o) => (!f.nuc || String(o.nucleo_id) === String(f.nuc)) && (!f.tipo || (o.tipo || "CORRETIVA") === f.tipo);
  const os = new Map(); [...rL.data, ...rAb.data].forEach((o) => os.set(o.id, o));
  const A = rA.data.filter((a) => os.has(a.os_id) && ok(os.get(a.os_id))), P = rP.data;
  // tempos de um atendimento: serviço (sem pausas e etapas), deslocamento, material, pausas
  const tAt = (a) => { const fim = a.finalizada_em || (a.iniciada_em && !a.resultado ? new Date().toISOString() : null); if (!a.iniciada_em || !fim) return { serv: 0, des: 0, mat: 0, par: 0 };
    const pz = P.filter((p) => p.atendimento_id === a.id), s = (fn) => pz.filter(fn).reduce((x, p) => x + wReal(p.inicio, p.fim || fim), 0);
    const des = s((p) => p.motivo === "DESLOCAMENTO"), mat = s((p) => p.motivo === "MATERIAL"), par = s((p) => !ehEtapa(p.motivo));
    return { serv: Math.max(0, wReal(a.iniciada_em, fim) - des - mat - par), des, mat, par }; };
  const obsNao = (a) => (rNr.data || []).filter((h) => h.os_id === a.os_id && Math.abs(new Date(h.em) - new Date(a.avaliado_em)) < 5 * 6e4).map((h) => h.detalhe).find(Boolean) || null;
  return { f, F, os, ok, A, P, tAt, obsNao, abertos: rAb.data.filter(ok), apoios: rAp.data || [],
    todas: [...os.values()].filter(ok), periodo: rL.data.filter((o) => ok(o) && wDentro(o.aberta_em, F.ini, F.fim)), anterior: rL.data.filter((o) => ok(o) && wDentro(o.aberta_em, F.ant, F.ini)) };
}

// ---------- pequenos componentes gráficos (SVG / barras)
const wDelta = (cur, ant, bomSobe = true, fmt = (x) => x) => {
  if (ant == null || !isFinite(ant) || ant === 0 || cur == null) return `<span class="wd">sem base de comparação</span>`;
  const d = (cur - ant) / Math.abs(ant), bom = d === 0 ? null : (d > 0) === bomSobe;
  return `<span class="wd ${bom == null ? "" : bom ? "bom" : "ruim"}">${d > 0 ? "▲" : d < 0 ? "▼" : "="} ${Math.abs(Math.round(d * 100))}% <em>vs ${fmt(ant)}</em></span>`;
};
function wDonut(partes, centro, sub) {
  const tot = partes.reduce((s, p) => s + p[1], 0) || 1, R = 54, C = 2 * Math.PI * R; let off = 0;
  return `<svg viewBox="0 0 140 140" class="wdonut" role="img" aria-label="${centro} ${sub}"><circle cx="70" cy="70" r="${R}" fill="none" stroke="#EEF0F3" stroke-width="18"/>
    ${partes.filter((p) => p[1] > 0).map(([, v, c]) => { const l = (v / tot) * C, el = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${l} ${C - l}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`; off += l; return el; }).join("")}
    <text x="70" y="68" text-anchor="middle" class="wd-n">${centro}</text><text x="70" y="86" text-anchor="middle" class="wd-s">${sub}</text></svg>`;
}
function wTendencia(meses) {
  const W = 760, H = 250, pl = 34, pr = 34, pt = 18, pb = 34, n = meses.length, gw = (W - pl - pr) / n, bw = Math.min(16, gw * 0.3);
  const mx = Math.max(1, ...meses.flatMap((m) => [m.ab, m.co])), mb = Math.max(1, ...meses.map((m) => m.bl));
  const y = (v) => pt + (H - pt - pb) * (1 - v / mx), yb = (v) => pt + (H - pt - pb) * (1 - v / mb);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => Math.round(mx * k));
  const linha = meses.map((m, i) => `${pl + gw * i + gw / 2},${yb(m.bl)}`).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" class="wtrend" role="img" aria-label="Tendência mensal">
    ${ticks.map((t) => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" class="g"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end" class="ax">${t}</text>`).join("")}
    ${meses.map((m, i) => { const x = pl + gw * i + gw / 2; return `<g class="${m.atual ? "atual" : ""}"><title>${m.rot}: ${m.ab} abertas · ${m.co} concluídas · ${m.bl} em aberto no fim do mês</title>
      ${m.atual ? `<rect x="${pl + gw * i + 2}" y="${pt - 6}" width="${gw - 4}" height="${H - pt - pb + 6}" class="hl" rx="6"/>` : ""}
      <rect x="${x - bw - 1}" y="${y(m.ab)}" width="${bw}" height="${H - pb - y(m.ab)}" rx="3" fill="${m.atual ? W_COR.destaque2 : W_COR.abertas}"/>
      <rect x="${x + 1}" y="${y(m.co)}" width="${bw}" height="${H - pb - y(m.co)}" rx="3" fill="${m.atual ? W_COR.destaque : W_COR.concl}"/>
      ${m.atual ? `<text x="${x}" y="${Math.min(y(m.ab), y(m.co)) - 6}" text-anchor="middle" class="vl">${m.ab} · ${m.co}</text>` : ""}
      <text x="${x}" y="${H - pb + 16}" text-anchor="middle" class="ax ${m.atual ? "on" : ""}">${m.lbl}</text></g>`; }).join("")}
    <polyline points="${linha}" fill="none" stroke="${W_COR.backlog}" stroke-width="1.8" stroke-dasharray="5 4" stroke-linejoin="round"/>
    ${meses.map((m, i) => `<circle cx="${pl + gw * i + gw / 2}" cy="${yb(m.bl)}" r="3.2" fill="#fff" stroke="${m.atual ? W_COR.destaque : W_COR.backlog}" stroke-width="2"/>`).join("")}
    <text x="${W - pr + 6}" y="${yb(mb) + 4}" class="ax" fill="${W_COR.backlog}">${mb}</text></svg>
    <div class="wleg"><span><i style="background:${W_COR.abertas}"></i>Abertas no mês</span><span><i style="background:${W_COR.concl}"></i>Concluídas no mês</span><span><i class="ln tr"></i>Em aberto no fim do mês (eixo à direita)</span><span><i style="background:${W_COR.destaque}"></i>Mês do filtro</span></div>`;
}
/* ---------- análise por núcleo: equipamentos com mais OS e OS em aberto pelo prazo ---------- */
const NQ_FX = [["até 7 dias", 0, 7], ["7 a 14", 7, 14], ["14 a 30", 14, 30], ["mais de 30", 30, 1e9]];
function nqDados(lista, abertos, agora = new Date()) {
  const E = {}; lista.filter((o) => o.status !== "CANCELADA").forEach((o) => { const x = (E[o.nucleo_id] ??= { id: o.nucleo_id, nome: nomeN(o.nucleo_id), n: 0, eq: {}, pt: {} }); x.n++;
    const e = o.equipamento || "Outros"; x.eq[e] = (x.eq[e] || 0) + 1;
    ((o.galpoes || []).length ? o.galpoes : [0]).forEach((g) => { const k = `${g}|${e}`; x.pt[k] = (x.pt[k] || 0) + 1; }); });
  const eq = Object.values(E).map((x) => { const av = (S.nucleoPorId[x.id]?.galpoes || []).length || null;
    return { ...x, av, porAv: av ? x.n / av : null, top: Object.entries(x.eq).sort((a, b) => b[1] - a[1]), rep: Object.values(x.pt).filter((v) => v >= 2).length }; }).sort((a, b) => b.n - a.n);
  const B = {}; abertos.forEach((o) => { const x = (B[o.nucleo_id] ??= { id: o.nucleo_id, nome: nomeN(o.nucleo_id), n: 0, venc: 0, crit: 0, semc: 0, ok: 0, fx: [0, 0, 0, 0], velha: 0 }); x.n++;
    const min = (agora - new Date(o.aberta_em)) / 6e4, d = min / 1440; x.velha = Math.max(x.velha, min);
    x.fx[NQ_FX.findIndex(([, a, b]) => d >= a && d < b)]++;
    if (!o.prioridade || !RN_META[o.prioridade]) x.semc++; else if (min > RN_META[o.prioridade]) { x.venc++; if (["EMERGENCIA", "ALTA"].includes(o.prioridade)) x.crit++; } else x.ok++; });
  const ab = Object.values(B).sort((a, b) => b.venc - a.venc || b.n - a.n);
  return { eq, ab, tot: { venc: ab.reduce((q, x) => q + x.venc, 0), crit: ab.reduce((q, x) => q + x.crit, 0), semc: ab.reduce((q, x) => q + x.semc, 0), ok: ab.reduce((q, x) => q + x.ok, 0), n: ab.reduce((q, x) => q + x.n, 0) } };
}
const nqEqHTML = (Q, lim = 99) => { const mx = Math.max(1, ...Q.eq.flatMap((x) => x.top.slice(0, 3).map((t) => t[1])));
  return Q.eq.length ? `<div class="nq-grid">${Q.eq.slice(0, lim).map((x, i) => `<div class="nq${i === 0 ? " top" : ""}"><div class="nq-h"><b>${esc(x.nome)}</b><span><b>${x.n}</b> OS${x.porAv ? ` · ${rnN(x.porAv, 1)} por aviário` : ""}</span></div>
    ${x.top.slice(0, 3).map(([e, v], k) => `<div class="nq-r"><span title="${esc(e)}">${esc(e)}</span><i><em style="width:${(v / mx) * 100}%;${k === 0 ? "background:#C8102E" : ""}"></em></i><b>${v}</b></div>`).join("")}
    <div class="nq-f">${x.rep ? `<b>${x.rep}</b> ponto(s) com o mesmo problema repetido` : "nenhum problema repetido no mesmo aviário"}</div></div>`).join("")}</div>` : `<p class="muted">Sem OS no período.</p>`; };
const nqAbHTML = (Q) => { const mx = Math.max(1, ...Q.ab.map((x) => x.n)), fxM = Math.max(1, ...Q.ab.flatMap((x) => x.fx));
  const cel = (v) => { const t = v / fxM; return `<td class="nq-c" style="background:${v ? `rgba(30,41,59,${0.08 + t * 0.82})` : "#fff"};color:${t > 0.45 ? "#fff" : "#1E293B"}">${v || ""}</td>`; };
  return Q.ab.length ? `<table class="nq-t"><thead><tr><th>Núcleo</th><th class="n">Abertas</th><th>Situação pelo prazo da classificação</th><th class="n">Vencidas</th><th class="n">Emerg./Alta venc.</th>${NQ_FX.map(([r]) => `<th class="n">${r}</th>`).join("")}</tr></thead><tbody>
    ${Q.ab.map((x) => `<tr><td><b>${esc(x.nome)}</b></td><td class="n"><b>${x.n}</b></td><td><div class="nq-sbw"><div class="nq-sb" style="width:${(x.n / mx) * 88}%">${[["v", x.venc], ["s", x.semc], ["o", x.ok]].map(([c, v]) => (v ? `<i class="${c}" style="flex:${v}" title="${v}">${v / mx >= 0.07 ? v : ""}</i>` : "")).join("")}</div><b>${x.n}</b></div></td>
      <td class="n"><b class="${x.venc ? "neg" : ""}">${x.venc || "—"}</b></td><td class="n">${x.crit ? `<b class="neg">${x.crit}</b>` : "—"}</td>${x.fx.map(cel).join("")}</tr>`).join("")}</tbody></table>
    <div class="nq-leg"><span><i class="v"></i>Vencidas pela meta</span><span><i class="s"></i>Sem classificação (sem prazo definido)</span><span><i class="o"></i>Dentro do prazo</span><span class="muted">Faixas de idade: quanto mais escuro, mais OS.</span></div>` : `<p class="muted">Nenhuma OS em aberto.</p>`; };
const wBarras = (lst, { cor = "#475467", fmt = (v) => v, sub = null, max = null, onClick = null, topo = true } = {}) => {
  lst = lst.map((x, i) => (topo && i === 0 && lst.length > 1 && x.v > (lst[1]?.v || 0) ? { ...x, cor: W_COR.destaque, top: true } : x));
  const mx = max || Math.max(1, ...lst.map((x) => x.v));
  return lst.length ? `<div class="wbars">${lst.map((x) => `<div class="wbar${onClick ? " cl" : ""}${x.top ? " top" : ""}" ${onClick ? `data-${onClick}="${x.k}"` : ""}><span class="wb-l" title="${esc(x.l)}">${esc(x.l)}</span>
    <span class="wb-t"><i style="width:${(x.v / mx) * 100}%;background:${x.cor || cor}"></i>${x.v2 != null ? `<i class="v2" style="width:${(x.v2 / mx) * 100}%"></i>` : ""}</span><b>${fmt(x.v)}</b>${sub ? `<small>${sub(x)}</small>` : ""}</div>`).join("")}</div>` : `<div class="wvazio">Sem dados no período.</div>`;
};
// idade das OS em aberto (faixas)
const W_IDADE = [["até 3 dias", 0, 3, "#E2E8F0"], ["3 a 7 dias", 3, 7, "#94A3B8"], ["7 a 14 dias", 7, 14, "#64748B"], ["14 a 30 dias", 14, 30, "#334155"], ["mais de 30 dias", 30, 1e9, "#C8102E"]];
const wDias = (o) => (Date.now() - new Date(o.aberta_em)) / 864e5;
const wFaixasIdade = (lst) => W_IDADE.map(([r, a, b, c]) => ({ r, c, n: lst.filter((o) => wDias(o) >= a && wDias(o) < b).length }));
function wBarraIdade(lst, { legenda = true } = {}) {
  const fx = wFaixasIdade(lst), tot = lst.length;
  if (!tot) return `<div class="wvazio">Nenhuma OS em aberto. 👍</div>`;
  return `<div class="widade"><div class="wi-bar">${fx.filter((x) => x.n).map((x) => `<i style="flex:${x.n};background:${x.c}" title="${x.r}: ${x.n} OS"><b>${x.n}</b></i>`).join("")}</div>
    ${legenda ? `<div class="wi-leg">${fx.map((x) => `<span><i style="background:${x.c}"></i>${x.r}<b>${x.n}</b></span>`).join("")}</div>` : ""}</div>`;
}
// barras agrupadas por mês (várias séries) + linha opcional no eixo da direita
function wMeses(meses, series, linha = null) {
  const W = 760, H = 230, pl = 30, pr = linha ? 42 : 10, pt = 22, pb = 30, n = meses.length, gw = (W - pl - pr) / n, k = series.length, bw = Math.min(18, (gw * 0.7) / k);
  const mx = Math.max(1, ...meses.flatMap((m) => series.map((s) => m[s.k]))) * 1.15, y = (v) => pt + (H - pt - pb) * (1 - v / mx);
  const ml = linha ? Math.max(1, ...meses.map((m) => m[linha.k])) * 1.15 : 1, yl = (v) => pt + (H - pt - pb) * (1 - v / ml);
  const tk = [0, 0.5, 1].map((q) => Math.round((mx / 1.15) * q));
  return `<svg viewBox="0 0 ${W} ${H}" class="wtrend" role="img">
    ${tk.map((t) => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" class="g"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end" class="ax">${t}</text>`).join("")}
    ${meses.map((m, i) => { const x0 = pl + gw * i + (gw - bw * k - 2 * (k - 1)) / 2;
      return `<g><title>${m.rot}: ${series.map((s) => `${m[s.k]} ${s.r.toLowerCase()}`).join(" · ")}${linha ? ` · ${linha.fmt(m[linha.k])} ${linha.r.toLowerCase()}` : ""}</title>
        ${m.atual ? `<rect x="${pl + gw * i + 2}" y="${pt - 14}" width="${gw - 4}" height="${H - pt - pb + 14}" class="hl" rx="6"/>` : ""}
        ${series.map((s, j) => { const v = m[s.k], xx = x0 + j * (bw + 2); return `<rect x="${xx}" y="${y(v)}" width="${bw}" height="${H - pb - y(v)}" rx="2.5" fill="${s.c}"/>${v ? `<text x="${xx + bw / 2}" y="${y(v) - 4}" text-anchor="middle" class="vn">${v}</text>` : ""}`; }).join("")}
        <text x="${pl + gw * i + gw / 2}" y="${H - pb + 17}" text-anchor="middle" class="ax ${m.atual ? "on" : ""}">${m.lbl}</text></g>`; }).join("")}
    ${linha ? `<polyline points="${meses.map((m, i) => `${pl + gw * i + gw / 2},${yl(m[linha.k])}`).join(" ")}" fill="none" stroke="${linha.c}" stroke-width="2" stroke-linejoin="round"/>
      ${meses.map((m, i) => `<circle cx="${pl + gw * i + gw / 2}" cy="${yl(m[linha.k])}" r="3.4" fill="#fff" stroke="${linha.c}" stroke-width="2"/>`).join("")}
      <text x="${W - pr + 6}" y="${yl(ml / 1.15) + 4}" class="ax">${linha.fmt(ml / 1.15)}</text>` : ""}</svg>
    <div class="wleg">${series.map((s) => `<span><i style="background:${s.c}"></i>${s.r}</span>`).join("")}${linha ? `<span><i class="ln" style="border-top:2px solid ${linha.c}"></i>${linha.r} (eixo à direita)</span>` : ""}</div>`;
}
const wCardC = (conc, oque, corpo, ler = "", cls = "") => `<section class="wcard wcc ${cls}"><header><div><small class="wk">${oque}</small><h3>${conc}</h3></div></header>${corpo}${ler ? `<p class="wler">${ic("info")}<span><b>Como ler:</b> ${ler}</span></p>` : ""}</section>`;
const wCard = (tit, sub, corpo, cls = "", acao = "") => `<section class="wcard ${cls}"><header><div><h3>${tit}</h3>${sub ? `<p>${sub}</p>` : ""}</div>${acao}</header>${corpo}</section>`;

/* =====================================================================
   PAINEL DE GESTÃO
   ===================================================================== */
/* na web corporativa os três responsáveis usam tons sóbrios (o celular mantém as cores de sempre) */
const W_RESP_COR = { gestor: "#1E293B", manut: "#64748B", tec: "#8A97AB" };
function comCoresWeb(fn) { const ant = {}; for (const k in W_RESP_COR) { ant[k] = RESP[k][2]; RESP[k][2] = W_RESP_COR[k]; } try { return fn(); } finally { for (const k in ant) RESP[k][2] = ant[k]; } }
async function viewGestao() {
  const tok = S.tok;
  $("#view").innerHTML = `<div class="wpage">
    <div class="whead"><div><small>Manutenção das granjas</small><h2>Painel de gestão</h2><p id="wPer"></p></div>${wBarraFiltros(`<button class="btn" id="wImp">${ic("download")}Imprimir / PDF</button>`)}</div>
    <nav class="wnav">${[["resumo", "Resumo"], ["tend", "Tendência"], ["locais", "Locais"], ["tempos", "Tempos"], ["equipe", "Equipe"], ["pend", "Pendências"]].map(([k, r]) => `<a href="#" data-sec="${k}">${r}</a>`).join("")}</nav>
    <div id="wOut"><div class="stack"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div></div>`;
  wLigarFiltros(viewGestao);
  $("#wImp").onclick = () => window.print();
  $(".wnav").onclick = (e) => { const a = e.target.closest("[data-sec]"); if (!a) return; e.preventDefault(); $(`#ws-${a.dataset.sec}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  let D; try { D = await wCarregar(); } catch (e) { if (tok === S.tok) $("#wOut").innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; return; }
  if (tok !== S.tok) return;
  $("#wPer").textContent = `${D.F.rot} · ${D.f.nuc ? nomeN(+D.f.nuc) : "todas as granjas"} · ${D.f.tipo ? (D.f.tipo === "CORRETIVA" ? "só corretivas" : "só preventivas") : "corretivas e preventivas"}`;
  const { F, A, tAt } = D, ini = F.ini, fim = F.fim;
  const Lp = D.periodo.filter((o) => o.status !== "CANCELADA"), La = D.anterior.filter((o) => o.status !== "CANCELADA");
  const concl = (L) => L.filter((o) => o.status === "CONCLUÍDA");
  const atF = (a0, a1) => A.filter((a) => wDentro(a.finalizada_em, a0, a1));
  const horasServ = (lst) => lst.reduce((s, a) => s + tAt(a).serv, 0);
  const retrab = (a0, a1) => { const av = A.filter((a) => wDentro(a.avaliado_em, a0, a1) && ["CONFIRMADO", "NAO_RESOLVIDO"].includes(a.resultado)); return av.length ? (av.filter((a) => a.resultado === "NAO_RESOLVIDO").length / av.length) * 100 : null; };
  const respAg = (L) => agregarResp(concl(L).map((o) => temposResp(o, A, D.P)));
  const agP = respAg(Lp), agA = respAg(La);
  const pctC = (L) => (L.length ? (concl(L).length / L.length) * 100 : null);
  const abNow = D.abertos, emerg = abNow.filter((o) => o.prioridade === "EMERGENCIA").length;
  const hsP = horasServ(atF(ini, fim)), hsA = horasServ(atF(F.ant, ini)), rtP = retrab(ini, fim), rtA = retrab(F.ant, ini);
  const kpi = (rot, val, sub, delta, cor, alvo, i = "chart", alerta = false) => `<button class="wkpi${alerta ? " alerta" : ""}" style="--kc:${cor}" data-ir="${alvo}"><span class="wk-ic">${ic(i)}</span><small>${rot}</small><b>${val}</b><span>${sub}</span>${delta}</button>`;
  // tendência 12 meses
  const meses = []; for (let i = 11; i >= 0; i--) { const a0 = new Date(fim.getFullYear(), fim.getMonth() - 1 - i, 1), a1 = new Date(a0.getFullYear(), a0.getMonth() + 1, 1);
    const ab = D.todas.filter((o) => o.status !== "CANCELADA" && wDentro(o.aberta_em, a0, a1)).length, co = D.todas.filter((o) => wDentro(o.confirmada_em, a0, a1)).length;
    const bl = D.todas.filter((o) => o.status !== "CANCELADA" && new Date(o.aberta_em) < a1 && !(o.confirmada_em && new Date(o.confirmada_em) < a1)).length;
    meses.push({ lbl: `${MES3[a0.getMonth()]}${a0.getMonth() === 0 ? `/${String(a0.getFullYear()).slice(2)}` : ""}`, rot: `${MESES[a0.getMonth()]}/${a0.getFullYear()}`, ab, co, bl, atual: wDentro(a0, ini, fim) }); }
  // situação atual
  const SIT = [["Aberta", "ABERTA"], ["Direcionada", "DIRECIONADA"], ["Em atendimento", "EM ATENDIMENTO"], ["Aguardando confirmação", "AGUARDANDO CONFIRMAÇÃO"], ["Pendente", "PENDENTE DE ATENDIMENTO"]].map(([r, s]) => [r, abNow.filter((o) => o.status === s).length, W_SIT[s] || STATUS[s].c]);
  // locais
  const porNuc = {}; Lp.forEach((o) => { const x = (porNuc[o.nucleo_id] ??= { k: o.nucleo_id, l: nomeN(o.nucleo_id), v: 0, c: 0 }); x.v++; if (o.status === "CONCLUÍDA") x.c++; });
  const nucs = Object.values(porNuc).sort((a, b) => b.v - a.v).map((x) => ({ ...x, v2: x.c }));
  const porAv = {}; Lp.forEach((o) => ((o.galpoes || []).length ? o.galpoes : [null]).forEach((g) => { const k = `${o.nucleo_id}|${g}`; (porAv[k] ??= { k, l: `${nomeN(o.nucleo_id)} · ${g ? `Av. ${g}` : "granja toda"}`, v: 0 }).v++; }));
  const avs = Object.values(porAv).sort((a, b) => b.v - a.v).slice(0, 10);
  const porEq = {}; Lp.forEach((o) => { const k = o.equipamento || "Outros"; (porEq[k] ??= { k, l: k, v: 0 }).v++; });
  const eqs = Object.values(porEq).sort((a, b) => b.v - a.v).slice(0, 8);
  const reinc = {}; Lp.forEach((o) => ((o.galpoes || []).length ? o.galpoes : [null]).forEach((g) => { const k = `${o.nucleo_id}|${g}|${o.equipamento}`; (reinc[k] ??= { l: `${nomeN(o.nucleo_id)} · ${g ? `Av. ${g}` : "granja toda"}`, eq: o.equipamento, os: [] }).os.push(o.id); }));
  const NQ = nqDados(Lp, abNow);
  const reincL = Object.values(reinc).filter((x) => x.os.length >= 2).sort((a, b) => b.os.length - a.os.length).slice(0, 8);
  // dia da semana × horário
  const FX = [[0, 7, "até 7h"], [7, 10, "7–10h"], [10, 13, "10–13h"], [13, 16, "13–16h"], [16, 19, "16–19h"], [19, 24, "após 19h"]];
  const hm = DIAS3.map(() => FX.map(() => 0)); Lp.forEach((o) => { const d = new Date(o.aberta_em), dw = (d.getDay() + 6) % 7, h = d.getHours(); hm[dw][FX.findIndex(([a, b]) => h >= a && h < b)]++; });
  const hmMax = Math.max(1, ...hm.flat());
  // classificação
  const clas = Object.keys(PRIO).map((p) => { const L = Lp.filter((o) => o.prioridade === p), C2 = concl(L);
    const ini1 = L.map((o) => { const a = A.filter((x) => x.os_id === o.id).sort((x, y) => x.ciclo - y.ciclo)[0]; return a?.iniciada_em ? wReal(o.aberta_em, a.iniciada_em) : null; }).filter((x) => x != null);
    return { p, n: L.length, c: C2.length, ini: ini1.length ? ini1.reduce((a, b) => a + b, 0) / ini1.length : null, lead: C2.length ? C2.reduce((s, o) => s + wReal(o.aberta_em, o.confirmada_em), 0) / C2.length : null }; });
  const semClas = Lp.filter((o) => !o.prioridade).length, prev = Lp.filter((o) => o.tipo === "PREVENTIVA").length;
  // equipe
  const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor") && !u.excluido_em);
  const eq = mnts.map((u) => { const rec = A.filter((a) => a.manutentor_id === u.id && wDentro(a.direcionada_em, ini, fim)), fin = A.filter((a) => a.manutentor_id === u.id && wDentro(a.finalizada_em, ini, fim));
    const t = fin.map(tAt), serv = t.reduce((s, x) => s + x.serv, 0), trab = t.reduce((s, x) => s + x.serv + x.des + x.mat, 0), resp = rec.filter((a) => a.iniciada_em).map((a) => wReal(a.direcionada_em, a.iniciada_em));
    return { u, rec: rec.length, fin: fin.length, conf: fin.filter((a) => a.resultado === "CONFIRMADO").length, recus: rec.filter((a) => a.resultado === "RECUSADO").length, nao: fin.filter((a) => a.resultado === "NAO_RESOLVIDO").length,
      serv, trab, exec: fin.length ? serv / fin.length : null, resp: resp.length ? mediana(resp) : null }; }).filter((x) => x.rec || x.fin).sort((a, b) => b.serv - a.serv);
  const mxServ = Math.max(1, ...eq.map((x) => x.trab));
  // pendências
  const pend = [...abNow].sort((a, b) => new Date(a.aberta_em) - new Date(b.aberta_em));
  const idade = (o) => wReal(o.aberta_em, new Date().toISOString());
  const sec = (id, tit) => `<h2 class="wsec" id="ws-${id}">${tit}</h2>`;
  const mA = meses.find((m) => m.atual) || meses[meses.length - 1], sitTop = [...SIT].sort((a, b) => b[1] - a[1])[0];
  const hmTop = (() => { let b = [0, 0, -1]; hm.forEach((r, i) => r.forEach((v, j) => { if (v > b[2]) b = [i, j, v]; })); return b; })();
  const RM = rsMeses(D), rmPend = RM.reduce((q, m) => q + m.aberto, 0), rmAb = RM.reduce((q, m) => q + m.ab, 0);
  const concP = concl(Lp), trP = concP.map((o) => temposResp(o, A, D.P)), etP = RW_ET.map(([k, r, q, c]) => ({ k, r, q, v: trP.length ? trP.reduce((x, t) => x + t[k], 0) / trP.length : 0 })).filter((e) => e.v > 0.5), totEt = etP.reduce((x, e) => x + e.v, 0), topEt = [...etP].sort((a, b) => b.v - a.v)[0];
  const corQ = { Gestor: W_RESP_COR.gestor, Manutentor: W_RESP_COR.manut, Pedreiro: W_RESP_COR.manut, Técnico: W_RESP_COR.tec };
  const jornada = etP.length ? `<div class="wjor"><div class="wjor-m"><span>Aberta</span><span>Confirmada</span></div><div class="wjor-b">${etP.map((e) => `<div class="wjs ${e === topEt ? "top" : ""}" style="flex:${e.v};--c:${corQ[e.q]};--o:${e.k === "fila" || e.k === "par" ? 0.45 : e.k === "des" || e.k === "mat" ? 0.7 : 1}" title="${e.r}: ${fmtMin(e.v)}">${e.v / totEt >= 0.1 ? `<b>${fmtMin(e.v)}</b><small>${e.r}</small>` : ""}</div>`).join("")}</div>
    <div class="wjor-pq">${etP.filter((e) => e.v / totEt < 0.1).map((e) => `<span><i style="background:${corQ[e.q]}"></i>${e.r}: <b>${fmtMin(e.v)}</b></span>`).join("")}${["Gestor", "Manutentor", "Técnico"].map((q) => { const v = etP.filter((e) => (q === "Manutentor" ? ["Manutentor", "Pedreiro"].includes(e.q) : e.q === q)).reduce((x, e) => x + e.v, 0); return `<span class="wq" style="--c:${corQ[q]}">com o ${q.toLowerCase()}: <b>${fmtMin(v)}</b> (${Math.round((v / totEt) * 100)}%)</span>`; }).join("")}</div></div>` : `<div class="wvazio">Nenhuma OS concluída no período.</div>`;
  const PZ = Object.keys(RN_META).map((p) => { const l = concP.filter((o) => o.prioridade === p), ok = l.filter((o) => rnLead(o) <= RN_META[p]).length; return { p, n: l.length, ok, fora: l.length - ok, med: rnMed(l.map(rnLead)) }; });
  const pzN = PZ.reduce((x, y) => x + y.n, 0), pzOk = PZ.reduce((x, y) => x + y.ok, 0), pzPior = PZ.filter((x) => x.n >= 2).sort((a, b) => a.ok / a.n - b.ok / b.n)[0];
  const prazoH = `<div class="wpz">${PZ.map((x) => `<div class="wpzr"><div class="wpzr-h">${sev(x.p)}<span class="muted">meta: até ${fmtMin(RN_META[x.p])}</span><span class="grow"></span><b class="${x.n && x.ok / x.n >= 0.8 ? "bom" : x.n && x.ok / x.n >= 0.6 ? "at" : x.n ? "ruim" : ""}">${x.n ? Math.round((x.ok / x.n) * 100) + "%" : "—"}</b></div>
    <div class="wpzb">${x.ok ? `<i class="ok" style="flex:${x.ok}">${x.ok} no prazo</i>` : ""}${x.fora ? `<i class="fo" style="flex:${x.fora}">${x.fora} fora</i>` : ""}${x.n ? "" : `<i class="nd">nenhuma concluída</i>`}</div><small>tempo típico (mediana): <b>${fmtMin(x.med)}</b></small></div>`).join("")}<p class="wnota">Metas <b>sugeridas</b> para discussão, ainda não oficiais. Conta da abertura até a confirmação do técnico (tempo corrido).</p></div>`;
  const mxRM = Math.max(3, ...RM.map((m) => m.ab + m.canc)) * 1.15, rW = 1100, rH = 250, rp = 30, rb = 44, rgw = (rW - rp - 10) / RM.length, rbw = Math.min(46, rgw * 0.58), ry = (v) => (rH - 26 - rb) * (v / mxRM);
  const resolv = `<svg viewBox="0 0 ${rW} ${rH}" class="wtrend">${[0, 0.5, 1].map((q) => `<line x1="${rp}" x2="${rW - 10}" y1="${rH - rb - ry((mxRM / 1.15) * q)}" y2="${rH - rb - ry((mxRM / 1.15) * q)}" class="g"/><text x="${rp - 6}" y="${rH - rb - ry((mxRM / 1.15) * q) + 4}" text-anchor="end" class="ax">${Math.round((mxRM / 1.15) * q)}</text>`).join("")}
    ${RM.map((m, i) => { const x0 = rp + rgw * i + rgw / 2 - rbw / 2; let yy = rH - rb; const seg = [[m.res, "#1E293B", "#fff"], [m.aberto, "#C8102E", "#fff"], [m.canc, "#CBD5E1", "#334155"]].map(([v, c, tc]) => { if (!v) return ""; const h = ry(v); yy -= h; return `<rect x="${x0}" y="${yy}" width="${rbw}" height="${h}" fill="${c}"/>${h >= 14 ? `<text x="${x0 + rbw / 2}" y="${yy + h / 2 + 4}" text-anchor="middle" class="vn" style="fill:${tc};font-weight:700">${v}</text>` : ""}`; }).join("");
      return `<g><title>${m.rot}: ${m.ab + m.canc} abertas · ${m.res} resolvidas · ${m.aberto} ainda em aberto · ${m.canc} canceladas${m.nr ? ` · ${m.nr} com retrabalho` : ""}</title>${seg}<text x="${x0 + rbw / 2}" y="${yy - 5}" text-anchor="middle" class="vl">${m.ab + m.canc}</text><text x="${x0 + rbw / 2}" y="${rH - rb + 16}" text-anchor="middle" class="ax">${m.lbl}</text>${m.nr ? `<text x="${x0 + rbw / 2}" y="${rH - rb + 32}" text-anchor="middle" class="ax" style="fill:#DC2626;font-weight:700">↺${m.nr}</text>` : ""}</g>`; }).join("")}</svg>
    <div class="wleg"><span><i style="background:#1E293B"></i>Já resolvidas</span><span><i style="background:#C8102E"></i>Ainda em aberto hoje</span><span><i style="background:#CBD5E1"></i>Canceladas</span><span><b style="color:#DC2626">↺</b> tiveram retrabalho (técnico disse “não resolvido”)</span></div>`;
  const hoje = [["classificar", "send", "Para direcionar", abNow.filter((o) => ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status)).length, "esperando o gestor"],
    ["emergencia", "alert", "Emergências em aberto", emerg, "prioridade máxima"],
    ["aguardando", "clock", "Aguardando técnico", abNow.filter((o) => o.status === "AGUARDANDO CONFIRMAÇÃO").length, "serviço feito, falta confirmar"],
    ["atendimento", "tool", "Em atendimento", abNow.filter((o) => ["DIRECIONADA", "EM ATENDIMENTO"].includes(o.status)).length, `${abNow.filter((o) => o.pausada_em).length} pausadas`],
    ["pend", "hourglass", "Abertas há +7 dias", abNow.filter((o) => wDias(o) >= 7).length, `${abNow.filter((o) => wDias(o) >= 30).length} há mais de 30 dias`]];
  $("#wOut").innerHTML = `
    <section class="whoje" aria-label="O que precisa de atenção hoje"><div class="whoje-h"><b>Hoje</b><span>${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })} · situação em tempo real, independente do filtro</span></div>
      <div class="whoje-g">${hoje.map(([g, i, r, n, sb], k) => `<button class="wh ${n && (k === 1 || k === 4) ? "alerta" : ""} ${n ? "" : "zero"}" ${g === "pend" ? `data-ir="pend"` : `data-grupo="${g}"`}><span class="wh-ic">${ic(i)}</span><span class="wh-t"><small>${r}</small><b>${n}</b><em>${sb}</em></span></button>`).join("")}</div></section>
    ${sec("resumo", "Resumo do período")}
    <div class="wkpis">
      ${kpi("OS abertas no período", Lp.length, `${concl(Lp).length} concluídas · ${Lp.length - concl(Lp).length} em andamento`, wDelta(Lp.length, La.length, false), W_COR.abertas, "tend", "inbox")}
      ${kpi("Taxa de conclusão", pctC(Lp) == null ? "—" : `${Math.round(pctC(Lp))}%`, "das OS abertas no período", wDelta(pctC(Lp), pctC(La), true, (v) => `${Math.round(v)}%`), W_COR.concl, "tend", "checkc")}
      ${kpi("Em aberto agora", abNow.length, emerg ? `<b class="emg">${emerg} emergência(s)</b>` : "nenhuma emergência", "", W_COR.backlog, "pend", "alert", emerg > 0)}
      ${kpi("Tempo médio até concluir", fmtMin(agP.media.total), "da abertura à confirmação (horas úteis)", wDelta(agP.media.total, agA.media.total, false, fmtMin), "#1F2937", "tempos", "clock")}
      ${kpi("Horas de serviço", fmtHoras(hsP), "execução de fato, sem deslocamento e pausas", wDelta(hsP, hsA, true, fmtHoras), "#334155", "equipe", "play")}
      ${kpi("Retrabalho", rtP == null ? "—" : `${Math.round(rtP)}%`, "serviços que o técnico disse não resolvido", wDelta(rtP, rtA, false, (v) => `${Math.round(v)}%`), "#EF4444", "equipe", "undo")}
    </div>
    ${sec("tend", "Tendência e situação atual")}
    <div class="wgrid g21">
      ${wCardC(`${mA.rot.split("/")[0]}: ${mA.ab} OS abertas e ${mA.co} concluídas — ${mA.co >= mA.ab ? "a fila diminuiu" : `a fila cresceu ${mA.ab - mA.co}`}`, "OS por mês · últimos 12 meses", wTendencia(meses), "barra cinza clara = OS abertas no mês, barra grafite = concluídas no mês; o mês do filtro fica em vermelho. A linha tracejada vermelha é quantas ficaram em aberto no fim de cada mês (eixo da direita).")}
      ${wCardC(`${abNow.length} OS em aberto agora — a maior parte (${sitTop[1]}) está ${sitTop[0].toLowerCase()}`, "Situação atual · todas as OS não concluídas", `<div class="wsit">${wDonut(SIT.map(([r, v, c]) => [r, v, c]), abNow.length, "em aberto")}
        <ul class="wlist">${SIT.map(([r, v, c]) => `<li><i style="background:${c}"></i><span>${r}</span><b>${v}</b></li>`).join("")}<li class="sep"><i style="background:${PCOR.EMERGENCIA}"></i><span>Emergências em aberto</span><b>${emerg}</b></li></ul></div>`)}
    </div>
    <div class="wgrid g1">${wCardC(rmPend ? `Das ${rmAb} OS abertas nos últimos 12 meses, ${rmPend} ainda não foram resolvidas` : `Todas as ${rmAb} OS dos últimos 12 meses já foram resolvidas ou canceladas`, "OS abertas em cada mês · como estão hoje", resolv, "cada barra é um mês, pela data em que a OS foi <b>aberta</b>. O número em cima é quantas foram abertas; as cores mostram como essas OS estão <b>hoje</b>. Vermelho em meses antigos = OS esquecidas na fila.")}</div>
    ${sec("locais", "Onde estão as OS")}
    <div class="wgrid g3">
      ${wCardC(nucs[0] ? `${esc(nucs[0].l)} teve mais OS (${nucs[0].v})` : "Sem OS no período", "Granjas com mais OS no período", wBarras(nucs, { cor: "#64748B", sub: (x) => `${Math.round((x.c / x.v) * 100)}% concluídas` }), "a barra cinza é o total de OS da granja; a parte escura mostra quantas já foram concluídas. A primeira da lista fica destacada.")}
      ${wCardC(avs[0] ? `${esc(avs[0].l)} é o aviário com mais OS (${avs[0].v})` : "Sem OS no período", "10 aviários com mais OS", wBarras(avs, { cor: "#64748B" }))}
      ${wCardC(eqs[0] ? `${esc(eqs[0].l)} é o que mais quebra (${eqs[0].v} OS)` : "Sem OS no período", "Equipamentos com mais OS", wBarras(eqs, { cor: "#64748B" }))}
    </div>
    <div class="wgrid g2">
      ${wCardC(hmTop[2] > 0 ? `O pico de aberturas é ${["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"][hmTop[0]]}, ${FX[hmTop[1]][2]}` : "Sem OS no período", "Quando as OS são abertas · dia × horário", `<table class="whm"><thead><tr><th></th>${FX.map((x) => `<th>${x[2]}</th>`).join("")}</tr></thead><tbody>${DIAS3.map((d, i) => `<tr><th>${d}</th>${hm[i].map((v) => `<td style="--a:${v / hmMax}" title="${v} OS">${v || ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`)}
      ${wCardC(reincL.length ? `${reincL.length} ponto(s) com o mesmo problema repetido` : "Nenhum problema se repetiu no período", "Reincidência · mesmo aviário e equipamento, 2+ OS", reincL.length ? `<table class="wt"><thead><tr><th>Local</th><th>Equipamento</th><th class="n">OS</th><th>Números</th></tr></thead><tbody>${reincL.map((x) => `<tr><td>${esc(x.l)}</td><td>${esc(x.eq || "—")}</td><td class="n"><b>${x.os.length}</b></td><td>${x.os.map((id) => `<button class="wos" data-os="${id}">${osId(id)}</button>`).join("")}</td></tr>`).join("")}</tbody></table>` : `<div class="wvazio">Nenhuma reincidência no período. 👍</div>`)}
    </div>
    <div class="wgrid g1">
      ${wCardC(NQ.ab.length ? `${NQ.tot.venc} OS em aberto já passaram da meta${NQ.tot.crit ? ` — ${NQ.tot.crit} são Emergência ou Alta` : ""}; ${esc(NQ.ab[0].nome)} tem mais (${NQ.ab[0].venc})` : "Nenhuma OS em aberto", "OS em aberto por núcleo · situação pelo prazo e idade (hoje)", nqAbHTML(NQ), "cada linha é um núcleo. A barra separa as OS abertas em <b style='color:#C8102E'>vencidas</b> (passaram da meta da classificação: Emergência 8 h, Alta 2 dias, Média 5, Baixa 10), <b style='color:#64748B'>sem classificação</b> (o gestor ainda não definiu a prioridade, então não há prazo) e <b>dentro do prazo</b>. À direita, há quanto tempo estão abertas.")}
      ${wCardC(NQ.eq[0] ? `${esc(NQ.eq[0].nome)} lidera com ${NQ.eq[0].n} OS — ${esc(NQ.eq[0].top[0][0].toLowerCase())} é o que mais quebra lá (${NQ.eq[0].top[0][1]})` : "Sem OS no período", "Equipamentos com mais OS em cada núcleo · período", nqEqHTML(NQ), "cada quadro é um núcleo, do que teve mais OS para o que teve menos. As barras mostram os 3 equipamentos com mais OS; o primeiro fica em vermelho. “Por aviário” divide as OS pelo número de aviários do núcleo, para comparar núcleos de tamanhos diferentes. Ponto repetido = mesmo aviário com 2 ou mais OS do mesmo equipamento.")}
    </div>
    ${sec("tempos", "Tempos")}
    <div class="wgrid g1">
      ${wCardC(topEt ? `Uma OS leva em média ${fmtMin(totEt)} — a maior espera é ${topEt.r.toLowerCase()} (${Math.round((topEt.v / totEt) * 100)}%, com o ${topEt.q.toLowerCase()})` : "Sem OS concluídas no período", "A jornada de uma OS · média das concluídas no período", jornada, "a faixa vai da abertura (esquerda) até a confirmação (direita); o tamanho de cada pedaço é proporcional ao tempo e a cor mostra com quem a OS estava. Horas úteis do expediente (Emergência e Alta: corrido).")}
      ${wCard("Tempo com cada responsável · detalhe por pessoa", "Média por OS concluída no período, em horas úteis de quem estava com a OS.", `<div class="rx">${comCoresWeb(() => htmlResp(agP, { compacto: true }))}</div>`, "wresp")}
    </div>
    <div class="wgrid g2">
      ${wCardC(pzN ? `${Math.round((pzOk / pzN) * 100)}% das OS concluídas terminaram dentro da meta${pzPior && pzPior.ok / pzPior.n < 0.8 ? ` — ${PRIO[pzPior.p].rot} é o ponto fraco` : ""}` : "Nenhuma OS concluída e classificada no período", "Prazo por classificação · OS concluídas no período", prazoH, "<b>grafite</b> = terminou dentro da meta, <b style='color:#DC2626'>vermelho</b> = passou da meta.")}
      ${wCard("Por classificação", `${semClas ? `${semClas} OS ainda sem classificação · ` : ""}${prev} preventiva(s) no período`, `<table class="wt"><thead><tr><th>Classificação</th><th class="n">Abertas</th><th class="n">Concluídas</th><th class="n">Até iniciar</th><th class="n">Até concluir</th></tr></thead>
        <tbody>${clas.map((x) => `<tr><td>${sev(x.p)}</td><td class="n">${x.n}</td><td class="n">${x.c} <small class="muted">${x.n ? Math.round((x.c / x.n) * 100) + "%" : ""}</small></td><td class="n">${fmtMin(x.ini)}</td><td class="n">${fmtMin(x.lead)}</td></tr>`).join("")}</tbody></table>
        <p class="wnota">Tempos em tempo corrido, médias do período.</p>`)}
      ${wCardC((() => { const n1 = A.filter((a) => a.resultado === "NAO_RESOLVIDO" && wDentro(a.avaliado_em, ini, fim)).length, n2 = A.filter((a) => a.resultado === "RECUSADO" && wDentro(a.avaliado_em, ini, fim)).length; return n1 + n2 ? `${n1} não resolvido(s) e ${n2} recusa(s) no período` : "Nenhuma recusa ou retrabalho no período"; })(), "Recusas e retrabalho · atendimentos que voltaram sem solução", (() => { const oc = A.filter((a) => ["RECUSADO", "NAO_RESOLVIDO"].includes(a.resultado) && wDentro(a.avaliado_em, ini, fim)).sort((a, b) => new Date(b.avaliado_em) - new Date(a.avaliado_em));
        return oc.length ? `<table class="wt"><thead><tr><th>OS</th><th>Data</th><th>Manutentor</th><th>Ocorrência</th><th>Motivo</th></tr></thead><tbody>${oc.slice(0, 8).map((a) => `<tr><td><button class="wos" data-os="${a.os_id}">${osId(a.os_id)}</button></td><td>${fmtDH(a.avaliado_em)}</td><td>${esc(nomeU(a.manutentor_id))}</td><td><span class="wres ruim">${a.resultado === "RECUSADO" ? "Recusado" : "Não resolvido"}</span></td><td class="wdesc">${esc(a.motivo_recusa || D.obsNao(a) || "—")}</td></tr>`).join("")}</tbody></table>${oc.length > 8 ? `<p class="wnota">+${oc.length - 8} no período.</p>` : ""}` : `<div class="wvazio">Nenhuma recusa ou retrabalho no período. 👍</div>`; })())}
    </div>
    ${sec("equipe", "Equipe de manutenção")}
    ${wCardC(eq.length ? `${esc(eq[0].u.nome)} teve mais horas de serviço (${fmtHoras(eq[0].serv)})` : "Sem atendimentos no período", "Desempenho por manutentor · clique no nome para o relatório individual", eq.length ? `<table class="wt weq"><thead><tr><th>Manutentor</th><th class="n">Recebidas</th><th class="n">Finalizadas</th><th class="n">Confirmadas</th><th class="n">Recusas</th><th class="n">Não resolvidas</th><th class="n">Resposta (mediana)</th><th class="n">Execução média</th><th>Horas trabalhadas · serviço</th></tr></thead>
      <tbody>${eq.map((x) => `<tr><td><button class="wpess" data-ind="${x.u.id}">${av(x.u.id)}<span>${esc(x.u.nome)}</span></button></td><td class="n">${x.rec}</td><td class="n"><b>${x.fin}</b></td><td class="n">${x.conf}</td><td class="n ${x.recus ? "ruim" : ""}">${x.recus}</td><td class="n ${x.nao ? "ruim" : ""}">${x.nao}</td>
        <td class="n">${fmtMin(x.resp)}</td><td class="n">${fmtMin(x.exec)}</td><td><div class="wht"><span class="wb-t"><i style="width:${(x.trab / mxServ) * 100}%;background:#E2E8F0"></i><i style="width:${(x.serv / mxServ) * 100}%;background:#334155"></i></span><b>${fmtHoras(x.trab)}</b><small>${fmtHoras(x.serv)} serv.</small></div></td></tr>`).join("")}</tbody></table>` : `<div class="wvazio">Nenhum atendimento no período.</div>`)}
    ${sec("pend", `Pendências em aberto <em>${pend.length}</em>`)}
    <div class="wgrid g2">
      ${wCardC(`${pend.filter((o) => wDias(o) >= 7).length} OS abertas há mais de 7 dias — ${pend.filter((o) => wDias(o) >= 30).length} há mais de 30`, "Idade das OS em aberto · hoje", `<div class="wdest w5 mini">${[["Em aberto", pend.length, ""], ["Não atendidas", pend.filter((o) => ["ABERTA", "DIRECIONADA", "PENDENTE DE ATENDIMENTO"].includes(o.status)).length, "aguardando início"], ["+7 dias", pend.filter((o) => wDias(o) >= 7).length, ""], ["+14 dias", pend.filter((o) => wDias(o) >= 14).length, ""], ["+30 dias", pend.filter((o) => wDias(o) >= 30).length, ""]].map(([r, v, sb], i) => `<div><small>${r}</small><b class="${i > 1 && v ? "ruim" : ""}">${v}</b>${sb ? `<span>${sb}</span>` : ""}</div>`).join("")}</div>${wBarraIdade(pend)}`)}
      ${wCardC((() => { const g = {}; pend.forEach((o) => { const [pp, id] = comQuem(o, A); const k = pp === "gestor" ? "o gestor" : pp === "tec" ? `o técnico ${nomeU(id).split(" ")[0]}` : id === "PREDIAL" ? "o serviço predial" : nomeU(id).split(" ")[0]; g[k] = (g[k] || 0) + 1; }); const t = Object.entries(g).sort((a, b) => b[1] - a[1])[0]; return t ? `${t[1]} das ${pend.length} OS em aberto estão com ${t[0]}` : "Nenhuma OS em aberto"; })(), "Com quem estão · por responsável e idade", (() => { const g = {}; pend.forEach((o) => { const [p, id] = comQuem(o, A); const k = p === "gestor" ? "Gestor (direcionar)" : p === "tec" ? `Técnico · ${nomeU(id)}` : id === "PREDIAL" ? "Serviço predial" : nomeU(id); (g[k] ??= []).push(o); });
        const lin = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
        return lin.length ? `<table class="wt wquemt"><thead><tr><th>Responsável</th><th class="n">Total</th>${["≤3d", "3–7d", "7–14d", "14–30d", "+30d"].map((r) => `<th class="n">${r}</th>`).join("")}</tr></thead><tbody>${lin.map(([k, l]) => `<tr><td>${esc(k)}</td><td class="n"><b>${l.length}</b></td>${wFaixasIdade(l).map((x, i) => `<td class="n ${i === 4 && x.n ? "ruim" : ""}">${x.n || "·"}</td>`).join("")}</tr>`).join("")}</tbody></table>` : `<div class="wvazio">Nenhuma OS em aberto.</div>`; })())}
    </div>
    ${wCard("OS ainda não concluídas", "Da mais antiga para a mais nova, com quem a OS está agora.", pend.length ? `<table class="wt"><thead><tr><th>OS</th><th>Aberta há</th><th>Granja · local</th><th>Serviço</th><th>Classificação</th><th>Situação</th><th>Com quem está</th></tr></thead>
      <tbody>${pend.slice(0, 20).map((o) => { const [papel, uid] = comQuem(o, A); return `<tr><td><button class="wos" data-os="${o.id}">${osId(o.id)}</button></td><td><b class="${idade(o) > 3 * 1440 ? "ruim" : ""}">${fmtMin(idade(o))}</b></td><td>${esc(nomeN(o.nucleo_id))} · ${localCurto(o.galpoes)}</td>
        <td class="wdesc">${esc(o.descricao || "")}</td><td>${sev(o.prioridade)}</td><td>${stTag(o.status, o)}</td><td><span class="wquem" style="--rc:${(ehDesk() ? W_RESP_COR : {})[papel] || RESP[papel][2]}">${papel === "gestor" ? "Gestor" : uid === "PREDIAL" ? "Serviço predial" : esc(nomeU(uid))}</span></td></tr>`; }).join("")}</tbody></table>
      ${pend.length > 20 ? `<p class="wnota">+${pend.length - 20} em Ordens → Em aberto.</p>` : ""}` : `<div class="wvazio">Nenhuma OS em aberto. 👍</div>`)}
    <p class="wnota">Dados do sistema OS Granjas · gerado em ${new Date().toLocaleString("pt-BR", { timeZone: TZ })} por ${esc(S.eu.nome)}.</p>`;
  $("#wOut").onclick = (e) => { const o = e.target.closest("[data-os]"); if (o) return abrirOS(+o.dataset.os);
    const gq = e.target.closest("[data-grupo]"); if (gq) { S.lista.grupo = gq.dataset.grupo; S.lista.q = ""; return ir("ordens"); }
    const p = e.target.closest("[data-ind]"); if (p) { S.wInd = p.dataset.ind; S.wRelModo = "ind"; return ir("relatorios"); }
    const k = e.target.closest("[data-ir]"); if (k) $(`#ws-${k.dataset.ir}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
}

/* =====================================================================
   RELATÓRIOS (computador): Individual (por manutentor) e Consolidado
   ===================================================================== */
async function viewRelWeb() {
  const modo = S.wRelModo || "ind";
  const chave = `<div class="seg wmodo" id="wModo">${[["ind", "Relatório individual"], ["cons", "Relatório consolidado"]].map(([k, r]) => `<button data-m="${k}" aria-pressed="${k === modo}">${r}</button>`).join("")}</div>`;
  if (modo === "cons") return viewConsWeb(chave);
  const tok = S.tok;
  $("#view").innerHTML = `<div class="wpage wrel">
    <div class="whead"><div><small>Relatórios</small><h2>Relatório individual de atendimentos</h2><p id="wPer"></p></div>${wBarraFiltros()}</div>
    <div class="wmodo-bar">${chave}<div class="grow"></div><button class="btn" id="wXls">${ic("sheet")}Excel</button><button class="btn btn-primary" id="wImp">${ic("download")}Imprimir / PDF</button></div>
    <div class="wrel-grid"><aside class="wpessoas" id="wPes"><div class="skel"></div></aside><div id="wDoc"><div class="skel"></div></div></div></div>`;
  $("#wModo").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) { S.wRelModo = b.dataset.m; viewRelWeb(); } };
  wLigarFiltros(viewRelWeb);
  $("#wImp").onclick = () => window.print();
  let D; try { D = await wCarregar(); } catch (e) { if (tok === S.tok) $("#wDoc").innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; return; }
  if (tok !== S.tok) return;
  S.wDados = D;
  $("#wPer").textContent = `${D.F.rot} · ${D.f.nuc ? nomeN(+D.f.nuc) : "todas as granjas"}`;
  const { F } = D, mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor") && !u.excluido_em).sort((a, b) => a.nome.localeCompare(b.nome));
  const cont = (uid) => D.A.filter((a) => a.manutentor_id === uid && wDentro(a.direcionada_em, F.ini, F.fim));
  if (!S.wInd || !mnts.some((u) => u.id === S.wInd)) S.wInd = (mnts.map((u) => [u.id, cont(u.id).length]).sort((a, b) => b[1] - a[1])[0] || [])[0];
  $("#wPes").innerHTML = `<h4>Manutentores</h4>${mnts.map((u) => { const n = cont(u.id), h = n.filter((a) => wDentro(a.finalizada_em, F.ini, F.fim)).reduce((s, a) => s + D.tAt(a).serv, 0);
    return `<button class="wp ${u.id === S.wInd ? "on" : ""}" data-u="${u.id}">${av(u.id)}<span><b>${esc(u.nome)}</b><small>${n.length} atendimento(s) · ${fmtHoras(h)} serv.</small></span></button>`; }).join("")}
    <p class="wnota">Escolha a pessoa. O relatório usa os filtros de cima (ano, mês, granja e tipo).</p>`;
  $("#wPes").onclick = (e) => { const b = e.target.closest("[data-u]"); if (b) { S.wInd = b.dataset.u; $$("#wPes .wp").forEach((x) => x.classList.toggle("on", x === b)); wDocIndividual(); } };
  $("#wXls").onclick = (e) => busy(e.currentTarget, wExcelIndividual);
  wDocIndividual();
}
const W_RES = { CONFIRMADO: ["Concluído", "ok"], NAO_RESOLVIDO: ["Não resolvido", "ruim"], RECUSADO: ["Recusado", "ruim"], DEVOLVIDO: ["Devolvido ao gestor", "neutro"], CANCELADO: ["Cancelado", "neutro"] };
const wSit = (a) => a.resultado ? W_RES[a.resultado] || [a.resultado, "neutro"] : a.finalizada_em ? ["Aguardando confirmação", "esp"] : a.iniciada_em ? ["Em andamento", "esp"] : ["Na fila", "esp"];
function wDadosInd(uid = S.wInd) {
  const D = S.wDados, { F } = D;
  const ats = D.A.filter((a) => a.manutentor_id === uid && wDentro(a.direcionada_em, F.ini, F.fim)).sort((a, b) => new Date(a.direcionada_em) - new Date(b.direcionada_em))
    .map((a) => ({ a, o: D.os.get(a.os_id), t: D.tAt(a), resp: a.iniciada_em ? wReal(a.direcionada_em, a.iniciada_em) : null }));
  const fin = ats.filter((x) => x.a.finalizada_em), soma = (k, l = fin) => l.reduce((s, x) => s + x.t[k], 0);
  const ap = D.apoios.filter((x) => x.usuario_id === uid && wDentro(x.inicio, F.ini, F.fim)), apMin = ap.reduce((s, x) => s + wReal(x.inicio, x.fim || new Date().toISOString()), 0);
  const r = { ats, fin, ap, apMin, n: ats.length, nFin: fin.length, conf: ats.filter((x) => x.a.resultado === "CONFIRMADO").length, recus: ats.filter((x) => x.a.resultado === "RECUSADO").length,
    nao: ats.filter((x) => x.a.resultado === "NAO_RESOLVIDO").length, aberto: ats.filter((x) => !x.a.resultado).length, serv: soma("serv"), des: soma("des"), mat: soma("mat"), par: soma("par"),
    respMed: mediana(ats.map((x) => x.resp).filter((x) => x != null)), execMed: fin.length ? soma("serv") / fin.length : null };
  r.trab = r.serv + r.des + r.mat; r.taxa = r.conf + r.nao ? (r.conf / (r.conf + r.nao)) * 100 : null;
  return r;
}
function wDocIndividual() {
  const D = S.wDados, uid = S.wInd, u = S.usuarios[uid];
  if (!u) { $("#wDoc").innerHTML = `<div class="wvazio">Nenhum manutentor cadastrado.</div>`; return; }
  const { F, f } = D, R = wDadosInd();
  // gráfico: horas por dia (mês) ou por mês (ano)
  const bk = []; if (f.mes) { for (let d = new Date(F.ini); d < F.fim; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) bk.push([d, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), String(d.getDate())]); }
  else for (let m = 0; m < 12; m++) bk.push([new Date(f.ano, m, 1), new Date(f.ano, m + 1, 1), MES3[m]]);
  const serie = bk.map(([a, b, l]) => { const xs = R.fin.filter((x) => wDentro(x.a.finalizada_em, a, b)); return { l, n: xs.length, s: xs.reduce((q, x) => q + x.t.serv, 0), d: xs.reduce((q, x) => q + x.t.des, 0), m: xs.reduce((q, x) => q + x.t.mat, 0) }; });
  const comHora = serie.filter((x) => x.s + x.d + x.m > 0), media = comHora.length ? comHora.reduce((q, x) => q + x.s + x.d + x.m, 0) / comHora.length : 0;
  const mx = Math.max(60, ...serie.map((x) => x.s + x.d + x.m)) * 1.12, W = 760, H = 210, pl = 34, pb = 26, gw = (W - pl - 8) / serie.length, bw = Math.max(4, Math.min(24, gw * 0.62));
  const yv = (v) => (H - pb - 14) * (v / mx);
  const fds = (i) => f.mes && [0, 6].includes(bk[i][0].getDay());
  const graf = `<svg viewBox="0 0 ${W} ${H}" class="wtrend" role="img" aria-label="Horas por ${f.mes ? "dia" : "mês"}">
    ${serie.map((x, i) => (fds(i) ? `<rect x="${pl + gw * i}" y="6" width="${gw}" height="${H - pb - 6}" class="fds"/>` : "")).join("")}
    ${[0, 0.5, 1].map((k) => { const hv = Math.round((mx / 1.12) * k / 60 * 2) / 2; return `<line x1="${pl}" x2="${W - 8}" y1="${H - pb - yv(hv * 60)}" y2="${H - pb - yv(hv * 60)}" class="g"/><text x="${pl - 6}" y="${H - pb - yv(hv * 60) + 4}" text-anchor="end" class="ax">${hv.toLocaleString("pt-BR")}h</text>`; }).join("")}
    ${serie.map((x, i) => { const cx = pl + gw * i + gw / 2, tot = x.s + x.d + x.m; let y0 = H - pb; const seg = [["s", W_COR.serv], ["d", W_COR.des], ["m", W_COR.mat]].map(([k, c]) => { const h = yv(x[k]); y0 -= h; return h > 0 ? `<rect x="${cx - bw / 2}" y="${y0}" width="${bw}" height="${h}" fill="${c}"/>` : ""; }).join("");
      return `<g><title>${x.l}: ${x.n} atendimento(s) · ${fmtHoras(tot)} trabalhadas (${fmtHoras(x.s)} de serviço)</title>${seg}
        ${tot && tot >= mx / 1.12 * 0.8 ? `<text x="${cx}" y="${y0 - 5}" text-anchor="middle" class="vl">${fmtHoras(tot).replace(" h", "h")}</text>` : ""}
        ${f.mes && i % 2 ? "" : `<text x="${cx}" y="${H - 8}" text-anchor="middle" class="ax">${x.l}</text>`}</g>`; }).join("")}
    ${media ? `<line x1="${pl}" x2="${W - 8}" y1="${H - pb - yv(media)}" y2="${H - pb - yv(media)}" class="med"/><text x="${pl + 6}" y="${H - pb - yv(media) - 6}" text-anchor="start" class="med-t">média ${fmtHoras(media)} por ${f.mes ? "dia trabalhado" : "mês"}</text>` : ""}</svg>
    <div class="wleg"><span><i style="background:${W_COR.serv}"></i>Serviço</span><span><i style="background:${W_COR.des}"></i>Deslocamento</span><span><i style="background:${W_COR.mat}"></i>Buscando material</span><span><i class="ln med"></i>Média</span>${f.mes ? `<span><i class="fds"></i>Fim de semana</span>` : ""}</div>`;
  const porNuc = {}; R.ats.forEach((x) => { const k = x.o?.nucleo_id; const y = (porNuc[k] ??= { l: nomeN(k), n: 0, s: 0 }); y.n++; if (x.a.finalizada_em) y.s += x.t.serv; });
  const mats = R.ats.flatMap((x) => (x.a.materiais_carro || []).map((m) => ({ os: x.a.os_id, ...m })));
  const ocorr = R.ats.filter((x) => ["RECUSADO", "NAO_RESOLVIDO"].includes(x.a.resultado));
  // OS que estão com ele agora (abertas), as que ele ainda não começou e a idade delas
  const comEle = D.abertos.filter((o) => { const q = comQuem(o, D.A); return q[0] === "manut" && q[1] === uid; });
  const naoAt = comEle.filter((o) => { const a = D.A.filter((x) => x.os_id === o.id && x.manutentor_id === uid && !x.resultado).sort((p, q) => q.ciclo - p.ciclo)[0]; return a && !a.iniciada_em; });
  const mais = (d) => comEle.filter((o) => wDias(o) >= d).length;
  // últimos 6 meses até o fim do período escolhido
  const m6 = []; for (let i = 5; i >= 0; i--) { const a0 = new Date(F.fim.getFullYear(), F.fim.getMonth() - 1 - i, 1), a1 = new Date(a0.getFullYear(), a0.getMonth() + 1, 1);
    const xs = D.A.filter((a) => a.manutentor_id === uid), fin = xs.filter((a) => wDentro(a.finalizada_em, a0, a1));
    m6.push({ lbl: `${MES3[a0.getMonth()]}${a0.getMonth() === 0 ? "/" + String(a0.getFullYear()).slice(2) : ""}`, rot: `${MESES[a0.getMonth()]}/${a0.getFullYear()}`, atual: wDentro(a0, F.ini, F.fim) || (!f.mes && false),
      rec: xs.filter((a) => wDentro(a.direcionada_em, a0, a1)).length, feitas: fin.length, rej: xs.filter((a) => a.resultado === "RECUSADO" && wDentro(a.avaliado_em || a.direcionada_em, a0, a1)).length,
      nao: xs.filter((a) => a.resultado === "NAO_RESOLVIDO" && wDentro(a.avaliado_em, a0, a1)).length, horas: fin.reduce((q, a) => { const t = D.tAt(a); return q + t.serv + t.des + t.mat; }, 0) / 60 }); }
  const velhas = [...comEle].sort((a, b) => new Date(a.aberta_em) - new Date(b.aberta_em)).slice(0, 6);
  const box = (rot, val, sub = "", cls = "") => `<div class="wbox ${cls}"><small>${rot}</small><b>${val}</b>${sub ? `<span>${sub}</span>` : ""}</div>`;
  // média da equipe (manutentores com atendimento no período) para comparar
  const eqp = Object.values(S.usuarios).filter((x) => x.perfis.includes("manutentor") && !x.excluido_em).map((x) => wDadosInd(x.id)).filter((x) => x.n);
  const mE = (k) => { const v = eqp.map((x) => x[k]).filter((v) => v != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const cmp = [["Atendimentos recebidos", R.n, mE("n"), (v) => Math.round(v), true], ["Horas de serviço", R.serv, mE("serv"), fmtHoras, true], ["Tempo de resposta (mediana)", R.respMed, mE("respMed"), fmtMin, false],
    ["Execução média por OS", R.execMed, mE("execMed"), fmtMin, null], ["Resolvido na 1ª", R.taxa, mE("taxa"), (v) => `${Math.round(v)}%`, true]];
  const cmpMax = (a, b) => Math.max(a || 0, b || 0) || 1;
  const cmpHtml = `<table class="wcmp"><thead><tr><th>Indicador</th><th>${esc(u.nome.split(" ")[0])}</th><th>Média da equipe</th><th class="bar"><span class="cl"><i class="p"></i>${esc(u.nome.split(" ")[0])}<i class="m"></i>média da equipe</span></th></tr></thead><tbody>${cmp.map(([r, v, m, fm, bomSobe]) => {
    const dif = v != null && m ? (v - m) / m : null, bom = dif == null || bomSobe == null || Math.abs(dif) < 0.05 ? null : (dif > 0) === bomSobe, mxx = cmpMax(v, m);
    return `<tr><td>${r}</td><td class="n"><b class="${bom === false ? "ruim" : ""}">${v == null ? "—" : fm(v)}</b></td><td class="n">${m == null ? "—" : fm(m)}</td>
      <td class="bar"><span class="cb"><i class="p ${bom === false ? "ruim" : ""}" style="width:${((v || 0) / mxx) * 100}%"></i>${m != null ? `<i class="m" style="left:${(m / mxx) * 100}%" title="Média da equipe"></i>` : ""}</span></td></tr>`; }).join("")}</tbody></table>
    <p class="wnota">Média entre os ${eqp.length} manutentores com atendimento no período. Em vermelho, quando está pior que a média.</p>`;
  const compo = [["Serviço", R.serv, W_COR.serv], ["Deslocamento", R.des, W_COR.des], ["Material", R.mat, W_COR.mat], ["Pausas", R.par, W_COR.par]], totC = compo.reduce((s, x) => s + x[1], 0) || 1;
  $("#wDoc").innerHTML = `<article class="wdoc" id="wDocPrint">
    <header class="wdoc-h"><img src="${C.LOGO}" alt=""><div><small>${esc(C.NOME_EMPRESA)} · Manutenção das granjas</small><h1>Relatório individual de atendimentos</h1></div>
      <dl><dt>Emitido em</dt><dd>${new Date().toLocaleString("pt-BR", { timeZone: TZ })}</dd><dt>Por</dt><dd>${esc(S.eu.nome)}</dd></dl></header>
    <div class="wdoc-pess">${av(uid)}<div><b>${esc(u.nome)}</b><span>${u.perfis.map((p) => PERFIS[p]?.nome).filter(Boolean).join(" · ")}</span></div>
      <dl><dt>Período</dt><dd>${F.rot}</dd><dt>Granja</dt><dd>${f.nuc ? esc(nomeN(+f.nuc)) : "Todas"}</dd><dt>Tipo</dt><dd>${f.tipo ? (f.tipo === "CORRETIVA" ? "Corretivas" : "Preventivas") : "Corretivas e preventivas"}</dd></dl></div>
    <h3 class="wdoc-s">1. Resumo</h3>
    <p class="wconc">${esc(u.nome.split(" ")[0])} recebeu <b>${R.n}</b> OS e finalizou <b>${R.nFin}</b> em ${F.rot.toLowerCase()}, com <b>${fmtHoras(R.trab)}</b> trabalhadas${R.taxa != null ? ` e <b>${Math.round(R.taxa)}%</b> resolvido na 1ª vez` : ""}.</p>
    <div class="wdest">
      <div><small>OS recebidas</small><b>${R.n}</b><span>${R.nFin} finalizadas · ${R.aberto} em aberto</span></div>
      <div><small>Horas de serviço</small><b>${fmtHoras(R.serv)}</b><span>de ${fmtHoras(R.trab)} trabalhadas</span></div>
      <div><small>Resolvido na 1ª</small><b class="${R.taxa != null && R.taxa < 85 ? "ruim" : ""}">${R.taxa == null ? "—" : `${Math.round(R.taxa)}%`}</b><span>${R.conf} confirmadas pelo técnico</span></div>
      <div><small>Tempo de resposta</small><b>${fmtMin(R.respMed)}</b><span>mediana: direcionada → iniciou</span></div>
    </div>
    <div class="wgrp">
      <section><h4>Produção</h4>${box("Finalizadas", R.nFin)}${box("Em aberto", R.aberto, "fila, andamento ou aguardando")}${box("Em apoio a outro líder", fmtHoras(R.apMin), `${R.ap.length} OS`)}</section>
      <section><h4>Qualidade</h4>${box("Recusadas", R.recus, "", R.recus ? "ruim" : "")}${box("Não resolvidas", R.nao, "retrabalho", R.nao ? "ruim" : "")}${box("Confirmadas", R.conf)}</section>
      <section><h4>Tempo</h4>${box("Execução média", fmtMin(R.execMed), "por atendimento")}${box("Horas trabalhadas", fmtHoras(R.trab), "serviço + desloc. + material")}${box("Pausas", fmtHoras(R.par), "almoço, peça, expediente…")}</section>
    </div>
    <div class="wcompo"><span>Composição do tempo</span><div>${compo.filter((x) => x[1] > 0).map(([r, v, c]) => `<i style="flex:${v};background:${c}" title="${r}: ${fmtHoras(v)}"></i>`).join("")}</div>
      <p>${compo.map(([r, v, c]) => `<em><i style="background:${c}"></i>${r} <b>${Math.round((v / totC) * 100)}%</b> · ${fmtHoras(v)}</em>`).join("")}</p></div>
    <h3 class="wdoc-s">2. OS com ${esc(u.nome.split(" ")[0])} agora <em>${comEle.length}</em></h3>
    <p class="wconc">${comEle.length ? `Hoje há <b>${comEle.length}</b> OS com ele: <b>${naoAt.length}</b> ainda não atendidas e <b>${mais(7)}</b> abertas há mais de 7 dias${mais(30) ? ` (<b>${mais(30)}</b> há mais de 30)` : ""}.` : "Nenhuma OS com ele agora. 👍"}</p>
    <div class="wdest w5">
      <div><small>Em aberto com ele</small><b>${comEle.length}</b><span>na fila, em andamento ou pausadas</span></div>
      <div><small>Não atendidas</small><b class="${naoAt.length ? "ruim" : ""}">${naoAt.length}</b><span>direcionadas e ainda não iniciadas</span></div>
      <div><small>Há mais de 7 dias</small><b class="${mais(7) ? "ruim" : ""}">${mais(7)}</b><span>abertas há 7 dias ou mais</span></div>
      <div><small>Há mais de 14 dias</small><b class="${mais(14) ? "ruim" : ""}">${mais(14)}</b><span>abertas há 14 dias ou mais</span></div>
      <div><small>Há mais de 30 dias</small><b class="${mais(30) ? "ruim" : ""}">${mais(30)}</b><span>abertas há 30 dias ou mais</span></div>
    </div>
    <div class="wsub"><b>Idade das OS em aberto com ele</b><span>Quanto tempo cada OS está aberta, contando da abertura (hoje).</span></div>
    ${wBarraIdade(comEle)}
    ${velhas.length ? `<table class="wt wvel"><thead><tr><th>OS</th><th>Aberta há</th><th>Granja · local</th><th>Serviço</th><th>Class.</th><th>Situação</th></tr></thead><tbody>${velhas.map((o) => `<tr><td><button class="wos" data-os="${o.id}">${osId(o.id)}</button></td><td><b class="${wDias(o) >= 7 ? "ruim" : ""}">${fmtMin(wDias(o) * 1440)}</b></td><td>${esc(nomeN(o.nucleo_id))} · ${localCurto(o.galpoes)}</td><td class="wdesc">${esc(o.descricao || "")}</td><td>${sev(o.prioridade)}</td><td>${stTag(o.status, o)}</td></tr>`).join("")}</tbody></table>${comEle.length > 6 ? `<p class="wnota">Mostrando as 6 mais antigas de ${comEle.length}.</p>` : ""}` : ""}
    <h3 class="wdoc-s">3. Evolução nos últimos 6 meses</h3>
    <p class="wconc">${(() => { const t = (k) => m6.reduce((q, m) => q + m[k], 0), a = m6[m6.length - 1], b = m6[m6.length - 2]; return `Em 6 meses: <b>${t("rec")}</b> recebidas, <b>${t("feitas")}</b> feitas, <b>${t("rej")}</b> recusadas e <b>${t("nao")}</b> não resolvidas.${b ? ` No último mês fez <b>${a.feitas}</b> (antes, <b>${b.feitas}</b>).` : ""}`; })()}</p>
    ${wMeses(m6, [{ k: "rec", r: "Recebidas", c: "#CBD5E1" }, { k: "feitas", r: "Feitas (finalizadas)", c: "#334155" }, { k: "rej", r: "Rejeitadas (recusou)", c: "#F59E0B" }, { k: "nao", r: "Não resolvidas", c: "#C8102E" }],
      { k: "horas", r: "Horas trabalhadas", c: "#C8102E", fmt: (v) => `${Math.round(v)}h` })}
    <p class="wler">${ic("info")}<span><b>Como ler:</b> para cada mês, as barras mostram quantas OS ele recebeu (cinza claro), quantas terminou (grafite), quantas recusou (amarelo) e quantas o técnico disse que não resolveu (vermelho). A linha vermelha fina são as horas trabalhadas no mês (eixo da direita).</span></p>
    <table class="wt wm6"><thead><tr><th>Mês</th>${m6.map((m) => `<th class="n ${m.atual ? "on" : ""}">${m.lbl}</th>`).join("")}<th class="n">Total</th></tr></thead><tbody>
      ${[["Recebidas", "rec", (v) => v], ["Feitas", "feitas", (v) => v], ["Rejeitadas", "rej", (v) => v], ["Não resolvidas", "nao", (v) => v], ["Horas trabalhadas", "horas", (v) => fmtHoras(v * 60)]].map(([r, k, fm]) =>
        `<tr><td>${r}</td>${m6.map((m) => `<td class="n ${m.atual ? "on" : ""} ${["rej", "nao"].includes(k) && m[k] ? "ruim" : ""}">${fm(m[k])}</td>`).join("")}<td class="n"><b>${fm(m6.reduce((q, m) => q + m[k], 0))}</b></td></tr>`).join("")}</tbody></table>
    <h3 class="wdoc-s">4. Comparação com a equipe</h3>
    <p class="wconc">O traço preto em cada barra é a média da equipe: barra além do traço = acima da média. Em vermelho, quando está pior que a média.</p>${eqp.length > 1 ? cmpHtml : `<div class="wvazio">Só há um manutentor com atendimentos no período.</div>`}
    <h3 class="wdoc-s">5. Horas trabalhadas por ${f.mes ? "dia" : "mês"}</h3>${graf}
    <h3 class="wdoc-s">6. Atendimentos por granja</h3>
    ${Object.keys(porNuc).length ? `<div class="wcols2">${wBarras(Object.values(porNuc).sort((a, b) => b.n - a.n).map((x) => ({ k: x.l, l: x.l, v: x.n, h: x.s })), { cor: "#64748B", fmt: (v) => `${v} OS`, sub: (x) => `${fmtHoras(x.h)} de serviço` })}</div>` : `<div class="wvazio">Sem atendimentos no período.</div>`}
    <h3 class="wdoc-s">7. Atendimentos detalhados <em>${R.n}</em></h3>
    ${R.n ? `<div class="wdetbox"><table class="wt wdet"><thead><tr><th>OS</th><th>Granja · local</th><th>Serviço</th><th>Class.</th><th>Datas</th><th class="n">Resposta</th><th class="n">Serviço</th><th>Outros tempos</th></tr></thead>
      <tbody>${R.ats.map((x) => { const [r, c] = wSit(x.a); return `<tr><td><button class="wos" data-os="${x.a.os_id}">${osId(x.a.os_id)}</button><span class="wres ${c} wsit">${r}</span></td><td>${esc(nomeN(x.o?.nucleo_id))} · ${localCurto(x.o?.galpoes)}</td>
        <td class="wdesc">${esc(x.o?.descricao || "")}${x.a.servico_realizado ? `<small>Feito: ${esc(x.a.servico_realizado)}</small>` : ""}</td><td>${sev(x.o?.prioridade)}</td><td class="wdatas"><span><em>Dir.</em>${fmtDH(x.a.direcionada_em)}</span><span><em>Iní.</em>${fmtDH(x.a.iniciada_em)}</span><span><em>Fim</em>${fmtDH(x.a.finalizada_em)}</span></td>
        <td class="n">${fmtMin(x.resp)}</td><td class="n"><b>${x.a.iniciada_em ? fmtMin(x.t.serv) : "—"}</b></td><td class="wdatas"><span><em>Desl.</em>${x.t.des ? fmtMin(x.t.des) : "—"}</span><span><em>Mat.</em>${x.t.mat ? fmtMin(x.t.mat) : "—"}</span><span><em>Pausa</em>${x.t.par ? fmtMin(x.t.par) : "—"}</span></td></tr>`; }).join("")}</tbody>
      <tfoot><tr><td colspan="6">Total (${R.nFin} finalizado(s))</td><td class="n"><b>${fmtHoras(R.serv)}</b></td><td class="wdatas"><span><em>Desl.</em>${fmtHoras(R.des)}</span><span><em>Mat.</em>${fmtHoras(R.mat)}</span><span><em>Pausa</em>${fmtHoras(R.par)}</span></td></tr></tfoot></table></div>` : `<div class="wvazio">Nenhum atendimento direcionado a ${esc(u.nome)} no período.</div>`}
    <h3 class="wdoc-s">8. Recusas e serviços não resolvidos <em>${ocorr.length}</em></h3>
    ${ocorr.length ? `<table class="wt"><thead><tr><th>OS</th><th>Data</th><th>Ocorrência</th><th>Motivo / observação</th></tr></thead><tbody>${ocorr.map((x) => `<tr><td><button class="wos" data-os="${x.a.os_id}">${osId(x.a.os_id)}</button></td><td>${fmtDH(x.a.avaliado_em)}</td><td><span class="wres ruim">${wSit(x.a)[0]}</span></td><td class="wdesc">${esc(x.a.motivo_recusa || D.obsNao(x.a) || "—")}</td></tr>`).join("")}</tbody></table>` : `<div class="wvazio">Nenhuma recusa ou retrabalho no período. 👍</div>`}
    <h3 class="wdoc-s">9. Material do carro utilizado <em>${mats.length}</em></h3>
    ${mats.length ? `<table class="wt"><thead><tr><th>OS</th><th>Código</th><th>Produto</th><th>Controle</th><th class="n">Quantidade</th></tr></thead><tbody>${mats.map((m) => `<tr><td>${osId(m.os)}</td><td class="mono">${esc(m.codigo)}</td><td>${esc(m.material)}</td><td>${esc(m.controle || "—")}</td><td class="n">${Number(m.quantidade).toLocaleString("pt-BR")} ${esc(m.unidade)}</td></tr>`).join("")}</tbody></table>` : `<div class="wvazio">Nenhum material do carro no período.</div>`}
    <div class="wass"><div><span></span>${esc(u.nome)}<small>Manutentor</small></div><div><span></span>Gestor de manutenção<small>Assinatura</small></div></div>
    <p class="wnota">Horas de serviço = execução de fato (de Iniciar a Finalizar, sem deslocamento, busca de material e pausas). Tempo de resposta = da OS direcionada até o manutentor iniciar. Dados do sistema OS Granjas.</p>
  </article>`;
  $("#wDoc").onclick = (e) => { const o = e.target.closest("[data-os]"); if (o) abrirOS(+o.dataset.os); };
}

/* ===== v9.9.3 · análises e relatório em slides (trazidos da prévia v11) ===== */
const RW = { az: "#2F6FED", azc: "#BFD3FB", azm: "#7FA6F4", esc: "#1E3A8A", cinza: "#CBD5E1", cinzaE: "#94A3B8", verde: "#16A34A", ambar: "#F59E0B", verm: "#C8102E", roxo: "#8B5CF6", ciano: "#0EA5E9" };
const RW_ET = [["gestor", "Encaminhar", "Gestor", RW.esc], ["fila", "Fila (até iniciar)", "Manutentor", RW.azc], ["des", "Deslocamento", "Manutentor", RW.ciano], ["mat", "Busca de material", "Manutentor", RW.ambar],
  ["serv", "Execução", "Manutentor", RW.az], ["par", "Pausas", "Manutentor", RW.cinza], ["pred", "Serviço predial", "Pedreiro", "#A16207"], ["tec", "Confirmação", "Técnico", RW.roxo]];
const RW_IDADE = [["até 3 dias", 0, 3, RW.azc], ["3 a 7 dias", 3, 7, RW.azm], ["7 a 14 dias", 7, 14, RW.az], ["14 a 30 dias", 14, 30, RW.esc], ["mais de 30 dias", 30, 1e9, RW.verm]];
const RW_LEAD = [["até 4 h", 0, 240], ["4 a 8 h", 240, 480], ["8 a 24 h", 480, 1440], ["1 a 3 dias", 1440, 4320], ["3 a 7 dias", 4320, 10080], ["mais de 7 dias", 10080, 1e12]];
const rwP = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const rwQ = (arr, q) => { const v = arr.filter((x) => x != null && isFinite(x)).sort((a, b) => a - b); if (!v.length) return null; const i = (v.length - 1) * q, lo = Math.floor(i); return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (i - lo); };
const SIT_W = { "ABERTA": ["A direcionar", "#3B82F6"], "PENDENTE DE ATENDIMENTO": ["Pendente", "#F97316"], "DIRECIONADA": ["Direcionada", "#8B5CF6"], "EM ATENDIMENTO": ["Em atendimento", "#0EA5E9"],
  "AGUARDANDO CONFIRMAÇÃO": ["Aguardando técnico", "#F59E0B"], "CONCLUÍDA": ["Concluída", "#22C55E"], "CANCELADA": ["Cancelada", "#6B7280"] };
const sitW = (o) => o.predial && o.status === "DIRECIONADA" ? ["Serviço predial", "#A16207"] : o.pausada_em && o.status === "EM ATENDIMENTO" && !ehEtapa(o.pausa_motivo) ? ["Pausada", "#64748B"] : SIT_W[o.status] || [o.status, "#6B7280"];
const RN = { ink: "#0F172A", ink2: "#334155", mut: "#64748B", line: "#E2E8F0", az: "#2563EB", azc: "#BFDBFE", azm: "#60A5FA", nav: "#1E3A8A", ok: "#15803D", okc: "#DCFCE7", at: "#B45309", atc: "#FEF3C7", rd: "#B91C1C", rdc: "#FEE2E2", cinza: "#CBD5E1" };
// metas de prazo SUGERIDAS (corrido, da abertura até a confirmação do técnico) — validar com a gestão
const RN_META = { EMERGENCIA: 8 * 60, ALTA: 48 * 60, MEDIA: 5 * 1440, BAIXA: 10 * 1440 };
const rnMed = (l) => mediana(l.filter((x) => x != null && isFinite(x)));
const rnLead = (o) => (o.confirmada_em ? wReal(o.aberta_em, o.confirmada_em) : null);
const rnN = (v, d = 0) => (v == null || !isFinite(v) ? "—" : v.toLocaleString("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: d }));
const rnDia = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
function rnDados(D) {
  const { F } = D, agora = new Date(), ok = (o) => o.status !== "CANCELADA";
  const fimP = agora < F.fim ? agora : F.fim, parcial = agora < F.fim && agora > F.ini, dur = fimP - F.ini;
  const antIni = F.ant, antFim = parcial ? new Date(+F.ant + dur) : F.ini;
  const todas = D.todas.filter(ok);
  // meses (12) para tendência
  const meses = []; for (let i = 11; i >= 0; i--) { const a = new Date(F.ini.getFullYear(), F.ini.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1); meses.push([a, b > fimP ? fimP : b, MES3[a.getMonth()]]); }
  const janela = (a, b) => {
    const ab = todas.filter((o) => wDentro(o.aberta_em, a, b)), co = todas.filter((o) => wDentro(o.confirmada_em, a, b));
    const noPrazo = co.filter((o) => o.prioridade && RN_META[o.prioridade]), dentro = noPrazo.filter((o) => rnLead(o) <= RN_META[o.prioridade]);
    const av = D.A.filter((x) => wDentro(x.avaliado_em, a, b) && ["CONFIRMADO", "NAO_RESOLVIDO"].includes(x.resultado));
    const fin = D.A.filter((x) => wDentro(x.finalizada_em, a, b)), t = fin.map((x) => D.tAt(x));
    const serv = t.reduce((s, x) => s + x.serv, 0), trab = t.reduce((s, x) => s + x.serv + x.des + x.mat, 0);
    const bl = todas.filter((o) => new Date(o.aberta_em) < b && !(o.confirmada_em && new Date(o.confirmada_em) < b));
    return { ab: ab.length, co: co.length, bl: bl.length, lead: rnMed(co.map(rnLead)), ini: rnMed(ab.map((o) => o.min_ate_inicio)), prazo: noPrazo.length ? (dentro.length / noPrazo.length) * 100 : null, nPrazo: noPrazo.length,
      retr: av.length ? (av.filter((x) => x.resultado === "NAO_RESOLVIDO").length / av.length) * 100 : null, serv, prod: trab ? (serv / trab) * 100 : null, idade: bl.length ? bl.reduce((s, o) => s + (b - new Date(o.aberta_em)) / 864e5, 0) / bl.length : null };
  };
  const cur = janela(F.ini, fimP), ant = janela(antIni, antFim), tri = meses.slice(-4, -1).map(([a, b]) => janela(a, parcial ? new Date(Math.min(+b, +a + dur)) : b));
  const m3 = (k) => { const v = tri.map((x) => x[k]).filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const serie = meses.map(([a, b]) => janela(a, b));
  // semanas (12) para o fluxo
  const sem = []; const fimS = new Date(fimP); fimS.setHours(23, 59, 59); const seg = new Date(fimS); seg.setDate(seg.getDate() - ((seg.getDay() + 6) % 7)); seg.setHours(0, 0, 0, 0);
  for (let i = 11; i >= 0; i--) { const a = new Date(seg); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); sem.push({ a, b, rot: rnDia(a), ab: todas.filter((o) => wDentro(o.aberta_em, a, b)).length, co: todas.filter((o) => wDentro(o.confirmada_em, a, b)).length, bl: a > agora ? null : todas.filter((o) => new Date(o.aberta_em) < (b > agora ? agora : b) && !(o.confirmada_em && new Date(o.confirmada_em) < (b > agora ? agora : b))).length }); }
  // janela estrutural: 90 dias
  const j90 = new Date(fimP - 90 * 864e5), c90 = todas.filter((o) => wDentro(o.confirmada_em, j90, fimP)), a90 = todas.filter((o) => wDentro(o.aberta_em, j90, fimP));
  const tr = c90.map((o) => temposResp(o, D.A, D.P));
  const etapas = RW_ET.map(([k, r, q, c]) => ({ k, r, q, c, v: tr.length ? tr.reduce((s, x) => s + x[k], 0) / tr.length : 0 })).filter((e) => e.v > 0.5);
  // prazo por classificação (período, com 90 dias de apoio)
  const prazo = Object.keys(RN_META).map((p) => { const l = c90.filter((o) => o.prioridade === p), lp = todas.filter((o) => o.prioridade === p && wDentro(o.confirmada_em, F.ini, fimP));
    const dentro = (x) => x.filter((o) => rnLead(o) <= RN_META[p]).length; return { p, n: l.length, pct: l.length ? (dentro(l) / l.length) * 100 : null, med: rnMed(l.map(rnLead)), p90: rwQ(l.map(rnLead), 0.9), nP: lp.length, pctP: lp.length ? (dentro(lp) / lp.length) * 100 : null }; });
  // mapa granja × equipamento (90 dias)
  const eqs = [...new Set(a90.map((o) => o.equipamento || "Outros"))], gs = [...new Set(a90.map((o) => o.nucleo_id))];
  const cel = {}; a90.forEach((o) => { const k = `${o.nucleo_id}|${o.equipamento || "Outros"}`; cel[k] = (cel[k] || 0) + 1; });
  const totG = (g) => a90.filter((o) => o.nucleo_id === g).length, totE = (e) => a90.filter((o) => (o.equipamento || "Outros") === e).length;
  const gOrd = gs.sort((a, b) => totG(b) - totG(a)), eOrd = eqs.sort((a, b) => totE(b) - totE(a)).slice(0, 8);
  // equipe (90 dias)
  const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor") && !u.excluido_em);
  const equipe = mnts.map((u) => { const fin = D.A.filter((x) => x.manutentor_id === u.id && wDentro(x.finalizada_em, j90, fimP)), av = D.A.filter((x) => x.manutentor_id === u.id && wDentro(x.avaliado_em, j90, fimP) && ["CONFIRMADO", "NAO_RESOLVIDO"].includes(x.resultado));
    const t = fin.map((x) => D.tAt(x)), serv = t.reduce((s, x) => s + x.serv, 0), trab = t.reduce((s, x) => s + x.serv + x.des + x.mat, 0);
    return { u, fin: fin.length, horas: trab / 60, retr: av.length ? (av.filter((x) => x.resultado === "NAO_RESOLVIDO").length / av.length) * 100 : null, nav: av.length, prod: trab ? (serv / trab) * 100 : null, exec: fin.length ? serv / fin.length : null,
      fila: D.abertos.filter((o) => { const q = comQuem(o, D.A); return q[0] === "manut" && q[1] === u.id; }).length }; }).filter((x) => x.fin || x.fila).sort((a, b) => b.fin - a.fin);
  // backlog
  const bk = D.abertos.map((o) => ({ o, d: wDias(o), q: comQuem(o, D.A) })).sort((a, b) => b.d - a.d);
  const faixas = [["< 7 dias", 0, 7], ["7–30 dias", 7, 30], ["> 30 dias", 30, 1e9]];
  const aging = [...Object.keys(PRIO), null].map((p) => ({ p, v: faixas.map(([, a, b]) => bk.filter((x) => (x.o.prioridade || null) === p && x.d >= a && x.d < b).length) })).filter((x) => x.v.some(Boolean));
  const tecs = rnTecnicos(D, F.ini, fimP);
  return { F, fimP, parcial, cur, ant, m3, serie, meses, sem, j90, c90, a90, etapas, tr, prazo, cel, gOrd, eOrd, totG, totE, equipe, bk, aging, faixas, tecs };
}
// confirmação do técnico: do fim do atendimento (manutentor finalizou) até o técnico conferir — por quem abriu a OS
function rnTecnicos(D, a0, a1) {
  const agora = new Date(), osM = new Map(D.todas.map((o) => [o.id, o])), P = {};
  const pt = (uid) => (P[uid] = P[uid] || { uid, abertas: 0, conf: 0, nr: 0, t: [], tReal: [], ate24: 0, ag: [] });
  D.todas.filter((o) => o.status !== "CANCELADA" && wDentro(o.aberta_em, a0, a1) && o.solicitante_id).forEach((o) => pt(o.solicitante_id).abertas++);
  D.A.forEach((a) => { const o = osM.get(a.os_id); if (!o || !o.solicitante_id || !a.finalizada_em || a.destino === "PREDIAL") return;
    const urg = ["EMERGENCIA", "ALTA"].includes(o.prioridade), dur = (b) => { const real = Math.max(0, (new Date(b) - new Date(a.finalizada_em)) / 6e4); return [urg ? real : minUteis(o.solicitante_id, a.finalizada_em, b), real]; };
    if (["CONFIRMADO", "NAO_RESOLVIDO"].includes(a.resultado) && a.avaliado_em && wDentro(a.avaliado_em, a0, a1)) { const x = pt(o.solicitante_id), [u, r] = dur(a.avaliado_em);
      x[a.resultado === "CONFIRMADO" ? "conf" : "nr"]++; x.t.push(u); x.tReal.push(r); if (r <= 1440) x.ate24++; }
    else if (!a.resultado && !a.avaliado_em && o.status === "AGUARDANDO CONFIRMAÇÃO") { const [u, r] = dur(agora.toISOString()); pt(o.solicitante_id).ag.push({ o, u, r }); } });
  return Object.values(P).filter((x) => x.t.length || x.ag.length).map((x) => { const n = x.t.length;
    return { ...x, u: S.usuarios[x.uid], nome: nomeU(x.uid), n, med: rnMed(x.t), media: n ? x.t.reduce((s, v) => s + v, 0) / n : null, p24: n ? (x.ate24 / n) * 100 : null, maxAg: x.ag.length ? Math.max(...x.ag.map((y) => y.r)) : null }; })
    .sort((a, b) => (b.media || 0) - (a.media || 0));
}
function rnInsights(R) {
  const L = [], { cur, ant } = R, p = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);
  const dA = p(cur.ab, ant.ab); if (dA != null && Math.abs(dA) >= 15) L.push({ s: dA > 0 ? 2 : 0, t: `<b>Demanda ${dA > 0 ? "subiu" : "caiu"} ${Math.abs(dA)}%</b>: ${cur.ab} OS abertas contra ${ant.ab} no mesmo intervalo do período anterior.` });
  const saldo = cur.co - cur.ab; L.push({ s: saldo < 0 ? 2 : 0, t: saldo < 0 ? `<b>A fila está crescendo</b>: entraram ${cur.ab} OS e saíram ${cur.co} no período (saldo de ${saldo}). Backlog hoje: ${R.bk.length} OS.` : `<b>A equipe está vencendo a fila</b>: saíram ${cur.co} OS para ${cur.ab} que entraram. Backlog hoje: ${R.bk.length} OS.` });
  const tot = R.etapas.reduce((s, e) => s + e.v, 0), top = [...R.etapas].sort((a, b) => b.v - a.v)[0];
  if (top && tot) L.push({ s: top.v / tot > 0.35 ? 2 : 1, t: `<b>Maior gargalo: ${top.r.toLowerCase()} (${top.q.toLowerCase()})</b> — ${Math.round((top.v / tot) * 100)}% do tempo médio da OS, ${fmtMin(top.v)} de ${fmtMin(tot)}. Base: ${R.tr.length} OS concluídas em 90 dias.` });
  const pior = R.prazo.filter((x) => x.n >= 3 && x.pct != null).sort((a, b) => a.pct - b.pct)[0];
  if (pior && pior.pct < 80) L.push({ s: pior.pct < 60 ? 3 : 2, t: `<b>${PRIO[pior.p].rot}: só ${Math.round(pior.pct)}% no prazo sugerido</b> (${fmtMin(RN_META[pior.p])}). Mediana real: ${fmtMin(pior.med)}.` });
  const velhas = R.bk.filter((x) => x.d >= 30); if (velhas.length) L.push({ s: 3, t: `<b>${velhas.length} OS com mais de 30 dias em aberto</b> — a mais antiga é ${osId(velhas[0].o.id)} (${Math.floor(velhas[0].d)} dias, ${esc(nomeN(velhas[0].o.nucleo_id))}). Precisa de decisão.` });
  const hot = Object.entries(R.cel).sort((a, b) => b[1] - a[1])[0]; if (hot && hot[1] >= 2) { const [g, e] = hot[0].split("|"); L.push({ s: 1, t: `<b>Reincidência: ${esc(e)} em ${esc(nomeN(+g))}</b> — ${hot[1]} OS em 90 dias. Candidato a preventiva ou troca.` }); }
  return L.sort((a, b) => b.s - a.s).slice(0, 5);
}
const DK = { az: "#334155", azc: "#E2E8F0", azm: "#CBD5E1", ci: "#64748B", vd: "#1E293B", vdc: "#E2E8F0", am: "#64748B", amc: "#F1F5F9", vm: "#C8102E", vmc: "#FBE3E7", tx: "#0F172A", t2: "#475569", t3: "#94A3B8", ln: "#E2E8F0", sf: "#F8FAFC",
  gestor: "#1E293B", manut: "#64748B", tec: "#8A97AB" };
const dkMesC = (d) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
const dkN = (v, d = 0) => (v == null || !isFinite(v) ? "—" : v.toLocaleString("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: d }));
const dkChip = (cur, ant, bomSobe, base, fmt = (x) => dkN(x)) => {
  if (cur == null || ant == null || !isFinite(ant)) return `<span class="dk-chip">sem comparação</span>`;
  if (ant === 0 && cur === 0) return `<span class="dk-chip">igual ${base}</span>`;
  const d = ant ? Math.round(((cur - ant) / Math.abs(ant)) * 100) : 100, bom = d === 0 ? null : (d > 0) === bomSobe;
  return `<span class="dk-chip ${bom == null ? "" : bom ? "bom" : "ruim"}" title="antes: ${fmt(ant)}">${d > 0 ? "▲" : d < 0 ? "▼" : "="} ${Math.abs(d)}% ${base} · ${bom == null ? "estável" : bom ? "melhorou" : "piorou"}</span>`;
};
const dkTopo = (rod, n, tot) => `<div class="dk-top"><img src="${C.LOGO}" alt=""><div><b>${esc(C.NOME_EMPRESA)}</b><small>Sistema OS Granjas · Relatório consolidado de manutenção</small></div>
  <dl><dt>Período</dt><dd>${rod}</dd><dt>Página</dt><dd>${n} de ${tot}</dd></dl></div>`;
const dkRod = () => `<footer class="dk-f"><span>Emitido em ${new Date().toLocaleString("pt-BR", { timeZone: TZ, dateStyle: "short", timeStyle: "short" })} por ${esc(S.eu.nome)} · dados do sistema OS Granjas</span><span>Uso interno</span></footer>`;
function dkSlide(n, tot, kicker, titulo, corpo, { ler = "", sig = [], cls = "", rod } = {}) {
  return `<section class="dk-s ${cls}" data-i="${n}"><div class="dk-in">${dkTopo(rod, n, tot)}
    <header class="dk-h"><span class="dk-k"><em>${String(n - 1).padStart(2, "0")}</em>${kicker}</span><h2>${titulo}</h2></header>
    <div class="dk-b ${sig.length || ler ? "com-lado" : ""}"><div class="dk-v">${corpo}</div>
      ${sig.length || ler ? `<aside class="dk-lado">${ler ? `<div class="dk-ler"><b>${ic("info")}Como ler</b><p>${ler}</p></div>` : ""}${sig.length ? `<div class="dk-sig"><b>O que isso significa</b><ul>${sig.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : ""}</aside>` : ""}</div>
    ${dkRod()}</div></section>`;
}
function rsMeses(D, n = 12) {
  const ref = D.f.mes ? new Date(D.F.ini) : new Date(Math.min(Date.now(), +D.F.fim - 1)), out = [];
  const nrSet = new Set(D.A.filter((a) => a.resultado === "NAO_RESOLVIDO").map((a) => a.os_id));
  for (let i = n - 1; i >= 0; i--) { const a = new Date(ref.getFullYear(), ref.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), l = D.todas.filter((o) => wDentro(o.aberta_em, a, b));
    out.push({ lbl: `${MES3[a.getMonth()]}${a.getMonth() === 0 ? "/" + String(a.getFullYear()).slice(2) : ""}`, rot: `${MESES[a.getMonth()]}/${a.getFullYear()}`, ab: l.filter((o) => o.status !== "CANCELADA").length, res: l.filter((o) => o.status === "CONCLUÍDA").length,
      aberto: l.filter((o) => ABERTOS.includes(o.status)).length, canc: l.filter((o) => o.status === "CANCELADA").length, nr: l.filter((o) => nrSet.has(o.id)).length }); }
  return out;
}
function dkSlides(R) {
  const { cur, ant, F } = R, porMes = !!R.f?.mes, mes = porMes ? MESES[F.ini.getMonth()] : "Ano", mesA = porMes ? MESES[F.ant.getMonth()] : String(F.ant.getFullYear());
  const per = R.parcial ? (porMes ? `1 a ${R.fimP.getDate()} de ${mes.toLowerCase()}` : `1º de janeiro a ${dkMesC(R.fimP)}`) : porMes ? mes : `ano de ${F.ini.getFullYear()}`, base = porMes ? `vs ${mesA.toLowerCase().slice(0, 3)}` : `vs ${mesA}`;
  const filt = `${R.f?.nuc ? nomeN(+R.f.nuc) : "Todas as granjas"}${R.f?.tipo ? ` · só ${R.f.tipo === "PREVENTIVA" ? "preventivas" : "corretivas"}` : ""}`;
  const rod = `${mes} ${F.ini.getFullYear()}${R.parcial ? ` (até ${dkMesC(R.fimP)})` : ""}`;
  const L = []; const add = (k, t, c, o = {}) => L.push([k, t, c, o]);
  // ---------- 1 · capa
  const kp = [["OS abertas", dkN(cur.ab), dkChip(cur.ab, ant.ab, false, base), "demanda que chegou"], ["OS concluídas", dkN(cur.co), dkChip(cur.co, ant.co, true, base), "confirmadas pelo técnico"],
    ["Tempo até concluir", fmtMin(cur.lead), dkChip(cur.lead, ant.lead, false, base, fmtMin), "mediana, da abertura à confirmação"], ["Em aberto agora", dkN(R.bk.length), `<span class="dk-chip ${R.bk.filter((x) => x.d >= 7).length ? "ruim" : "bom"}">${R.bk.filter((x) => x.d >= 7).length} há mais de 7 dias</span>`, "fila de hoje"]];
  L.push(["capa", `<div class="dk-capa"><div class="dk-capa-t"><span class="dk-k">Relatório consolidado de manutenção · granjas</span><h1>${porMes ? `${mes} de ${F.ini.getFullYear()}` : `Ano de ${F.ini.getFullYear()}`}</h1>
      <p>${R.parcial ? `Período parcial: <b>${per}</b>, comparado com o mesmo intervalo de ${porMes ? mesA.toLowerCase() : mesA}.` : `${porMes ? "Mês fechado" : "Ano fechado"}, comparado com ${porMes ? mesA.toLowerCase() : mesA}.`} ${esc(filt)}.</p></div>
    <div class="dk-capa-k">${kp.map(([r, v, c, s]) => `<div><small>${r}</small><b>${v}</b><em>${s}</em>${c}</div>`).join("")}</div></div>`]);
  // ---------- 2 · em 1 minuto
  const ins = rnInsights(R), icn = ["check", "info", "alert", "alert"], tom = ["bom", "info", "at", "rd"];
  add("Resumo", "O mês em 1 minuto", `<div class="dk-res">${ins.map((x, i) => `<div class="dk-ri ${tom[x.s]}"><span class="dk-rn">${i + 1}</span><span class="dk-ric">${ic(icn[x.s])}</span><p>${x.t}</p></div>`).join("")}</div>`,
    { ler: "Os pontos estão em ordem de importância. <b style='color:#C8102E'>Vermelho</b> pede decisão, <b>grafite</b> pede atenção e <b style='color:#94A3B8'>cinza</b> é informação ou ponto positivo.", cls: "" });
  // ---------- 3 · demanda × entrega (12 semanas)
  const S12 = R.sem, tE = S12.reduce((s, x) => s + x.ab, 0), tS = S12.reduce((s, x) => s + x.co, 0), cap = tE ? Math.round((tS / tE) * 100) : null;
  const W = 820, H = 380, pl = 30, pr = 16, pt = 40, pb = 64, gw = (W - pl - pr) / S12.length, mx = Math.max(4, ...S12.map((x) => Math.max(x.ab, x.co))) * 1.18, y = (v) => pt + (H - pt - pb) * (1 - v / mx), bw = Math.min(22, gw * 0.32);
  const pico = S12.reduce((a, x, i) => (x.ab > S12[a].ab ? i : a), 0);
  const sv3 = `<svg viewBox="0 0 ${W} ${H}" class="dk-svg">${[0, 0.5, 1].map((q) => `<line x1="${pl}" x2="${W - pr}" y1="${y((mx / 1.18) * q)}" y2="${y((mx / 1.18) * q)}" class="g"/>`).join("")}
    ${S12.map((s, i) => { const x0 = pl + gw * i + gw / 2, sd = s.co - s.ab, atual = s.b > new Date(); return `<g class="${atual ? "parc" : ""}">
      <rect x="${x0 - bw - 2}" y="${y(s.ab)}" width="${bw}" height="${H - pb - y(s.ab)}" rx="4" fill="${DK.azm}"/><rect x="${x0 + 2}" y="${y(s.co)}" width="${bw}" height="${H - pb - y(s.co)}" rx="4" fill="${DK.az}"/>
      <text x="${x0 - bw / 2 - 2}" y="${y(s.ab) - 6}" text-anchor="middle" class="vl s">${s.ab || ""}</text><text x="${x0 + bw / 2 + 2}" y="${y(s.co) - 6}" text-anchor="middle" class="vl s d">${s.co || ""}</text>
      <text x="${x0}" y="${H - pb + 18}" text-anchor="middle" class="ax">${s.rot}${atual ? "*" : ""}</text>
      <rect x="${x0 - 17}" y="${H - pb + 28}" width="34" height="20" rx="10" fill="${sd < 0 ? DK.vmc : sd > 0 ? DK.vdc : DK.sf}"/><text x="${x0}" y="${H - pb + 42}" text-anchor="middle" class="sd ${sd < 0 ? "neg" : sd > 0 ? "pos" : ""}">${sd > 0 ? "+" : ""}${sd}</text></g>`; }).join("")}
    ${(() => { const x0 = pl + gw * pico + gw / 2; return `<g class="ann"><line x1="${x0}" x2="${x0}" y1="${y(S12[pico].ab) - 22}" y2="${pt - 18}" /><text x="${x0 + (pico > 8 ? -6 : 6)}" y="${pt - 22}" text-anchor="${pico > 8 ? "end" : "start"}">semana com mais OS: ${S12[pico].ab}</text></g>`; })()}</svg>
    <div class="dk-leg"><span><i style="background:${DK.azm}"></i>Entraram</span><span><i style="background:${DK.az}"></i>Saíram (concluídas)</span><span><i class="pill"></i>Saldo da semana: <b class="pos">grafite</b> = a fila diminuiu · <b class="neg">vermelho</b> = cresceu</span>${S12.some((s) => s.b > new Date()) ? "<span>* semana em andamento</span>" : ""}</div>`;
  add("Demanda × entrega · últimas 12 semanas", cap == null ? "Sem movimento nas últimas 12 semanas" : `Para cada 10 OS que entraram, a equipe concluiu ${dkN(cap / 10, 1)} — ${cap >= 100 ? "a fila está diminuindo" : "a fila está crescendo"}`, sv3,
    { ler: "Cada semana tem duas barras: <b>cinza claro</b> é o que entrou, <b>grafite</b> é o que foi concluído. A bolinha embaixo é a diferença entre as duas.", sig: [`Entraram <b>${tE}</b> e saíram <b>${tS}</b> OS (${dkN(tE / 12, 1)} × ${dkN(tS / 12, 1)} por semana).`, `Hoje há <b>${R.bk.length}</b> OS em aberto — no ritmo atual, levaria <b>${tS ? dkN(R.bk.length / (tS / 12), 1) : "—"} semanas</b> para zerar sem novas OS.`] });
  // ---------- 3b · OS abertas em cada mês: quantas já foram resolvidas
  const RM = rsMeses(R.D), tAb = RM.reduce((s, m) => s + m.ab, 0), tPend = RM.reduce((s, m) => s + m.aberto, 0), velhoP = RM.slice(0, -2).reduce((s, m) => s + m.aberto, 0);
  const mxM = Math.max(3, ...RM.map((m) => m.ab + m.canc)) * 1.15, W2 = 820, H2 = 360, p2 = 30, b2 = 46, gw2 = (W2 - p2 - 10) / RM.length, bw2 = Math.min(40, gw2 * 0.6), y2 = (v) => (H2 - 30 - b2) * (v / mxM);
  const rsv = `<svg viewBox="0 0 ${W2} ${H2}" class="dk-svg">${[0, 0.5, 1].map((q) => `<line x1="${p2}" x2="${W2 - 10}" y1="${H2 - b2 - y2((mxM / 1.15) * q)}" y2="${H2 - b2 - y2((mxM / 1.15) * q)}" class="g"/><text x="${p2 - 6}" y="${H2 - b2 - y2((mxM / 1.15) * q) + 4}" text-anchor="end" class="ax">${Math.round((mxM / 1.15) * q)}</text>`).join("")}
    ${RM.map((m, i) => { const x0 = p2 + gw2 * i + gw2 / 2 - bw2 / 2; let yy = H2 - b2; const seg = [[m.res, "#1E293B", "#fff"], [m.aberto, "#C8102E", "#fff"], [m.canc, "#CBD5E1", "#334155"]].map(([v, c, tc]) => { if (!v) return ""; const h = y2(v); yy -= h; return `<rect x="${x0}" y="${yy}" width="${bw2}" height="${h}" fill="${c}"/>${h >= 15 ? `<text x="${x0 + bw2 / 2}" y="${yy + h / 2 + 4}" text-anchor="middle" class="sd" style="fill:${tc}">${v}</text>` : ""}`; }).join("");
      return `<g><title>${m.rot}: ${m.ab} abertas · ${m.res} resolvidas · ${m.aberto} ainda em aberto · ${m.canc} canceladas${m.nr ? ` · ${m.nr} tiveram retrabalho` : ""}</title>${seg}<text x="${x0 + bw2 / 2}" y="${yy - 6}" text-anchor="middle" class="vl">${m.ab + m.canc}</text>
        <text x="${x0 + bw2 / 2}" y="${H2 - b2 + 18}" text-anchor="middle" class="ax">${m.lbl}</text>${m.nr ? `<text x="${x0 + bw2 / 2}" y="${H2 - b2 + 34}" text-anchor="middle" class="sd neg">↺${m.nr}</text>` : ""}</g>`; }).join("")}</svg>
    <div class="dk-leg"><span><i style="background:#1E293B"></i>Já resolvidas</span><span><i style="background:#C8102E"></i>Ainda em aberto hoje</span><span><i style="background:#CBD5E1"></i>Canceladas</span><span><b class="neg">↺</b> tiveram retrabalho (técnico disse “não resolvido” ao menos 1 vez)</span></div>`;
  add("Abertas × resolvidas · por mês de abertura", tPend ? `Das ${tAb} OS abertas nos últimos 12 meses, ${tPend} ainda não foram resolvidas${velhoP ? ` — ${velhoP} delas são de mais de 2 meses atrás` : ""}` : `Todas as ${tAb} OS abertas nos últimos 12 meses já foram resolvidas ou canceladas`, rsv,
    { ler: "Cada barra é um mês, pela data em que a OS foi <b>aberta</b>. O número em cima é o total aberto naquele mês; as cores mostram como essas OS estão <b>hoje</b>.", sig: [`Quanto mais <b style="color:#C8102E">vermelho</b> em meses antigos, mais OS esquecidas na fila.`, `${RM.reduce((s, m) => s + m.nr, 0)} OS dos últimos 12 meses precisaram voltar para o manutentor (retrabalho).`] });
  // ---------- 4 · prazo
  const PZ = Object.keys(RN_META).map((p) => { const l = R.c90.filter((o) => o.prioridade === p), ok = l.filter((o) => rnLead(o) <= RN_META[p]).length; return { p, n: l.length, ok, fora: l.length - ok, med: rnMed(l.map(rnLead)) }; });
  const tN = PZ.reduce((s, x) => s + x.n, 0), tOk = PZ.reduce((s, x) => s + x.ok, 0), pior = PZ.filter((x) => x.n >= 3).sort((a, b) => a.ok / a.n - b.ok / b.n)[0];
  const pz = `<div class="dk-pz"><div class="dk-pz-big"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="${DK.vmc}" stroke-width="14"/><circle cx="60" cy="60" r="50" fill="none" stroke="${DK.vd}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(tN ? tOk / tN : 0) * 314} 314" transform="rotate(-90 60 60)"/></svg>
      <div><b>${tN ? Math.round((tOk / tN) * 100) : "—"}%</b><span>no prazo</span><small>${tOk} de ${tN} OS</small></div></div>
    <div class="dk-pz-l">${PZ.map((x) => `<div class="dk-pzr"><div class="dk-pzr-h"><span class="ow-pl" style="--c:${PCOR[x.p]}">${PRIO[x.p].rot}</span><span class="dk-meta">meta: até ${fmtMin(RN_META[x.p])}</span><span class="grow"></span><b class="${x.n && x.ok / x.n >= 0.8 ? "pos" : x.n && x.ok / x.n >= 0.6 ? "at" : "neg"}">${x.n ? Math.round((x.ok / x.n) * 100) + "%" : "—"}</b></div>
      <div class="dk-pzb">${x.n ? `${x.ok ? `<i class="ok" style="flex:${x.ok}">${x.ok} no prazo</i>` : ""}${x.fora ? `<i class="fo" style="flex:${x.fora}">${x.fora} fora</i>` : ""}` : `<i class="nd">sem OS concluídas</i>`}</div>
      <small>tempo típico (mediana): <b>${fmtMin(x.med)}</b></small></div>`).join("")}</div></div>`;
  add("Prazo · OS concluídas nos últimos 90 dias", tN ? `${Math.round((tOk / tN) * 100)}% das OS terminaram dentro da meta${pior && pior.ok / pior.n < 0.8 ? ` — ${PRIO[pior.p].rot} é o ponto fraco` : ""}` : "Sem OS concluídas nos últimos 90 dias", pz,
    { ler: "Cada barra é uma classificação: a parte <b>grafite</b> são as OS que terminaram dentro da meta, a <b style='color:#EF4444'>vermelha</b> as que passaram. Conta da abertura até a confirmação do técnico.", sig: [pior ? `${PRIO[pior.p].rot}: ${pior.fora} de ${pior.n} OS passaram da meta de ${fmtMin(RN_META[pior.p])}; o tempo típico foi ${fmtMin(pior.med)}.` : "Nenhuma classificação com volume suficiente para comparar.", "<em>As metas são sugestões para discussão, ainda não são oficiais.</em>"] });
  // ---------- 5 · jornada da OS
  const E = R.etapas, totE = E.reduce((s, e) => s + e.v, 0) || 1, grp = (q) => E.filter((e) => (q === "Manutentor" ? ["Manutentor", "Pedreiro"].includes(e.q) : e.q === q)).reduce((s, e) => s + e.v, 0);
  const corQ = { Gestor: DK.gestor, Manutentor: DK.manut, Pedreiro: DK.manut, Técnico: DK.tec }, topE = [...E].sort((a, b) => b.v - a.v)[0];
  const jor = `<div class="dk-jor"><div class="dk-jor-m"><span>Aberta</span><span>Confirmada</span></div>
      <div class="dk-jor-b">${E.map((e) => { const w = (e.v / totE) * 100; return `<div class="dk-js ${e === topE ? "top" : ""}" style="flex:${e.v};--c:${corQ[e.q]};--o:${e.k === "fila" || e.k === "par" ? 0.45 : e.k === "des" || e.k === "mat" ? 0.7 : 1}" title="${e.r}: ${fmtMin(e.v)}">${w >= 9 ? `<b>${fmtMin(e.v)}</b><small>${e.r}</small>` : ""}</div>`; }).join("")}</div>
      <div class="dk-jor-pq">${E.filter((e) => (e.v / totE) * 100 < 9).map((e) => `<span><i style="background:${corQ[e.q]};opacity:${e.k === "par" ? 0.45 : 0.7}"></i>${e.r}: <b>${fmtMin(e.v)}</b></span>`).join("")}</div>
      <div class="dk-jor-q">${[["Gestor", "encaminhar e classificar"], ["Manutentor", "fila, deslocamento, material, execução e pausas"], ["Técnico", "conferir e confirmar o serviço"]].map(([q, s]) => { const v = grp(q); return `<div style="--c:${corQ[q]}"><small>Com o ${q.toLowerCase()}</small><b>${fmtMin(v)}</b><div class="dk-bar"><i style="width:${(v / totE) * 100}%"></i></div><span>${Math.round((v / totE) * 100)}% do tempo · ${s}</span></div>`; }).join("")}</div></div>`;
  add("A jornada de uma OS · média dos últimos 90 dias", topE ? `Uma OS leva em média ${fmtMin(totE)} — a maior parte (${Math.round((topE.v / totE) * 100)}%) é ${topE.r.toLowerCase()}, com o ${topE.q.toLowerCase()}` : "Sem dados suficientes", jor,
    { ler: "A faixa vai da abertura (esquerda) até a confirmação (direita). O tamanho de cada pedaço é proporcional ao tempo. Cor indica quem é o responsável naquele momento.", sig: topE ? [`Reduzir <b>${topE.r.toLowerCase()}</b> pela metade encurtaria a OS em <b>${fmtMin(topE.v / 2)}</b>.`, `Base: ${R.tr.length} OS concluídas. Tempos em horas úteis do expediente (Emergência e Alta: corrido).`] : [] });
  // ---------- 5b · confirmação por técnico
  const TC = R.tecs, tcN = TC.reduce((s, x) => s + x.n, 0), tcAg = TC.reduce((s, x) => s + x.ag.length, 0), mxT = Math.max(1, ...TC.map((x) => x.media || 0)), tcMed = rnMed(TC.flatMap((x) => x.t));
  const tcLent = TC.filter((x) => x.n >= 3)[0];
  const tcv = TC.length ? `<div class="dk-tc"><div class="dk-tc-k"><div><b>${fmtMin(tcMed)}</b><span>tempo típico para confirmar</span></div><div><b>${tcN ? Math.round((TC.reduce((s, x) => s + x.ate24, 0) / tcN) * 100) : 0}%</b><span>confirmadas em até 24 h</span></div><div class="${tcAg ? "neg" : ""}"><b>${tcAg}</b><span>aguardando confirmação agora</span></div></div>
    <table class="dk-tb"><thead><tr><th>Técnico</th><th class="n">Abertas</th><th class="n">Conferidas</th><th class="n">Não resolv.</th><th>Tempo médio p/ confirmar</th><th class="n">Até 24 h</th><th class="n">Aguardando</th></tr></thead><tbody>
    ${TC.map((x) => `<tr><td><b>${esc(x.nome)}</b></td><td class="n">${x.abertas}</td><td class="n">${x.n}</td><td class="n">${x.nr || "—"}</td><td><div class="dk-tcb"><span class="dk-bar"><i style="width:${((x.media || 0) / mxT) * 100}%;${x === tcLent ? `background:${DK.vm}` : ""}"></i></span><b>${fmtMin(x.media)}</b></div></td><td class="n">${x.p24 == null ? "—" : Math.round(x.p24) + "%"}</td><td class="n">${x.ag.length ? `<b class="${x.maxAg > 1440 ? "neg" : ""}">${x.ag.length}</b>` : "—"}</td></tr>`).join("")}</tbody></table></div>` : `<p class="dk-vz">Nenhuma confirmação no período.</p>`;
  add(`Confirmação dos técnicos · ${per}`, TC.length ? (tcLent ? `Conferir o serviço leva em média ${fmtMin(TC.reduce((s, x) => s + (x.media || 0) * x.n, 0) / Math.max(1, tcN))}; ${esc(tcLent.nome.split(" ")[0])} é quem mais demora` : `${tcN} serviço(s) conferidos pelos técnicos no período`) : "Sem confirmações no período", tcv,
    { ler: "Conta do momento em que o manutentor <b>finalizou</b> até o técnico que abriu a OS <b>conferir</b> (resolvido ou não resolvido). Horas úteis do expediente do técnico (Emergência e Alta: corrido). “Até 24 h” usa tempo corrido.", sig: [`Enquanto o técnico não confere, a OS continua em aberto e conta contra o prazo.`, tcAg ? `<b>${tcAg}</b> serviço(s) já feitos esperando conferência agora.` : "Nenhum serviço esperando conferência agora."] });
  // ---------- 6 · onde quebra
  const G = R.gOrd.slice(0, 8).map((g) => ({ g, n: R.totG(g) })), mxG = Math.max(1, ...G.map((x) => x.n));
  const hot = Object.entries(R.cel).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const qb = `<div class="dk-qb"><div><h4>OS por granja</h4>${G.map((x, i) => `<div class="dk-rk"><span class="dk-rkn">${i + 1}</span><span class="l">${esc(nomeN(x.g))}</span><span class="t"><i style="width:${(x.n / mxG) * 100}%;opacity:${1 - i * 0.08}"></i></span><b>${x.n}</b></div>`).join("")}</div>
    <div><h4>Pontos que mais se repetem</h4>${hot.length ? hot.map(([k, v]) => { const [g, e] = k.split("|"); return `<div class="dk-hot"><b>${v}<small>OS</small></b><div><strong>${esc(e)}</strong><span>${esc(nomeN(+g))}</span></div><em>avaliar preventiva</em></div>`; }).join("") : `<p class="dk-vz">Nenhuma repetição relevante.</p>`}</div></div>`;
  add("Onde a manutenção é mais chamada · últimos 90 dias", G.length ? `${esc(nomeN(G[0].g))} lidera com ${G[0].n} OS${hot[0] ? `; ${esc(hot[0][0].split("|")[1]).toLowerCase()} em ${esc(nomeN(+hot[0][0].split("|")[0]))} é o problema que mais se repete` : ""}` : "Sem OS nos últimos 90 dias", qb,
    { sig: [`As ${Math.min(3, G.length)} primeiras granjas somam <b>${R.a90.length ? Math.round((G.slice(0, 3).reduce((s, x) => s + x.n, 0) / R.a90.length) * 100) : 0}%</b> das ${R.a90.length} OS.`, "Repetição no mesmo equipamento e granja indica causa que não foi resolvida — candidata a preventiva ou troca."] });
  // ---------- 6b · por núcleo
  const NQc = nqDados(R.a90, R.bk.map((x) => x.o));
  add("Equipamentos por núcleo · últimos 90 dias", NQc.eq[0] ? `${esc(NQc.eq[0].nome)}: ${esc(NQc.eq[0].top[0][0].toLowerCase())} é o que mais gera OS (${NQc.eq[0].top[0][1]} de ${NQc.eq[0].n})` : "Sem OS nos últimos 90 dias", nqEqHTML(NQc, 8),
    { ler: "Os 8 núcleos com mais OS. As barras mostram os 3 equipamentos com mais OS em cada um; o primeiro em vermelho. “Por aviário” compara núcleos de tamanhos diferentes. A lista completa está no Excel.", sig: [`Equipamento que lidera em vários núcleos é candidato a plano de preventiva geral.`, `Ponto repetido (mesmo aviário e equipamento) aponta defeito crônico: avaliar troca.`] });
  add("OS em aberto por núcleo · situação de hoje", NQc.ab.length ? `${NQc.tot.venc} OS em aberto passaram da meta${NQc.tot.crit ? `, ${NQc.tot.crit} delas Emergência ou Alta` : ""}; ${NQc.tot.semc} ainda sem classificação` : "Nenhuma OS em aberto", nqAbHTML(NQc),
    { ler: "Vencida = aberta há mais tempo do que a meta da sua classificação (Emergência 8 h, Alta 2 dias, Média 5, Baixa 10). Sem classificação = o gestor ainda não definiu a prioridade. Faixas de idade em tempo corrido.", sig: [NQc.ab[0] ? (NQc.ab[0].venc ? `<b>${esc(NQc.ab[0].nome)}</b> tem mais OS vencidas (${NQc.ab[0].venc}).` : "Nenhuma OS vencida pela meta.") : "", `Emergência ou Alta vencida pede ação imediata do gestor.`].filter(Boolean) });
  // ---------- 7 · equipe
  const EQ = R.equipe, mxF = Math.max(1, ...EQ.map((x) => x.fin)), mxH = Math.max(1, ...EQ.map((x) => x.horas)), mxX = Math.max(1, ...EQ.map((x) => x.exec || 0));
  const md = (k) => { const v = EQ.map((x) => x[k]).filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const met = (rot, v, mxv, mdv, fmt, ruim = false) => `<div class="dk-m"><small>${rot}</small><b class="${ruim ? "neg" : ""}">${fmt(v)}</b><div class="dk-bar"><i style="width:${v == null ? 0 : Math.min(100, (v / mxv) * 100)}%;${ruim ? `background:${DK.vm}` : ""}"></i>${mdv != null ? `<s style="left:${Math.min(100, (mdv / mxv) * 100)}%"></s>` : ""}</div></div>`;
  const eqv = `<div class="dk-eq" style="--n:${Math.min(4, EQ.length || 1)}">${EQ.map((x) => `<div class="dk-pc"><header>${av(x.u.id)}<div><b>${esc(x.u.nome)}</b><small>${x.fila} na fila agora</small></div></header>
      ${met("Atendimentos finalizados", x.fin, mxF, md("fin"), (v) => dkN(v))}${met("Horas trabalhadas", x.horas, mxH, md("horas"), (v) => dkN(v, 1) + " h")}${met("Execução média por OS", x.exec, mxX, md("exec"), fmtMin)}${met("Retrabalho", x.retr, 30, 10, (v) => (v == null ? "—" : Math.round(v) + "%"), (x.retr || 0) > 10)}</div>`).join("")}</div>`;
  add("Equipe · últimos 90 dias", EQ.length ? `${EQ.length} manutentores finalizaram ${EQ.reduce((s, x) => s + x.fin, 0)} atendimentos em 90 dias` : "Sem atendimentos nos últimos 90 dias", eqv,
    { ler: "Cada cartão é uma pessoa. A barra mostra o valor dela; o <b>traço vertical</b> marca a média da equipe (no retrabalho, a meta sugerida de 10%).", sig: ["Use como leitura de padrão — volume depende do tipo de serviço que cada um recebe."] });
  // ---------- 7b · recusas, não resolvidas e canceladas
  const D0 = R.D, avP = D0.A.filter((a) => wDentro(a.avaliado_em, F.ini, R.fimP)), canc = D0.periodo.filter((o) => o.status === "CANCELADA");
  const tiposR = [["NAO_RESOLVIDO", "Técnico: não resolvido", DK.vm], ["RECUSADO", "Recusada pelo manutentor", DK.am], ["DEVOLVIDO", "Devolvida ao gestor", "#94A3B8"]].map(([k, r, c]) => ({ k, r, c, l: avP.filter((a) => a.resultado === k) }));
  const motC = {}; canc.forEach((o) => { const m = MOTIVO_CANC[o.cancel_motivo] || "Sem motivo informado"; motC[m] = (motC[m] || 0) + 1; });
  const ult = [...avP.filter((a) => ["NAO_RESOLVIDO", "RECUSADO", "DEVOLVIDO"].includes(a.resultado))].sort((a, b) => new Date(b.avaliado_em) - new Date(a.avaliado_em)).slice(0, 4);
  const nrv = `<div class="dk-nr"><div class="dk-nr-k">${tiposR.map((x) => `<div style="--c:${x.c}"><b>${x.l.length}</b><span>${x.r}</span></div>`).join("")}<div style="--c:#64748B"><b>${canc.length}</b><span>OS canceladas</span></div></div>
    <div class="dk-nr-g"><div><h4>Últimas ocorrências</h4>${ult.length ? ult.map((a) => { const t = tiposR.find((x) => x.k === a.resultado), o = D0.os.get(a.os_id) || {}; return `<div class="dk-oc" style="--c:${t.c}"><div><b>${osId(a.os_id)} · ${t.r}</b><small>${esc(nomeU(a.manutentor_id))} · ${fmtDH(a.avaliado_em)} · ${esc(o.descricao || o.equipamento || "")}</small>${a.motivo_recusa || (a.resultado === "NAO_RESOLVIDO" && D0.obsNao(a)) ? `<em>“${esc(a.motivo_recusa || D0.obsNao(a))}”</em>` : ""}</div></div>`; }).join("") : `<p class="dk-vz">Nenhuma no período. 👍</p>`}</div>
      <div><h4>Canceladas por motivo</h4>${Object.keys(motC).length ? Object.entries(motC).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="dk-rk"><span class="dk-rkn"></span><span class="l" title="${esc(m)}">${esc(m)}</span><span class="t"><i style="width:${(n / Math.max(...Object.values(motC))) * 100}%;background:#94A3B8"></i></span><b>${n}</b></div>`).join("") : `<p class="dk-vz">Nenhuma cancelada no período.</p>`}</div></div></div>`;
  const nTot = tiposR.reduce((s, x) => s + x.l.length, 0);
  add(`Recusas, não resolvidas e canceladas · ${per}`, nTot ? `${nTot} atendimento(s) voltaram sem solução no período — ${tiposR[0].l.length} o técnico disse que não resolveu` : "Nenhum atendimento voltou sem solução no período", nrv,
    { ler: "Contam os atendimentos avaliados no período. <b style='color:#EF4444'>Não resolvido</b> = o técnico conferiu e o problema continuou. <b style='color:#D97706'>Recusada</b> = o manutentor devolveu a OS antes de fazer.", sig: ["Não resolvidos geram retrabalho: a OS volta para a fila e o prazo aumenta.", "Canceladas ficam fora dos outros indicadores."] });
  // ---------- 8 · backlog
  const fx = [["até 7 dias", 0, 7, "#DBEAFE", "#1E40AF"], ["7 a 14 dias", 7, 14, DK.amc, "#92400E"], ["14 a 30 dias", 14, 30, "#FED7AA", "#9A3412"], ["mais de 30 dias", 30, 1e9, DK.vmc, "#991B1B"]].map(([r, a, b, bg, c]) => ({ r, n: R.bk.filter((x) => x.d >= a && x.d < b).length, bg, c }));
  const crit = R.bk.filter((x) => x.d >= 30 || x.o.prioridade === "EMERGENCIA" || (x.o.prioridade === "ALTA" && x.d >= 2) || x.d >= 7).slice(0, 6);
  const naoAt = R.bk.filter((x) => ["ABERTA", "DIRECIONADA", "PENDENTE DE ATENDIMENTO"].includes(x.o.status)).length;
  const bkv = `<div class="dk-bk"><div class="dk-fx">${fx.map((x) => `<div style="background:${x.bg};color:${x.c}"><b>${x.n}</b><span>${x.r}</span></div>`).join("")}</div>
    <p class="dk-bkn"><b>${naoAt}</b> dessas OS ainda <b>não foram atendidas</b> — nenhum manutentor começou o serviço (a direcionar, na fila ou devolvidas).</p>
    <h4>Precisam de decisão</h4><div class="dk-cr">${crit.length ? crit.map((x) => { const [sr, sc] = sitW(x.o); return `<div data-os="${x.o.id}"><span class="dk-cd ${x.d >= 30 ? "neg" : x.d >= 7 ? "at" : ""}">${x.d >= 1 ? Math.floor(x.d) + " d" : fmtMin(x.d * 1440)}</span><div><b>${esc(x.o.descricao || x.o.equipamento || "")}</b><small>${osId(x.o.id)} · ${esc(nomeN(x.o.nucleo_id))} · ${x.o.prioridade ? PRIO[x.o.prioridade].rot : "a classificar"} · com ${x.q[0] === "gestor" ? "gestor" : esc(nomeU(x.q[1]))}</small></div><span class="ow-st" style="--c:${sc}">${sr}</span></div>`; }).join("") : `<p class="dk-vz">Nenhuma OS crítica.</p>`}</div></div>`;
  add("O que está em aberto · situação de hoje", `${R.bk.length} OS em aberto — ${fx[1].n + fx[2].n + fx[3].n} há mais de 7 dias, ${fx[3].n} há mais de 30`, bkv, { ler: "Os blocos separam as OS em aberto pela idade. Abaixo, as mais antigas ou urgentes para decidir na reunião." });
  // ---------- 9 · próximos passos
  const pa = []; const v30 = R.bk.filter((x) => x.d >= 30);
  if (v30.length) pa.push(["Decidir o destino das OS com mais de 30 dias", `${v30.length} OS · terceirizar, replanejar ou cancelar`, "Gestor de manutenção"]);
  if (topE) pa.push([`Reduzir o tempo de ${topE.r.toLowerCase()}`, `${Math.round((topE.v / totE) * 100)}% do tempo da OS está nessa etapa`, topE.q === "Técnico" ? "Gerência das granjas" : "Gestor de manutenção"]);
  hot.slice(0, 2).forEach(([k, v]) => { const [g, e] = k.split("|"); pa.push([`Avaliar preventiva: ${e} em ${nomeN(+g)}`, `${v} OS em 90 dias no mesmo ponto`, "Gestor de manutenção"]); });
  if (cur.co < cur.ab) pa.push(["Rever capacidade ou prioridades", `entraram ${cur.ab} e saíram ${cur.co} OS no período`, "Gerência"]);
  pa.push(["Validar as metas de prazo por classificação", "hoje são sugestões; virar meta oficial", "Gerência + manutenção"]);
  add("Próximos passos", "Pauta sugerida para a reunião", `<div class="dk-pa">${pa.map(([t, s, r], i) => `<div><span class="dk-pan">${i + 1}</span><div><b>${esc(t)}</b><small>${esc(s)}</small></div><span class="dk-own">${ic("user")}${r}</span><span class="dk-pz0">prazo: ____</span></div>`).join("")}</div>`,
    { ler: "Itens gerados a partir dos dados. Ajuste, defina responsável e prazo durante a reunião." });
  // ---------- anexos (tabelas)
  const tb = (cols, linhas) => `<table class="dk-tb"><thead><tr>${cols.map((c) => `<th class="${c[1] || ""}">${c[0]}</th>`).join("")}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((v, i) => `<td class="${cols[i][1] || ""}">${v ?? "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const gT = R.gOrd.map((g) => { const ab = R.a90.filter((o) => o.nucleo_id === g), res = ab.filter((o) => o.status === "CONCLUÍDA"), agora = R.bk.filter((x) => x.o.nucleo_id === g), eqm = {}; ab.forEach((o) => { const k = o.equipamento || "Outros"; eqm[k] = (eqm[k] || 0) + 1; }); const te = Object.entries(eqm).sort((a, b) => b[1] - a[1])[0];
    return [`<b>${esc(nomeN(g))}</b>`, ab.length, res.length, `${ab.length ? Math.round((res.length / ab.length) * 100) : 0}%`, agora.length || "—", agora.filter((x) => x.d >= 7).length || "—", fmtMin(rnMed(res.map(rnLead))), te ? `${esc(te[0])} (${te[1]})` : "—"]; });
  for (let i = 0; i < gT.length; i += 14) add(`Anexo · granjas · últimos 90 dias${gT.length > 14 ? ` (${i / 14 + 1}/${Math.ceil(gT.length / 14)})` : ""}`, "Números por granja", tb([["Granja"], ["OS abertas", "n"], ["Resolvidas", "n"], ["% resolv.", "n"], ["Em aberto agora", "n"], ["Há +7 dias", "n"], ["Tempo típico", "n"], ["Equipamento com mais OS"]], gT.slice(i, i + 14)));
  const eqT = R.equipe.map((x) => { const fin = D0.A.filter((a) => a.manutentor_id === x.u.id && wDentro(a.finalizada_em, F.ini, R.fimP)), t = fin.map((a) => D0.tAt(a)), sm = (k) => t.reduce((q, y) => q + y[k], 0), rec = D0.A.filter((a) => a.manutentor_id === x.u.id && wDentro(a.direcionada_em, F.ini, R.fimP));
    const av2 = avP.filter((a) => a.manutentor_id === x.u.id);
    return [`<b>${esc(x.u.nome)}</b>`, rec.length, fin.length, `<b>${fmtHoras(sm("serv") + sm("des") + sm("mat"))}</b>`, fmtHoras(sm("serv")), fmtHoras(sm("des")), fmtHoras(sm("mat")), fmtMin(fin.length ? sm("serv") / fin.length : null), av2.filter((a) => a.resultado === "NAO_RESOLVIDO").length || "—", av2.filter((a) => a.resultado === "RECUSADO").length || "—", x.fila || "—"]; });
  add(`Anexo · equipe · ${per}`, "Horas trabalhadas e OS feitas por manutentor", `<p class="dk-bkn">Horas trabalhadas = serviço de fato + deslocamento + busca de material, dos atendimentos finalizados no período (pausas não contam).</p>` + tb([["Manutentor"], ["Recebidas", "n"], ["Finalizadas", "n"], ["Horas trab.", "n"], ["Serviço", "n"], ["Desloc.", "n"], ["Material", "n"], ["Execução média", "n"], ["Não resolv.", "n"], ["Recusas", "n"], ["Na fila", "n"]], eqT));
  const abT = R.bk.map((x) => { const [sr, sc] = sitW(x.o); return [`<b class="mono">${osId(x.o.id)}</b>`, `<b class="${x.d >= 30 ? "neg" : x.d >= 7 ? "at" : ""}">${x.d >= 1 ? Math.floor(x.d) + " dias" : fmtMin(x.d * 1440)}</b>`, `${esc(nomeN(x.o.nucleo_id))} · ${localCurto(x.o.galpoes)}`, esc(x.o.descricao || x.o.equipamento || ""), x.o.prioridade ? PRIO[x.o.prioridade].rot : "A classificar", `<span class="dk-st" style="--c:${sc}">${sr}</span>`, x.q[0] === "gestor" ? "Gestor" : x.q[1] === "PREDIAL" ? "Predial" : esc(nomeU(x.q[1]))]; });
  for (let i = 0; i < abT.length; i += 11) add(`Anexo · OS em aberto${abT.length > 11 ? ` (${i / 11 + 1}/${Math.ceil(abT.length / 11)})` : ""}`, `Todas as OS em aberto hoje, da mais antiga para a mais nova`, tb([["OS"], ["Aberta há"], ["Granja · local"], ["Serviço"], ["Classificação"], ["Situação"], ["Com quem"]], abT.slice(i, i + 11)));
  const tot = L.length;
  const sum = []; L.slice(1).forEach((x, i) => { const t = x[0].split(" · ")[0]; if (!sum.some((y) => y[0] === t)) sum.push([t, i + 2]); });
  L[0][1] = L[0][1].replace('<div class="dk-capa-k">', `<div class="dk-ag"><small>Sumário</small><ol>${sum.map(([t, pg]) => `<li><span>${t}</span><i></i><b>${pg}</b></li>`).join("")}</ol></div><div class="dk-capa-k">`);
  return L.map((x, i) => (x[0] === "capa" ? `<section class="dk-s dk-s-capa" data-i="1"><div class="dk-in">${dkTopo(rod, 1, tot)}${x[1]}${dkRod()}</div></section>` : dkSlide(i + 1, tot, x[0], x[1], x[2], { ...x[3], rod }))).join("");
}
function dkAjustar() {
  const apr = document.body.classList.contains("dk-apr");
  $$(".dk-fit").forEach((f) => { const s = f.firstElementChild; if (!s) return;
    const k = apr ? Math.min(window.innerWidth / 1280, window.innerHeight / 720) : f.clientWidth / 1280; s.style.transform = `scale(${k})`; f.style.height = apr ? "100vh" : 720 * k + "px"; });
}
function dkApresentar(on) {
  document.body.classList.toggle("dk-apr", on);
  const fits = $$(".dk-fit"); let i = 0;
  const mostra = (k) => { i = Math.max(0, Math.min(fits.length - 1, k)); fits.forEach((f, j) => f.classList.toggle("on", j === i)); };
  if (on) { document.documentElement.requestFullscreen?.().catch(() => {}); mostra(0); dkAjustar();
    S.dkKey = (e) => { if (e.key === "Escape") return dkApresentar(false); if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); mostra(i + 1); } if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); mostra(i - 1); } };
    S.dkClk = (e) => { if (!document.body.classList.contains("dk-apr")) return; mostra(e.clientX > window.innerWidth / 3 ? i + 1 : i - 1); };
    document.addEventListener("keydown", S.dkKey); $("#dk").addEventListener("click", S.dkClk); toast("Apresentação · ← → ou clique para passar · Esc para sair"); }
  else { if (document.fullscreenElement) document.exitFullscreen?.(); document.removeEventListener("keydown", S.dkKey); $("#dk")?.removeEventListener("click", S.dkClk); fits.forEach((f) => f.classList.remove("on")); setTimeout(dkAjustar, 60); }
}

/* ---------- relatório consolidado (computador): páginas 16:9 didáticas, imprime 1 por página */
async function viewConsWeb(chave) {
  const tok = S.tok;
  $("#view").innerHTML = `<div class="wpage wrel wcons">
    <div class="whead"><div><small>Relatórios</small><h2>Relatório consolidado</h2><p id="wPer"></p></div>${wBarraFiltros()}</div>
    <div class="wmodo-bar">${chave}<div class="grow"></div><button class="btn" id="bXls">${ic("sheet")}Excel</button><button class="btn" id="bPdf">${ic("download")}Imprimir / PDF</button><button class="btn btn-primary" id="rpApr">${ic("chart")}Apresentar</button></div>
    <div class="dk" id="dk"><div class="skel" style="height:520px;border-radius:16px"></div></div></div>`;
  $("#wModo").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) { S.wRelModo = b.dataset.m; viewRelWeb(); } };
  wLigarFiltros(viewRelWeb);
  $("#bPdf").onclick = () => window.print();
  $("#rpApr").onclick = () => dkApresentar(true);
  let D; try { D = await wCarregar(); } catch (e) { if (tok === S.tok) $("#dk").innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; return; }
  if (tok !== S.tok) return;
  $("#wPer").textContent = `${D.F.rot} · ${D.f.nuc ? nomeN(+D.f.nuc) : "todas as granjas"} · ${D.f.tipo ? (D.f.tipo === "CORRETIVA" ? "só corretivas" : "só preventivas") : "corretivas e preventivas"}`;
  const R = rnDados(D); R.D = D; R.f = D.f;
  $("#dk").innerHTML = dkSlides(R).replace(/<section class="dk-s/g, '<div class="dk-fit"><section class="dk-s').replace(/<\/section>/g, "</section></div>");
  $("#dk").onclick = (e) => { const r = e.target.closest("[data-os]"); if (r && !document.body.classList.contains("dk-apr")) abrirOS(+r.dataset.os); };
  $("#bXls").onclick = (e) => busy(e.currentTarget, () => rsExcelCons(R, D));
  dkAjustar(); if (!S.dkRes) { S.dkRes = true; window.addEventListener("resize", () => $(".dk-fit") && dkAjustar()); }
}
/* ===================== Excel padronizado (logo, tabelas, formatos, explicação por guia) =====================
   Usa ExcelJS (exceljs.min.js na pasta do app). Cada guia: cabeçalho com logo e filtros, tabela com
   cabeçalho grafite, linhas zebradas, números formatados, % com barras, total e um quadro "Sobre esta guia". */
const XL = { ink: "FF111827", graf: "FF334155", cinza: "FF64748B", claro: "FFF1F5F9", zebra: "FFF8FAFC", borda: "FFCBD5E1", borda2: "FFE2E8F0", marca: "FFC8102E", verde: "FF10B981", ambar: "FFF59E0B", verm: "FFEF4444" };
const XL_FMT = { int: "#,##0", dec: "#,##0.0", h: '#,##0.0" h"', dur: "[h]:mm", pct: "0%", var: '"▲ "0%;"▼ "0%;"="', dias: '0.0" dias"', sal: '[Color10]+0;[Red]-0;0', txt: "@" };
async function xlNovo(titulo) {
  await carregarScript("exceljs.min.js", () => window.ExcelJS);
  const wb = new window.ExcelJS.Workbook(); wb.creator = "OS Granjas · " + C.NOME_EMPRESA; wb.created = new Date(); wb.title = titulo;
  let logo = null;
  try { const b = await (await fetch(C.LOGO)).blob(); const b64 = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.readAsDataURL(b); });
    const dim = await new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = () => ok([200, 80]); i.src = C.LOGO; });
    logo = { id: wb.addImage({ base64: b64, extension: "png" }), w: 80, h: Math.round((80 * dim[1]) / dim[0]) }; } catch (e) { logo = null; }
  const X = { wb, logo, titulo, abas: [] }; X.leia = wb.addWorksheet("Leia-me", { views: [{ showGridLines: false }], properties: { tabColor: { argb: XL.marca } }, pageSetup: { orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } });
  return X;
}
const xlLetra = (n) => { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const xlBorda = (c = XL.borda2) => ({ top: { style: "thin", color: { argb: c } }, left: { style: "thin", color: { argb: c } }, bottom: { style: "thin", color: { argb: c } }, right: { style: "thin", color: { argb: c } } });
// cabeçalho comum (linhas 1–4): logo, título, filtros, filete vermelho, nome da guia
function xlCabecalho(X, ws, nCols, guia, resumo) {
  const fim = xlLetra(Math.max(nCols, 4));
  ws.getRow(1).height = 26; ws.getRow(2).height = 18; ws.getRow(3).height = 6; ws.getRow(4).height = 24; ws.getRow(5).height = 30;
  ws.mergeCells(`A1:${fim}1`); ws.mergeCells(`A2:${fim}2`); ws.mergeCells(`A4:${fim}4`); ws.mergeCells(`A5:${fim}5`);
  const t = ws.getCell("A1"); t.value = X.titulo; t.font = { name: "Calibri", size: 15, bold: true, color: { argb: XL.ink } }; t.alignment = { horizontal: "right", vertical: "middle" };
  const s = ws.getCell("A2"); s.value = X.sub; s.font = { name: "Calibri", size: 9.5, color: { argb: XL.cinza } }; s.alignment = { horizontal: "right", vertical: "middle" };
  for (let c = 1; c <= Math.max(nCols, 4); c++) ws.getCell(3, c).border = { bottom: { style: "medium", color: { argb: c <= 2 ? XL.marca : XL.ink } } };
  const g = ws.getCell("A4"); g.value = guia.toUpperCase(); g.font = { name: "Calibri", size: 12, bold: true, color: { argb: XL.graf } }; g.alignment = { vertical: "bottom" };
  const r = ws.getCell("A5"); r.value = resumo; r.font = { name: "Calibri", size: 10, italic: true, color: { argb: XL.cinza } }; r.alignment = { vertical: "top", wrapText: true };
  if (X.logo) ws.addImage(X.logo.id, { tl: { col: 0.08, row: 0.15 }, ext: { width: X.logo.w, height: X.logo.h }, editAs: "absolute" });
}
// quadro de explicação abaixo da tabela
function xlSobre(ws, linha, nCols, itens) {
  const fim = xlLetra(Math.max(nCols, 4)); let r = linha + 1;
  ws.mergeCells(`A${r}:${fim}${r}`); const h = ws.getCell(`A${r}`); h.value = "SOBRE ESTA GUIA"; h.font = { size: 9.5, bold: true, color: { argb: XL.graf } };
  h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.claro } }; h.border = { top: { style: "thin", color: { argb: XL.borda } }, left: { style: "thick", color: { argb: XL.marca } }, right: { style: "thin", color: { argb: XL.borda } } };
  const larg = ws.columns.slice(0, Math.max(nCols, 4)).reduce((q, c) => q + (c.width || 10), 0);
  itens.forEach((tx, i) => { r++; ws.mergeCells(`A${r}:${fim}${r}`); const c = ws.getCell(`A${r}`); c.value = tx; c.font = { size: 9.5, color: { argb: XL.ink } }; c.alignment = { wrapText: true, vertical: "top", indent: 1 };
    c.border = { left: { style: "thick", color: { argb: XL.marca } }, right: { style: "thin", color: { argb: XL.borda } }, bottom: i === itens.length - 1 ? { style: "thin", color: { argb: XL.borda } } : undefined };
    ws.getRow(r).height = Math.max(15, Math.ceil(tx.length / (larg * 1.05)) * 13.5); });
  return r;
}
/* tabela: cols = [{ h: "Título", w: 12, t: "txt|int|dec|h|dur|pct", tot: "sum|avg|<texto>", ruim: true (pct: quanto maior, pior) }]
   linhas = arrays de valores (dur em minutos, pct de 0 a 100, h em horas) */
function xlAba(X, nome, guia, resumo, cols, linhas, sobre = [], { total = false, chaveValor = false } = {}) {
  const ws = X.wb.addWorksheet(nome.slice(0, 31), { views: [{ state: "frozen", ySplit: 6, showGridLines: false }], properties: { tabColor: { argb: XL.graf } },
    pageSetup: { orientation: cols.length > 6 ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.6, header: 0.25, footer: 0.3 }, printTitlesRow: "6:6" },
    headerFooter: { oddFooter: `&L&8${C.NOME_EMPRESA} · Sistema OS Granjas · ${X.titulo}&R&8Página &P de &N` } });
  X.abas.push([nome, guia, resumo]);
  ws.columns = cols.map((c) => ({ width: c.w || 12 }));
  xlCabecalho(X, ws, cols.length, guia, resumo);
  const hr = ws.getRow(6); hr.height = 30;
  cols.forEach((c, i) => { const cell = hr.getCell(i + 1); cell.value = c.h; cell.font = { bold: true, size: 10, color: { argb: "FFFFFFFF" } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.graf } };
    cell.alignment = { horizontal: c.t && c.t !== "txt" ? "center" : "left", vertical: "middle", wrapText: true, indent: c.t && c.t !== "txt" ? 0 : 1 }; cell.border = xlBorda(XL.graf); });
  const ini = 7, barras = [];
  linhas.forEach((l, k) => { const row = ws.getRow(ini + k);
    row.height = Math.max(18, ...l.map((v0, i) => { const v = v0 && typeof v0 === "object" ? v0.v : v0, w = cols[i].w || 12; return typeof v === "string" && w >= 24 ? Math.ceil(v.length / (w * 1.05)) * 14 + 4 : 18; }));
    l.forEach((v0, i) => { const c = cols[i], cell = row.getCell(i + 1), grupo = v0 && typeof v0 === "object" && v0.grupo;
      let v = v0 && typeof v0 === "object" && !(v0 instanceof Date) ? v0.v : v0, t = (v0 && typeof v0 === "object" && v0.t) || c.t || "txt";
      if (v === "" || v === undefined) v = null;
      if (v != null && (t === "dur" || t === "dias")) v = v / 1440; if (v != null && (t === "pct" || t === "var")) v = v / 100;
      cell.value = v; if (XL_FMT[t] && t !== "txt") cell.numFmt = XL_FMT[t];
      cell.font = { size: 10, color: { argb: XL.ink }, bold: !!(v0 && typeof v0 === "object" && v0.b) || grupo };
      cell.alignment = { vertical: "middle", horizontal: t === "txt" ? "left" : "right", wrapText: t === "txt" && (c.w || 12) >= 24, indent: t === "txt" ? 1 : 0 };
      cell.border = xlBorda(); if (k % 2) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.zebra } };
      if (t === "pct" && c.t !== "pct" && v != null) barras.push([`${xlLetra(i + 1)}${ini + k}`, v0.ruim]);
      if (grupo) { cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.claro } }; cell.font = { size: 9.5, bold: true, color: { argb: XL.marca } }; } }); });
  let fimL = ini + linhas.length - 1;
  if (!linhas.length) { ws.mergeCells(`A${ini}:${xlLetra(cols.length)}${ini}`); const c = ws.getCell(`A${ini}`); c.value = "Sem dados no período."; c.font = { italic: true, color: { argb: XL.cinza } }; fimL = ini; }
  // barras nos percentuais
  cols.forEach((c, i) => { if (c.t !== "pct" || !linhas.length) return; const ref = `${xlLetra(i + 1)}${ini}:${xlLetra(i + 1)}${ini + linhas.length - 1}`;
    ws.addConditionalFormatting({ ref, rules: [{ type: "dataBar", priority: 1, gradient: false, minLength: 0, maxLength: 100, showValue: true, cfvo: [{ type: "num", value: 0 }, { type: "num", value: 1 }], color: { argb: c.ruim ? "FFF87171" : "FF34D399" } }] }); });
  barras.forEach(([ref, ruim]) => ws.addConditionalFormatting({ ref, rules: [{ type: "dataBar", priority: 1, gradient: false, minLength: 0, maxLength: 100, showValue: true, cfvo: [{ type: "num", value: 0 }, { type: "num", value: 1 }], color: { argb: ruim ? "FFF87171" : "FF34D399" } }] }));
  // total
  if (total && linhas.length) { fimL++; const row = ws.getRow(fimL); row.height = 20;
    cols.forEach((c, i) => { const cell = row.getCell(i + 1), L = xlLetra(i + 1), rg = `${L}${ini}:${L}${ini + linhas.length - 1}`;
      cell.value = i === 0 ? "Total" : c.tot === "sum" ? { formula: `SUBTOTAL(109,${rg})` } : c.tot === "avg" ? { formula: `IFERROR(SUBTOTAL(101,${rg}),"")` } : typeof c.tot === "string" ? c.tot : null;
      if (c.t && XL_FMT[c.t] && c.t !== "txt") cell.numFmt = XL_FMT[c.t];
      cell.font = { bold: true, size: 10, color: { argb: XL.ink } }; cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.claro } };
      cell.border = { ...xlBorda(XL.borda), top: { style: "medium", color: { argb: XL.graf } } }; cell.alignment = { horizontal: i === 0 || !c.t || c.t === "txt" ? "left" : "right", indent: i === 0 ? 1 : 0 }; }); }
  if (linhas.length && !chaveValor) ws.autoFilter = { from: { row: 6, column: 1 }, to: { row: 6, column: cols.length } };
  if (sobre.length) xlSobre(ws, fimL + 1, cols.length, sobre);
  return ws;
}
// guia inicial "Leia-me": índice clicável com o que cada guia mostra
function xlIndice(X, extra = []) {
  const ws = X.leia;
  ws.columns = [{ width: 6 }, { width: 28 }, { width: 80 }];
  xlCabecalho(X, ws, 3, "Leia-me · como usar esta planilha", "Cada guia traz uma visão do relatório. Clique no nome para abrir; no fim de cada guia há o quadro “Sobre esta guia” explicando os números.");
  const hr = ws.getRow(6); hr.height = 24; ["#", "Guia", "O que mostra"].forEach((h, i) => { const c = hr.getCell(i + 1); c.value = h; c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.graf } }; c.border = xlBorda(XL.graf); c.alignment = { vertical: "middle", indent: i ? 1 : 0, horizontal: i ? "left" : "center" }; });
  X.abas.forEach(([n, g, r], k) => { const row = ws.getRow(7 + k); row.height = Math.max(20, Math.ceil(r.length / 82) * 14);
    row.getCell(1).value = k + 1; row.getCell(1).alignment = { horizontal: "center", vertical: "middle" }; row.getCell(1).font = { bold: true, color: { argb: XL.marca } };
    row.getCell(2).value = { text: n, hyperlink: `#'${n.slice(0, 31)}'!A1` }; row.getCell(2).font = { color: { argb: "FF1D4ED8" }, underline: true, bold: true }; row.getCell(2).alignment = { vertical: "middle", indent: 1 };
    row.getCell(3).value = r; row.getCell(3).alignment = { wrapText: true, vertical: "middle", indent: 1 }; row.getCell(3).font = { color: { argb: XL.ink } };
    [1, 2, 3].forEach((i) => { row.getCell(i).border = xlBorda(); if (k % 2) row.getCell(i).fill = { type: "pattern", pattern: "solid", fgColor: { argb: XL.zebra } }; }); });
  xlSobre(ws, 7 + X.abas.length, 3, ["Formatos: horas em “h” (ex.: 6,8 h = 6 horas e 48 min); tempos curtos em h:mm (ex.: 1:05 = 1 hora e 5 minutos); tempos longos em dias (ex.: 1,5 dias = 1 dia e 12 horas); percentuais com barra — verde quando mais é melhor, vermelha quando mais é pior.",
    "Cada tabela tem filtro no cabeçalho e o total recalcula sozinho quando você filtra. Para imprimir, cada guia já está ajustada para caber na largura da folha.", ...extra]);
  return ws;
}
async function xlSalvar(X, nome) {
  const buf = await X.wb.xlsx.writeBuffer();
  await salvarArquivo(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nome);
}

const xlSub = (D, extra = "") => `${extra}Período: ${D.F.rot} · Granja: ${D.f.nuc ? nomeN(+D.f.nuc) : "todas"} · Tipo: ${D.f.tipo ? (D.f.tipo === "CORRETIVA" ? "só corretivas" : "só preventivas") : "corretivas e preventivas"} · Emitido em ${new Date().toLocaleString("pt-BR", { timeZone: TZ, dateStyle: "short", timeStyle: "short" })} por ${S.eu.nome}`;
const xlG = (t) => ({ v: t, grupo: true });

/* ---------- Excel do relatório individual ---------- */
async function wExcelIndividual() {
  const D = S.wDados, u = S.usuarios[S.wInd]; if (!D || !u) return;
  const X = await xlNovo(`Relatório individual de atendimentos — ${u.nome}`); X.sub = xlSub(D);
  const R = wDadosInd(), pn = u.nome.split(" ")[0];
  const eqp = Object.values(S.usuarios).filter((x) => x.perfis.includes("manutentor") && !x.excluido_em).map((x) => wDadosInd(x.id)).filter((x) => x.n);
  const mE = (k) => { const v = eqp.map((x) => x[k]).filter((v) => v != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const hh = (m) => (m == null ? null : m / 60);
  xlAba(X, "Resumo", `Resumo de ${u.nome}`, `${pn} recebeu ${R.n} OS e finalizou ${R.nFin}, com ${fmtHoras(R.trab)} trabalhadas${R.taxa != null ? ` e ${Math.round(R.taxa)}% resolvido na 1ª vez` : ""}.`,
    [{ h: "Indicador", w: 36 }, { h: pn, w: 14, t: "int" }, { h: "Média da equipe", w: 16, t: "int" }, { h: "Como é calculado", w: 58 }],
    [[xlG("PRODUÇÃO"), "", "", ""],
     ["OS recebidas", R.n, { v: mE("n"), t: "dec" }, "atendimentos direcionados a ele no período"], ["Finalizadas", R.nFin, { v: mE("nFin"), t: "dec" }, "atendimentos que ele terminou no período"],
     ["Em aberto", R.aberto, null, "na fila, em andamento ou aguardando confirmação do técnico"], ["Em apoio a outro líder", { v: hh(R.apMin), t: "h" }, null, "horas ajudando em OS de outro manutentor"],
     [xlG("QUALIDADE"), "", "", ""],
     ["Resolvido na 1ª vez", { v: R.taxa, t: "pct" }, { v: mE("taxa"), t: "pct" }, "confirmados ÷ (confirmados + não resolvidos)"], ["Confirmadas pelo técnico", R.conf, null, "o técnico conferiu e confirmou o serviço"],
     ["Não resolvidas", R.nao, { v: mE("nao"), t: "dec" }, "o técnico disse que o problema continuou (retrabalho)"], ["Recusadas", R.recus, { v: mE("recus"), t: "dec" }, "ele devolveu a OS antes de fazer"],
     [xlG("TEMPO"), "", "", ""],
     ["Horas trabalhadas", { v: hh(R.trab), t: "h" }, { v: hh(mE("trab")), t: "h" }, "serviço + deslocamento + busca de material (sem pausas)"], ["Horas de serviço", { v: hh(R.serv), t: "h" }, { v: hh(mE("serv")), t: "h" }, "execução de fato, de Iniciar a Finalizar"],
     ["Deslocamento", { v: hh(R.des), t: "h" }, null, "tempo marcado como deslocamento"], ["Busca de material", { v: hh(R.mat), t: "h" }, null, "tempo marcado como busca de material"], ["Pausas", { v: hh(R.par), t: "h" }, null, "almoço, aguardando peça, fim de expediente…"],
     ["% do tempo em serviço", { v: R.trab ? (R.serv / R.trab) * 100 : null, t: "pct" }, null, "horas de serviço ÷ horas trabalhadas"],
     ["Tempo de resposta (mediana)", { v: R.respMed, t: "dur" }, { v: mE("respMed"), t: "dur" }, "da OS direcionada até ele iniciar · h:mm"], ["Execução média por OS", { v: R.execMed, t: "dur" }, { v: mE("execMed"), t: "dur" }, "horas de serviço ÷ finalizadas · h:mm"]],
    ["Coluna “Média da equipe”: média entre os manutentores que tiveram atendimento no período, para comparar.", "Percentuais com barra verde: quanto maior, melhor.", "Os números seguem os filtros escolhidos no sistema (ano, mês, granja e tipo)."], { chaveValor: true });
  xlAba(X, "Atendimentos", "Atendimentos do período", `${R.n} atendimento(s) direcionados a ${pn}, na ordem em que chegaram.`,
    [{ h: "OS", w: 10 }, { h: "Granja", w: 14 }, { h: "Local", w: 13 }, { h: "Serviço", w: 38 }, { h: "Classificação", w: 13 }, { h: "Direcionada", w: 15 }, { h: "Início", w: 15 }, { h: "Término", w: 15 },
     { h: "Resposta (h:mm)", w: 11, t: "dur", tot: "avg" }, { h: "Serviço (h:mm)", w: 11, t: "dur", tot: "sum" }, { h: "Desloc. (h:mm)", w: 11, t: "dur", tot: "sum" }, { h: "Material (h:mm)", w: 11, t: "dur", tot: "sum" }, { h: "Pausas (h:mm)", w: 11, t: "dur", tot: "sum" },
     { h: "Situação", w: 20 }, { h: "Serviço realizado", w: 34 }, { h: "Motivo / observação", w: 34 }],
    R.ats.map((x) => [osId(x.a.os_id), nomeN(x.o?.nucleo_id), localCurto(x.o?.galpoes), x.o?.descricao || "", PRIO[x.o?.prioridade]?.rot || "A classificar", fmtDH(x.a.direcionada_em), fmtDH(x.a.iniciada_em), fmtDH(x.a.finalizada_em),
      x.resp, x.a.finalizada_em ? x.t.serv : null, x.t.des || null, x.t.mat || null, x.t.par || null, wSit(x.a)[0], x.a.servico_realizado || "", x.a.motivo_recusa || (x.a.resultado === "NAO_RESOLVIDO" ? D.obsNao(x.a) || "" : "")]),
    ["Resposta = da OS direcionada até ele iniciar. Serviço = execução de fato, sem pausas, deslocamento e busca de material (só aparece depois que o atendimento é finalizado).", "Tempos em h:mm (ex.: 1:05 = 1 hora e 5 minutos). A linha Total soma os tempos (Resposta mostra a média) e acompanha o filtro.", "Situação “Não resolvido” = o técnico informou que o problema continuou; “Recusado” = ele devolveu a OS."], { total: true });
  const comEle = D.abertos.filter((o) => { const q = comQuem(o, D.A); return q[0] === "manut" && q[1] === S.wInd; }).sort((a, b) => new Date(a.aberta_em) - new Date(b.aberta_em));
  xlAba(X, "Em aberto com ele", `OS com ${pn} agora`, `${comEle.length} OS com ele hoje, da mais antiga para a mais nova.`,
    [{ h: "OS", w: 10 }, { h: "Aberta em", w: 15 }, { h: "Dias em aberto", w: 10, t: "int" }, { h: "Faixa de idade", w: 15 }, { h: "Granja", w: 14 }, { h: "Local", w: 13 }, { h: "Serviço", w: 38 }, { h: "Classificação", w: 13 }, { h: "Situação", w: 22 }, { h: "Já iniciou?", w: 16 }],
    comEle.map((o) => { const a = D.A.filter((x) => x.os_id === o.id && x.manutentor_id === S.wInd && !x.resultado).sort((p, q) => q.ciclo - p.ciclo)[0];
      return [osId(o.id), fmtDH(o.aberta_em), Math.floor(wDias(o)), wFaixasIdade([o]).find((x) => x.n)?.r || "", nomeN(o.nucleo_id), localCurto(o.galpoes), o.descricao || "", PRIO[o.prioridade]?.rot || "A classificar", STATUS[o.status]?.rot || o.status, a?.iniciada_em ? "Sim" : "Não (não atendida)"]; }),
    ["Situação de hoje, não depende do período escolhido.", "“Não (não atendida)” = a OS foi direcionada para ele e o serviço ainda não começou.", "Use o filtro de “Dias em aberto” para ver só as com mais de 7, 14 ou 30 dias."]);
  const m6 = []; for (let i = 5; i >= 0; i--) { const a0 = new Date(D.F.fim.getFullYear(), D.F.fim.getMonth() - 1 - i, 1), a1 = new Date(a0.getFullYear(), a0.getMonth() + 1, 1), xs = D.A.filter((a) => a.manutentor_id === S.wInd), fin = xs.filter((a) => wDentro(a.finalizada_em, a0, a1));
    const cf = xs.filter((a) => a.resultado === "CONFIRMADO" && wDentro(a.avaliado_em, a0, a1)).length, nr = xs.filter((a) => a.resultado === "NAO_RESOLVIDO" && wDentro(a.avaliado_em, a0, a1)).length;
    m6.push([`${MESES[a0.getMonth()]}/${a0.getFullYear()}`, xs.filter((a) => wDentro(a.direcionada_em, a0, a1)).length, fin.length, xs.filter((a) => a.resultado === "RECUSADO" && wDentro(a.avaliado_em || a.direcionada_em, a0, a1)).length, nr,
      cf + nr ? (cf / (cf + nr)) * 100 : null, fin.reduce((q, a) => { const t = D.tAt(a); return q + t.serv + t.des + t.mat; }, 0) / 60]); }
  xlAba(X, "Últimos 6 meses", "Evolução nos últimos 6 meses", `Em 6 meses: ${m6.reduce((q, m) => q + m[1], 0)} recebidas, ${m6.reduce((q, m) => q + m[2], 0)} feitas, ${m6.reduce((q, m) => q + m[3], 0)} recusadas e ${m6.reduce((q, m) => q + m[4], 0)} não resolvidas.`,
    [{ h: "Mês", w: 18 }, { h: "Recebidas", w: 12, t: "int", tot: "sum" }, { h: "Feitas (finalizadas)", w: 13, t: "int", tot: "sum" }, { h: "Rejeitadas (recusou)", w: 13, t: "int", tot: "sum" }, { h: "Não resolvidas", w: 13, t: "int", tot: "sum" }, { h: "Resolvido na 1ª vez", w: 16, t: "pct" }, { h: "Horas trabalhadas", w: 14, t: "h", tot: "sum" }],
    m6, ["Cada linha é um mês, até o mês do filtro.", "Resolvido na 1ª vez = confirmados ÷ (confirmados + não resolvidos) avaliados no mês; barra verde, quanto maior melhor.", "Horas trabalhadas = serviço + deslocamento + busca de material dos atendimentos finalizados no mês."], { total: true });
  const gm = {}; R.ats.forEach((x) => { const g = nomeN(x.o?.nucleo_id); (gm[g] ||= { n: 0, h: 0 }); gm[g].n++; if (x.a.finalizada_em) gm[g].h += (x.t.serv + x.t.des + x.t.mat) / 60; });
  const tg = Object.values(gm).reduce((q, x) => q + x.h, 0) || 1;
  xlAba(X, "Por granja", "Atendimentos por granja", `Onde ${pn} mais atendeu no período.`, [{ h: "Granja", w: 20 }, { h: "Atendimentos", w: 13, t: "int", tot: "sum" }, { h: "Horas trabalhadas", w: 15, t: "h", tot: "sum" }, { h: "% das horas", w: 14, t: "pct" }],
    Object.entries(gm).sort((a, b) => b[1].n - a[1].n).map(([g, x]) => [g, x.n, x.h, (x.h / tg) * 100]), ["Horas só dos atendimentos já finalizados (os em andamento entram quando forem finalizados).", "% das horas = parte das horas trabalhadas dele que foi naquela granja."], { total: true });
  xlAba(X, "Materiais", "Material do carro utilizado", "Itens do carro de manutenção usados nos atendimentos do período.", [{ h: "OS", w: 10 }, { h: "Código", w: 12 }, { h: "Produto", w: 36 }, { h: "Controle", w: 14 }, { h: "Quantidade", w: 12, t: "dec" }, { h: "Unidade", w: 10 }],
    R.ats.flatMap((x) => (x.a.materiais_carro || []).map((m) => [osId(x.a.os_id), m.codigo, m.material, m.controle || "", Number(m.quantidade), m.unidade])), ["Lançado pelo manutentor ao finalizar o atendimento."]);
  xlIndice(X);
  const nm = u.nome.split(" ")[0].toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
  await xlSalvar(X, `relatorio-individual_${nm}_${D.f.ano}${D.f.mes ? "-" + String(D.f.mes).padStart(2, "0") : ""}.xlsx`);
}

/* ---------- Excel do relatório consolidado ---------- */
async function rsExcelCons(R, D) {
  const X = await xlNovo("Relatório consolidado de manutenção"); X.sub = xlSub(D);
  const { cur, ant } = R, vr = (a, b) => (a == null || b == null || !b ? null : ((a - b) / Math.abs(b)) * 100), hh = (m) => (m == null ? null : m / 60);
  xlAba(X, "Resumo", "Resumo do período", `Entraram ${cur.ab} OS e foram concluídas ${cur.co}. Hoje há ${R.bk.length} OS em aberto.`,
    [{ h: "Indicador", w: 34 }, { h: "Atual", w: 13, t: "int" }, { h: "Mesmo intervalo anterior", w: 15, t: "int" }, { h: "Variação", w: 12, t: "var" }, { h: "Como é calculado", w: 52 }],
    [[xlG("VOLUME"), "", "", "", ""], ["OS abertas", cur.ab, ant.ab, { v: vr(cur.ab, ant.ab), t: "var" }, "OS abertas no período (sem canceladas)"], ["OS concluídas", cur.co, ant.co, { v: vr(cur.co, ant.co), t: "var" }, "confirmadas pelo técnico no período"],
     ["Em aberto no fim", cur.bl, ant.bl, { v: vr(cur.bl, ant.bl), t: "var" }, "OS não concluídas no fim do intervalo"],
     [xlG("PRAZO"), "", "", "", ""], ["No prazo", { v: cur.prazo, t: "pct" }, { v: ant.prazo, t: "pct" }, null, "concluídas dentro da meta sugerida da classificação"],
     ["Tempo até concluir (mediana)", { v: cur.lead, t: "dias" }, { v: ant.lead, t: "dias" }, { v: vr(cur.lead, ant.lead), t: "var" }, "da abertura à confirmação, tempo corrido, em dias"], ["Tempo até iniciar (mediana)", { v: cur.ini, t: "dur" }, { v: ant.ini, t: "dur" }, { v: vr(cur.ini, ant.ini), t: "var" }, "da abertura ao início do serviço · h:mm"],
     [xlG("QUALIDADE E EQUIPE"), "", "", "", ""], ["Retrabalho", { v: cur.retr, t: "pct", ruim: true }, { v: ant.retr, t: "pct", ruim: true }, null, "não resolvidos ÷ (confirmados + não resolvidos)"], ["Horas de serviço", { v: hh(cur.serv), t: "h" }, { v: hh(ant.serv), t: "h" }, { v: vr(cur.serv, ant.serv), t: "var" }, "execução de fato, sem pausas"],
     ["Aproveitamento do tempo", { v: cur.prod, t: "pct" }, { v: ant.prod, t: "pct" }, null, "serviço ÷ (serviço + deslocamento + material)"]],
    ["“Mesmo intervalo anterior”: se o mês ainda não terminou, compara com os mesmos dias do mês anterior (ex.: 1 a 11 de dezembro × 1 a 11 de novembro).", "Variação: ▲ subiu / ▼ caiu em relação ao período anterior (para OS abertas e tempos, subir é ruim; para concluídas e horas, subir é bom).", "Metas de prazo SUGERIDAS (não oficiais): Emergência 8 h, Alta 2 dias, Média 5 dias, Baixa 10 dias."], { chaveValor: true });
  const RM = rsMeses(D);
  xlAba(X, "Abertas x resolvidas", "OS abertas em cada mês · como estão hoje", `Das ${RM.reduce((q, m) => q + m.ab, 0)} OS abertas nos últimos 12 meses, ${RM.reduce((q, m) => q + m.aberto, 0)} ainda não foram resolvidas.`,
    [{ h: "Mês de abertura", w: 18 }, { h: "Abertas", w: 11, t: "int", tot: "sum" }, { h: "Já resolvidas", w: 12, t: "int", tot: "sum" }, { h: "% resolvidas", w: 15, t: "pct" }, { h: "Ainda em aberto", w: 13, t: "int", tot: "sum" }, { h: "Canceladas", w: 12, t: "int", tot: "sum" }, { h: "Com retrabalho", w: 13, t: "int", tot: "sum" }],
    RM.map((m) => [m.rot, m.ab, m.res, m.ab ? (m.res / m.ab) * 100 : null, m.aberto, m.canc, m.nr]),
    ["Cada linha agrupa as OS pela data em que foram ABERTAS e mostra como elas estão HOJE.", "“Ainda em aberto” em meses antigos = OS esquecidas na fila.", "Com retrabalho = OS em que o técnico disse “não resolvido” ao menos uma vez."], { total: true });
  xlAba(X, "Semanas", "Demanda × entrega · últimas 12 semanas", `Entraram ${R.sem.reduce((q, x) => q + x.ab, 0)} e saíram ${R.sem.reduce((q, x) => q + x.co, 0)} OS em 12 semanas.`,
    [{ h: "Semana (segunda)", w: 16 }, { h: "Entraram", w: 11, t: "int", tot: "sum" }, { h: "Saíram (concluídas)", w: 13, t: "int", tot: "sum" }, { h: "Saldo", w: 10, t: "sal", tot: "sum" }, { h: "Em aberto no fim", w: 14, t: "int" }],
    R.sem.map((x) => [x.a.toLocaleDateString("pt-BR"), x.ab, x.co, x.co - x.ab, x.bl]), ["Saldo positivo (verde) = a fila diminuiu na semana; negativo (vermelho) = cresceu.", "A última semana pode estar em andamento."], { total: true });
  xlAba(X, "Prazo", "Prazo por classificação · últimos 90 dias", "OS concluídas nos últimos 90 dias, comparadas com a meta sugerida de cada classificação.",
    [{ h: "Classificação", w: 16 }, { h: "Concluídas", w: 11, t: "int", tot: "sum" }, { h: "No prazo", w: 10, t: "int", tot: "sum" }, { h: "Fora do prazo", w: 11, t: "int", tot: "sum" }, { h: "% no prazo", w: 15, t: "pct" }, { h: "Tempo típico", w: 12, t: "dias" }, { h: "9 em 10 terminam até", w: 13, t: "dias" }, { h: "Meta sugerida", w: 13, t: "dias" }],
    R.prazo.map((x) => { const l = R.c90.filter((o) => o.prioridade === x.p), ok = l.filter((o) => rnLead(o) <= RN_META[x.p]).length; return [PRIO[x.p].rot, l.length, ok, l.length - ok, x.pct, x.med, x.p90, RN_META[x.p]]; }),
    ["Tempo típico = mediana (metade das OS terminou antes disso). “9 em 10 até” = 90% das OS terminaram dentro desse tempo.", "Conta da abertura até a confirmação do técnico (tempo corrido). As metas são sugestões para discussão."], { total: true });
  const tE = R.etapas.reduce((q, e) => q + e.v, 0) || 1;
  xlAba(X, "Jornada da OS", "Onde o tempo da OS fica · últimos 90 dias", `Uma OS leva em média ${fmtMin(tE)} da abertura à confirmação.`,
    [{ h: "Etapa", w: 22 }, { h: "Com quem", w: 14 }, { h: "Média por OS (h:mm)", w: 15, t: "dur", tot: "sum" }, { h: "% do tempo total", w: 16, t: "pct", ruim: true }],
    R.etapas.map((e) => [e.r, e.q, e.v, (e.v / tE) * 100]), [`Base: ${R.tr.length} OS concluídas nos últimos 90 dias. Horas úteis do expediente de cada responsável (Emergência e Alta: tempo corrido).`, "A etapa com a maior barra é o principal gargalo."], { total: true });
  const gT = R.gOrd.map((g) => { const ab = R.a90.filter((o) => o.nucleo_id === g), res = ab.filter((o) => o.status === "CONCLUÍDA"), ag = R.bk.filter((x) => x.o.nucleo_id === g), em = {}; ab.forEach((o) => { const k = o.equipamento || "Outros"; em[k] = (em[k] || 0) + 1; }); const te = Object.entries(em).sort((a, b) => b[1] - a[1])[0];
    return [nomeN(g), ab.length, res.length, ab.length ? (res.length / ab.length) * 100 : null, ag.length, ag.filter((x) => x.d >= 7).length, rnMed(res.map(rnLead)), te ? `${te[0]} (${te[1]})` : ""]; });
  xlAba(X, "Granjas", "Números por granja · últimos 90 dias", gT[0] ? `${gT[0][0]} teve mais OS (${gT[0][1]}).` : "Sem OS nos últimos 90 dias.",
    [{ h: "Granja", w: 18 }, { h: "OS abertas", w: 11, t: "int", tot: "sum" }, { h: "Resolvidas", w: 11, t: "int", tot: "sum" }, { h: "% resolvidas", w: 15, t: "pct" }, { h: "Em aberto agora", w: 12, t: "int", tot: "sum" }, { h: "Há +7 dias", w: 10, t: "int", tot: "sum" }, { h: "Tempo típico até concluir", w: 13, t: "dias" }, { h: "Equipamento com mais OS", w: 30 }],
    gT, ["OS abertas e resolvidas: últimos 90 dias. Em aberto agora: situação de hoje.", "Tempo típico = mediana do tempo até concluir das OS resolvidas."], { total: true });
  const ws = xlAba(X, "Granja x equipamento", "Mapa granja × equipamento · últimos 90 dias", "Quantas OS cada granja teve em cada tipo de equipamento — quanto mais escuro, mais OS.",
    [{ h: "Granja", w: 16 }, ...R.eOrd.map((e) => ({ h: e, w: 12, t: "int", tot: "sum" })), { h: "Total", w: 9, t: "int", tot: "sum" }],
    R.gOrd.map((g) => [nomeN(g), ...R.eOrd.map((e) => R.cel[`${g}|${e}`] || null), R.totG(g)]), ["Células com 2 ou mais OS indicam reincidência: o mesmo tipo de problema voltando na mesma granja — candidato a preventiva ou troca."], { total: true });
  if (R.gOrd.length && R.eOrd.length) ws.addConditionalFormatting({ ref: `B7:${xlLetra(R.eOrd.length + 1)}${6 + R.gOrd.length}`, rules: [{ type: "colorScale", priority: 2, cfvo: [{ type: "num", value: 0 }, { type: "max" }], color: [{ argb: "FFFFFFFF" }, { argb: "FF64748B" }] }] });
  const NQx = nqDados(R.a90, R.bk.map((x) => x.o));
  xlAba(X, "Equipamentos por núcleo", "Equipamentos com mais OS em cada núcleo · últimos 90 dias", NQx.eq[0] ? `${NQx.eq[0].nome} lidera com ${NQx.eq[0].n} OS; ${NQx.eq[0].top[0][0]} é o que mais gera OS lá.` : "Sem OS no período.",
    [{ h: "Núcleo", w: 16 }, { h: "Aviários", w: 9, t: "int" }, { h: "OS (90 dias)", w: 11, t: "int", tot: "sum" }, { h: "OS por aviário", w: 11, t: "dec" }, { h: "1º equipamento", w: 24 }, { h: "OS", w: 6, t: "int" }, { h: "2º equipamento", w: 24 }, { h: "OS", w: 6, t: "int" }, { h: "3º equipamento", w: 24 }, { h: "OS", w: 6, t: "int" }, { h: "Pontos repetidos", w: 11, t: "int", tot: "sum" }],
    NQx.eq.map((x) => [x.nome, x.av, x.n, x.porAv, ...[0, 1, 2].flatMap((k) => (x.top[k] ? [x.top[k][0], x.top[k][1]] : [null, null])), x.rep]),
    ["Conta as OS não canceladas abertas nos últimos 90 dias, pelo equipamento marcado na abertura.", "OS por aviário = OS ÷ número de aviários cadastrados no núcleo — compara núcleos de tamanhos diferentes.", "Pontos repetidos = aviários com 2 ou mais OS do mesmo equipamento (possível defeito crônico)."], { total: true });
  xlAba(X, "Abertas por núcleo", "OS em aberto por núcleo · prazo e idade (hoje)", `${NQx.tot.n} OS em aberto: ${NQx.tot.venc} vencidas pela meta (${NQx.tot.crit} Emergência/Alta), ${NQx.tot.semc} sem classificação e ${NQx.tot.ok} dentro do prazo.`,
    [{ h: "Núcleo", w: 16 }, { h: "Em aberto", w: 10, t: "int", tot: "sum" }, { h: "Vencidas (meta)", w: 12, t: "int", tot: "sum" }, { h: "Emergência/Alta vencidas", w: 14, t: "int", tot: "sum" }, { h: "Sem classificação", w: 13, t: "int", tot: "sum" }, { h: "Dentro do prazo", w: 12, t: "int", tot: "sum" },
     ...NQ_FX.map(([r]) => ({ h: r === "até 7 dias" ? "Até 7 dias" : `${r[0].toUpperCase() + r.slice(1)} dias`, w: 10, t: "int", tot: "sum" })), { h: "Mais antiga (dias)", w: 12, t: "dias" }],
    NQx.ab.map((x) => [x.nome, x.n, x.venc, x.crit, x.semc, x.ok, ...x.fx, x.velha]),
    ["Vencida = aberta há mais tempo que a meta da classificação: Emergência 8 h, Alta 2 dias, Média 5 dias, Baixa 10 dias (tempo corrido).", "Sem classificação = o gestor ainda não definiu a prioridade, por isso ainda não há prazo.", "Faixas de idade contam os dias corridos desde a abertura."], { total: true });
  const avP = D.A.filter((a) => wDentro(a.avaliado_em, D.F.ini, R.fimP));
  xlAba(X, "Equipe", "Horas trabalhadas e OS feitas por manutentor", "Atendimentos do período por manutentor.",
    [{ h: "Manutentor", w: 20 }, { h: "Recebidas", w: 10, t: "int", tot: "sum" }, { h: "Finalizadas", w: 11, t: "int", tot: "sum" }, { h: "Horas trabalhadas", w: 12, t: "h", tot: "sum" }, { h: "Serviço", w: 10, t: "h", tot: "sum" }, { h: "Deslocamento", w: 12, t: "h", tot: "sum" }, { h: "Material", w: 10, t: "h", tot: "sum" },
     { h: "% em serviço", w: 14, t: "pct" }, { h: "Execução média (h:mm)", w: 13, t: "dur" }, { h: "Não resolvidas", w: 11, t: "int", tot: "sum" }, { h: "Recusas", w: 9, t: "int", tot: "sum" }, { h: "Retrabalho", w: 14, t: "pct", ruim: true }, { h: "Na fila agora", w: 10, t: "int", tot: "sum" }],
    R.equipe.map((x) => { const fin = D.A.filter((a) => a.manutentor_id === x.u.id && wDentro(a.finalizada_em, D.F.ini, R.fimP)), t = fin.map((a) => D.tAt(a)), sm = (k) => t.reduce((q, y) => q + y[k], 0) / 60, rec = D.A.filter((a) => a.manutentor_id === x.u.id && wDentro(a.direcionada_em, D.F.ini, R.fimP)), av = avP.filter((a) => a.manutentor_id === x.u.id);
      const cf = av.filter((a) => a.resultado === "CONFIRMADO").length, nr = av.filter((a) => a.resultado === "NAO_RESOLVIDO").length, tr = sm("serv") + sm("des") + sm("mat");
      return [x.u.nome, rec.length, fin.length, tr, sm("serv"), sm("des"), sm("mat"), tr ? (sm("serv") / tr) * 100 : null, fin.length ? (sm("serv") * 60) / fin.length : null, nr, av.filter((a) => a.resultado === "RECUSADO").length, cf + nr ? (nr / (cf + nr)) * 100 : null, x.fila]; }),
    ["Horas trabalhadas = serviço + deslocamento + busca de material dos atendimentos finalizados no período (pausas não contam).", "% em serviço: barra verde, quanto maior melhor. Retrabalho: barra vermelha, quanto maior pior.", "Use como leitura de padrão — o volume depende do tipo de serviço que cada um recebe."], { total: true });
  xlAba(X, "Confirmação técnicos", "Tempo para o técnico confirmar o serviço", R.tecs.length ? `${R.tecs.reduce((s, x) => s + x.n, 0)} serviços conferidos no período; ${R.tecs.reduce((s, x) => s + x.ag.length, 0)} aguardando agora.` : "Sem confirmações no período.",
    [{ h: "Técnico", w: 22 }, { h: "OS abertas", w: 10, t: "int", tot: "sum" }, { h: "Conferidas", w: 10, t: "int", tot: "sum" }, { h: "Resolvido", w: 10, t: "int", tot: "sum" }, { h: "Não resolvido", w: 11, t: "int", tot: "sum" }, { h: "Tempo médio (h:mm)", w: 13, t: "dur" }, { h: "Típico (h:mm)", w: 12, t: "dur" },
     { h: "Mais demorado (h:mm)", w: 13, t: "dur" }, { h: "% em até 24 h", w: 15, t: "pct" }, { h: "Aguardando agora", w: 11, t: "int", tot: "sum" }, { h: "Espera mais antiga (dias)", w: 13, t: "dias" }],
    R.tecs.map((x) => [x.nome, x.abertas, x.n, x.conf, x.nr, x.media, x.med, x.t.length ? Math.max(...x.t) : null, x.p24, x.ag.length, x.maxAg == null ? null : x.maxAg]),
    ["Tempo para confirmar = do manutentor finalizar até o técnico que abriu a OS conferir (resolvido ou não resolvido), em horas úteis do expediente do técnico (Emergência e Alta: tempo corrido).", "% em até 24 h usa tempo corrido: barra verde, quanto maior melhor.", "Aguardando agora = serviços já finalizados pelo manutentor que o técnico ainda não conferiu (situação de hoje)."], { total: true });
  xlAba(X, "Em aberto", "OS em aberto hoje", `${R.bk.length} OS em aberto: ${R.bk.filter((x) => x.d >= 7).length} há mais de 7 dias, ${R.bk.filter((x) => x.d >= 30).length} há mais de 30.`,
    [{ h: "OS", w: 10 }, { h: "Aberta em", w: 15 }, { h: "Dias", w: 7, t: "int" }, { h: "Faixa", w: 14 }, { h: "Granja", w: 14 }, { h: "Local", w: 13 }, { h: "Serviço", w: 36 }, { h: "Classificação", w: 13 }, { h: "Situação", w: 18 }, { h: "Com quem", w: 18 }, { h: "Já atendida?", w: 14 }],
    R.bk.map((x) => [osId(x.o.id), fmtDH(x.o.aberta_em), Math.floor(x.d), x.d >= 30 ? "mais de 30 dias" : x.d >= 14 ? "14 a 30 dias" : x.d >= 7 ? "7 a 14 dias" : "até 7 dias", nomeN(x.o.nucleo_id), localCurto(x.o.galpoes), x.o.descricao || x.o.equipamento || "", PRIO[x.o.prioridade]?.rot || "A classificar", sitW(x.o)[0],
      x.q[0] === "gestor" ? "Gestor" : x.q[1] === "PREDIAL" ? "Serviço predial" : nomeU(x.q[1]), ["ABERTA", "DIRECIONADA", "PENDENTE DE ATENDIMENTO"].includes(x.o.status) ? "Não" : "Sim"]),
    ["Situação de hoje, independe do período escolhido. Da mais antiga para a mais nova.", "“Já atendida? Não” = nenhum manutentor começou o serviço (a direcionar, na fila ou devolvida).", "Filtre a coluna Faixa para ver só as com mais de 7, 14 ou 30 dias."]);
  const oc = D.A.filter((a) => ["NAO_RESOLVIDO", "RECUSADO", "DEVOLVIDO"].includes(a.resultado) && wDentro(a.avaliado_em, D.F.ini, D.F.fim)).sort((a, b) => new Date(b.avaliado_em) - new Date(a.avaliado_em));
  xlAba(X, "Recusas e não resolvidas", "Atendimentos que voltaram sem solução", `${oc.length} no período.`, [{ h: "OS", w: 10 }, { h: "Quando", w: 15 }, { h: "Tipo", w: 22 }, { h: "Manutentor", w: 18 }, { h: "Serviço", w: 34 }, { h: "Motivo / observação", w: 44 }],
    oc.map((a) => { const o = D.os.get(a.os_id) || {}; return [osId(a.os_id), fmtDH(a.avaliado_em), { NAO_RESOLVIDO: "Técnico: não resolvido", RECUSADO: "Recusada pelo manutentor", DEVOLVIDO: "Devolvida ao gestor" }[a.resultado], nomeU(a.manutentor_id), o.descricao || o.equipamento || "", a.motivo_recusa || D.obsNao(a) || ""]; }),
    ["Não resolvido = o técnico conferiu e o problema continuou (gera retrabalho). Recusada = o manutentor devolveu antes de fazer."]);
  const cc = D.periodo.filter((o) => o.status === "CANCELADA");
  xlAba(X, "Canceladas", "OS canceladas no período", `${cc.length} OS canceladas — ficam fora dos outros indicadores.`, [{ h: "OS", w: 10 }, { h: "Quando", w: 15 }, { h: "Por", w: 18 }, { h: "Motivo", w: 36 }, { h: "Observação", w: 44 }],
    cc.map((o) => [osId(o.id), o.cancelada_em ? fmtDH(o.cancelada_em) : "", nomeU(o.cancelada_por), MOTIVO_CANC[o.cancel_motivo] || "", o.cancel_detalhe || ""]), ["Canceladas não entram nos totais de OS abertas, prazo e tempos."]);
  xlIndice(X, ["Metas de prazo usadas são SUGESTÕES para discussão (não oficiais)."]);
  const f = D.f; await xlSalvar(X, `relatorio-consolidado_${f.ano}${f.mes ? "-" + String(f.mes).padStart(2, "0") : ""}.xlsx`);
}

function ir(id) {
  S.rota = id; S.sel = null; S.tok++;
  const [t, sub] = TITULOS[id]();
  $("#app").innerHTML = `
  <div class="shell">
    <nav class="rail" aria-label="Menu">
      <div class="rail-logo"><img src="${C.LOGO}" alt="${esc(C.NOME_EMPRESA)}"><span class="rail-nome"><b>OS Granjas</b><small>Manutenção</small></span></div>
      ${(() => { const GRP = { inicio: "Principal", painel: "Gestão", usuarios: "Administração", controles: "Administração" }; let gAnt = "";
        const l = rotas().map((r) => { const g = GRP[r.id] && GRP[r.id] !== gAnt ? `<span class="rail-grp">${(gAnt = GRP[r.id])}</span>` : ""; return g + `<a href="#" data-r="${r.id}" title="${esc(r.rot)}" ${r.id === id ? 'aria-current="page"' : ""}>${ic(r.i)}${r.rot}<span class="dot" data-badge="${r.id}" hidden></span></a>`; });
        if (tem("tecnico") || tem("gestor")) { const prev = !tem("tecnico"); l.splice(Math.ceil(l.length / 2), 0, `<button class="fab${prev ? " prev" : ""}" id="btnFab" data-prev="${prev ? 1 : ""}" aria-label="${prev ? "Abrir OS preventiva" : "Abrir nova OS"}" title="${prev ? "Abrir OS preventiva" : "Abrir nova OS"}">${ic("plus")}</button>`); }
        return l.join(""); })()}
      <div class="rail-bottom"><button class="av-btn" id="btnPerfil" title="${esc(S.eu.nome)} — perfil">${av(S.eu.id)}<span class="rail-who"><b>${esc(S.eu.nome)}</b><small>${esc(PERFIS[S.eu.perfis[0]]?.nome || "")}</small></span></button></div>
    </nav>
    <div class="main">
      <header class="topbar">
        <div class="mark mob-only"><img src="${C.LOGO}" alt=""></div>
        <div><h1>${t}</h1><div class="sub">${sub}</div><div class="crumb desk-only"><b>OS Granjas</b> / ${sub}</div></div>
        <div class="grow"></div>
        <label class="tbusca desk-only">${ic("search")}<input id="tBusca" placeholder="Buscar OS por nº, serviço ou equipamento…" autocomplete="off"></label>
        ${tem("tecnico") ? `<button class="btn btn-brand btn-sm desk-only" id="btnNovaTop">${ic("plus")}Nova OS</button>` : ""}
        <button class="bell" id="btnAtualizar" aria-label="Atualizar" title="Atualizar">${ic("refresh")}</button>
        <button class="bell" id="btnAvisos" aria-label="Avisos">${ic("bell")}<span class="bell-n" id="bellN" hidden></span></button>
        <div class="who"><div class="txt"><b>${esc(S.eu.nome)}</b><small>${S.eu.perfis.map((p) => PERFIS[p].nome).join(" · ")}</small></div>
          <button class="av-btn mob-only" id="btnPerfilM">${av(S.eu.id)}</button></div>
      </header>
      <div class="banner-manut" id="bannerManut" ${S.status?.em_manutencao && tem("admin") ? "" : "hidden"}>${ic("tool")}Sistema em manutenção: só administradores estão acessando. Desligue em Controles → Sistema.</div>
      <div class="aviso-app" id="avisoApp" hidden></div>
      <div id="view"></div>
    </div>
  </div>`;
  $(".rail").onclick = (e) => { const a = e.target.closest("[data-r]"); if (a) { e.preventDefault(); ir(a.dataset.r); rolagem().scrollTop = 0; } };
  $("#btnPerfil").onclick = $("#btnPerfilM").onclick = folhaPerfil;
  $("#btnNovaTop")?.addEventListener("click", novaOS);
  $("#tBusca")?.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; S.lista.q = e.target.value.trim(); S.lista.grupo = "todas"; ir("ordens"); }); $("#btnFab")?.addEventListener("click", (e) => { e.stopPropagation(); novaOS(!!e.currentTarget.dataset.prev); });
  $("#btnAvisos").onclick = async (e) => { e.currentTarget.classList.add("girando"); await atualizarBadges(true); $("#btnAvisos")?.classList.remove("girando"); folhaAvisos(); };
  $("#btnAtualizar").onclick = atualizarTudo;
  ({ inicio: viewInicio, ordens: viewOrdens, painel: () => (ehDesk() ? viewGestao() : viewPainel()), usuarios: viewUsuarios, relatorios: () => (ehDesk() ? viewRelWeb() : viewRelatorios()), controles: viewControles })[id]();
  atualizarBadges(); pintarAvisoApp(); convitesAvaliacao();
}
/* ---------------- aviso do administrador (faixa fina no topo) ---------------- */
const chaveAvisoFechado = () => "osg_aviso_fechado_" + (S.eu?.id || "");
function pintarAvisoApp() {
  const el = $("#avisoApp"); if (!el) return; const st = S.status || {};
  let fechado = ""; try { fechado = localStorage.getItem(chaveAvisoFechado()) || ""; } catch (e) {}
  const mostra = st.aviso_ativo && st.aviso_texto && fechado !== String(st.aviso_em);
  el.hidden = !mostra; if (!mostra) return;
  el.className = "aviso-app" + (st.aviso_tom === "atencao" ? " atencao" : "");
  el.innerHTML = `${ic(st.aviso_tom === "atencao" ? "alert" : "info")}<span>${esc(st.aviso_texto)}</span><button aria-label="Fechar aviso">${ic("x")}</button>`;
  $("button", el).onclick = () => { try { localStorage.setItem(chaveAvisoFechado(), String(st.aviso_em)); } catch (e) {} el.hidden = true; };
}
/* ---------------- avaliação do app ---------------- */
const CARAS = [["😞", "Ruim"], ["🙁", "Fraco"], ["😐", "Ok"], ["🙂", "Bom"], ["😄", "Ótimo"]];
function folhaAvaliar(nota0 = 0, origem = "menu") {
  let nota = nota0, tipo = "SUGESTAO";
  folha({
    titulo: "Avaliar o app", sub: "Sua opinião ajuda a melhorar o app para toda a equipe",
    corpo: `<div class="av-caras" id="avCaras">${CARAS.map(([e, r], i) => `<button data-n="${i + 1}" aria-pressed="${nota === i + 1}"><span>${e}</span><small>${r}</small></button>`).join("")}</div>
      <div class="label">Sobre o quê?</div>
      <div class="seg av-tipo" id="avTipo">${[["SUGESTAO", "Sugestão"], ["PROBLEMA", "Problema"], ["ELOGIO", "Elogio"]].map(([k, r]) => `<button data-t="${k}" aria-pressed="${k === tipo}">${r}</button>`).join("")}</div>
      <label class="field"><span>Quer contar mais? <em>(opcional)</em></span><textarea class="input" id="avTxt" rows="3" maxlength="1000" placeholder="Ex.: seria bom ter… / tive dificuldade em…"></textarea></label>
      <label class="av-anon"><input type="checkbox" id="avAnon"><span>Enviar sem o meu nome</span></label>`,
    rodape: `<button class="btn" data-fechar>Agora não</button><button class="btn btn-primary" id="avEnviar" ${nota ? "" : "disabled"}>Enviar</button>`,
    aoAbrir: (el, fechar) => {
      $("#avCaras", el).onclick = (e) => { const b = e.target.closest("[data-n]"); if (!b) return; nota = +b.dataset.n;
        $$("#avCaras button", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#avEnviar", el).disabled = false; };
      $("#avTipo", el).onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; tipo = b.dataset.t; $$("#avTipo button", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); };
      $("#avEnviar", el).onclick = (e) => busy(e.currentTarget, async () => {
        await rpc("enviar_avaliacao", { p_nota: nota, p_tipo: tipo, p_texto: $("#avTxt", el).value, p_anonima: $("#avAnon", el).checked, p_versao: VERSAO, p_origem: origem });
        try { localStorage.setItem("osg_aval_ult", String(Date.now())); } catch (e2) {}
        fechar(); toast("Obrigado! Sua avaliação foi enviada.");
      });
    },
  });
}
// depois de concluir algo: no máximo uma vez a cada 30 dias, um cartão discreto (não bloqueia nada)
function talvezPedirAvaliacao() {
  let ult = 0; try { ult = +localStorage.getItem("osg_aval_ult") || 0; } catch (e) { return; }
  if (Date.now() - ult < 30 * 864e5 || $("#avPedido")) return;
  try { localStorage.setItem("osg_aval_ult", String(Date.now())); } catch (e) {}
  const d = document.createElement("div"); d.id = "avPedido"; d.className = "av-pedido";
  d.innerHTML = `<b>Como está sendo usar o app?</b><div class="av-mini">${CARAS.map(([e], i) => `<button data-n="${i + 1}" aria-label="${CARAS[i][1]}">${e}</button>`).join("")}</div><button class="av-x" aria-label="Agora não">${ic("x")}</button>`;
  document.body.append(d);
  const sair = () => { d.classList.add("saindo"); setTimeout(() => d.remove(), 200); };
  d.onclick = (e) => { if (e.target.closest(".av-x")) return sair(); const b = e.target.closest("[data-n]"); if (b) { sair(); folhaAvaliar(+b.dataset.n, "apos_concluir"); } };
  setTimeout(() => d.isConnected && sair(), 15000);
}
async function convitesAvaliacao() {
  if (!S.status?.pedir_avaliacao || S.conviteVisto) return;
  const chave = "osg_convite_adiado_" + S.eu.id; let adiado = 0; try { adiado = +localStorage.getItem(chave) || 0; } catch (e) {}
  if (Date.now() - adiado < 20 * 3600e3) return;
  const { data: pedir, error } = await sb.rpc("devo_pedir_avaliacao"); if (error || !pedir) return;
  S.conviteVisto = true;
  const abrir = (tent = 0) => { if ($(".sheet-wrap")) return tent < 40 && setTimeout(() => abrir(tent + 1), 1500);   // espera a janela de avisos fechar
    folha({ titulo: "Nos ajude a melhorar o app", sub: "Leva menos de 1 minuto",
      corpo: `<p class="conv-txt">O app está sendo melhorado com base em quem usa no dia a dia. Como está sendo para você?</p>
        <div class="av-caras" id="cvCaras">${CARAS.map(([e, r], i) => `<button data-n="${i + 1}"><span>${e}</span><small>${r}</small></button>`).join("")}</div>
        <p class="muted" style="font-size:12px;margin:0">Depois você pode escrever uma sugestão e escolher enviar sem o seu nome.</p>`,
      rodape: `<button class="btn" id="cvDepois">Agora não</button>`,
      aoAbrir: (el, fechar) => {
        $("#cvCaras", el).onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) { fechar(); folhaAvaliar(+b.dataset.n, "pedido"); } };
        $("#cvDepois", el).onclick = () => { try { localStorage.setItem(chave, String(Date.now())); } catch (e) {} fechar(); };
      } }); };
  setTimeout(abrir, 1800);
}
/* ---------------- avisos (pendências de cada perfil) ---------------- */
async function pendencias() {
  const itens = [], q = () => sb.from("ordens_servico").select(CAMPOS);
  const add = (o, tipo, titulo, texto, urg = false) => itens.push({ os: o?.id, tipo, titulo, texto, urg: urg || o?.prioridade === "EMERGENCIA", quando: o?.aberta_em, o });
  if (tem("tecnico") || tem("gestor")) {
    const { data } = await q().eq("solicitante_id", S.eu.id).eq("status", "AGUARDANDO CONFIRMAÇÃO").range(0, 199);
    data.forEach((o) => add(o, "confirmar", `Confirme o serviço · ${osId(o.id)}`, `${o.descricao} — ${nomeU(o.manutentor_id)} finalizou.`));
  }
  if (tem("gestor")) {
    const { data } = await q().in("status", ["ABERTA", "PENDENTE DE ATENDIMENTO"]).range(0, 499);
    const ids = data.filter((o) => o.status === "PENDENTE DE ATENDIMENTO").map((o) => o.id);
    const { data: at } = ids.length ? await sb.from("os_atendimentos").select("os_id,ciclo,resultado,motivo_recusa").in("os_id", ids) : { data: [] };
    data.forEach((o) => {
      const ult = at.filter((a) => a.os_id === o.id).sort((a, b) => b.ciclo - a.ciclo)[0];
      if (o.status === "ABERTA") add(o, "direcionar", `Nova OS para direcionar · ${osId(o.id)}`, `${o.descricao} — ${nomeN(o.nucleo_id)}`);
      else add(o, "devolvida", `${ult?.resultado === "RECUSADO" ? "Recusada pelo manutentor" : ult?.resultado === "DEVOLVIDO" ? "Devolvida pelo administrador" : "Não resolvida"} · ${osId(o.id)}`, ult?.motivo_recusa ? `Motivo: ${ult.motivo_recusa}` : `${o.descricao} — direcione novamente.`);
    });
    const { data: ab } = await q().in("status", ["DIRECIONADA", "EM ATENDIMENTO"]).range(0, 999);
    ab.filter(pausaLonga).forEach((o) => add(o, "pausa", `Pausa longa · ${osId(o.id)}`, `${nomeU(o.manutentor_id)}: ${MOTIVOS[o.pausa_motivo].rot.toLowerCase()} há ${fmtMin(pausaMin(o))}.`));
    const velhas = [...data, ...ab].filter((o) => (Date.now() - new Date(o.aberta_em)) / 36e5 > 72).length;
    if (velhas) itens.push({ tipo: "paradas", titulo: `${velhas} OS abertas há mais de 3 dias`, texto: "Veja em Ordens → Em aberto.", grupo: "abertas" });
  }
  if (tem("manutentor")) {
    const { data } = await q().eq("manutentor_id", S.eu.id).in("status", ["DIRECIONADA", "EM ATENDIMENTO"]).range(0, 199);
    data.filter((o) => o.status === "DIRECIONADA").forEach((o) => add(o, "atender", `${o.prioridade === "EMERGENCIA" ? "EMERGÊNCIA para atender" : "OS para atender"} · ${osId(o.id)}`, `${o.descricao} — ${nomeN(o.nucleo_id)} · ${localCurto(o.galpoes)}`));
    data.filter(pausaLonga).forEach((o) => add(o, "pausa", `Retome ou finalize · ${osId(o.id)}`, `Pausada (${MOTIVOS[o.pausa_motivo].rot.toLowerCase()}) há ${fmtMin(pausaMin(o))}.`));
  }
  if ((tem("gerente") || tem("admin")) && !tem("gestor")) {
    const { data } = await q().in("status", ABERTOS).range(0, 999);
    data.filter((o) => o.prioridade === "EMERGENCIA").forEach((o) => add(o, "emergencia", `Emergência em aberto · ${osId(o.id)}`, `${o.descricao} — ${STATUS[o.status].rot.toLowerCase()}${o.manutentor_id ? ` com ${nomeU(o.manutentor_id)}` : ""}.`, true));
    const muitoVelhas = data.filter((o) => (Date.now() - new Date(o.aberta_em)) / 36e5 > 168).length;
    if (muitoVelhas) itens.push({ tipo: "paradas", titulo: `${muitoVelhas} OS abertas há mais de 7 dias`, texto: "Veja em Ordens → Em aberto.", grupo: "abertas", urg: true });
  }
  if (tem("tecnico")) {   // serviço predial: quem abriu confirma quando o pedreiro terminar
    const { data: pr } = await q().eq("status", "DIRECIONADA").eq("predial", true).eq("solicitante_id", S.eu.id).range(0, 99);
    (pr || []).forEach((o) => itens.push({ os: o.id, tipo: "predial", titulo: `Serviço predial · ${osId(o.id)}`, quando: o.aberta_em, o, texto: `${o.descricao} — quando o pedreiro terminar, confira e confirme a conclusão.` })); }
  { const desde = new Date(Date.now() - 3 * 864e5).toISOString();   // OS canceladas por outra pessoa nos últimos 3 dias
    const { data: cc } = await sb.from("ordens_servico").select(CAMPOS + ",cancelada_em,cancelada_por,cancel_motivo,cancel_detalhe").eq("status", "CANCELADA").gte("cancelada_em", desde)
      .or(`solicitante_id.eq.${S.eu.id},manutentor_id.eq.${S.eu.id}`).range(0, 99);
    (cc || []).filter((o) => o.cancelada_por !== S.eu.id).forEach((o) => itens.push({ os: o.id, tipo: "cancelada", titulo: `OS cancelada · ${osId(o.id)}`, quando: o.cancelada_em, o,
      texto: `${nomeU(o.cancelada_por)}: ${MOTIVO_CANC[o.cancel_motivo] || ""}${o.cancel_detalhe ? ` — ${o.cancel_detalhe}` : ""}` })); }
  if (tem("admin")) {   // avaliações do app ainda não lidas
    const { data: av, error: eAv } = await sb.from("app_avaliacoes").select("id").eq("lida", false).limit(99);
    if (!eAv && av?.length) itens.push({ tipo: "avaliacao", titulo: `${av.length} ${av.length > 1 ? "avaliações novas" : "avaliação nova"} do app`, texto: "Veja as sugestões e problemas em Controles → Avaliações.", rota: "controles", aba: "ava", grupo: "av" + av.length });
  }
  if (tem("admin")) {   // lembrete: backup com mais de 7 dias (ou nunca feito)
    const { data: bk, error: eBk } = await sb.from("backup_registro").select("feito_em").order("feito_em", { ascending: false }).limit(1);
    if (!eBk) {
      const ult = bk?.[0]?.feito_em, dias = ult ? Math.floor((Date.now() - new Date(ult)) / 864e5) : null;
      if (dias === null || dias >= 7) itens.push({ tipo: "backup", titulo: dias === null ? "Nenhum backup baixado ainda" : `Faz ${dias} dias desde o último backup`,
        texto: "Baixe uma cópia dos dados: leva 1 minuto (Controles → Sistema → Backup).", rota: "controles", aba: "sis", grupo: dias === null ? "b-nunca" : `b${Math.floor(dias / 7)}` });
    }
  }
  return itens.sort((a, b) => (b.urg - a.urg) || (new Date(a.quando || 0) - new Date(b.quando || 0)));
}
// Tarefas (precisam de ação) somem sozinhas quando feitas; informativos somem depois de vistos.
const ACAO = ["confirmar", "direcionar", "devolvida", "atender", "predial"];
const chaveAv = (x) => `${x.tipo}:${x.os ?? x.grupo}:${x.tipo === "paradas" ? x.titulo : x.o?.status || ""}`;
const vistosKey = () => `osg_avisos_vistos_${S.eu?.id}`;
const lerVistos = () => { try { return new Set(JSON.parse(localStorage.getItem(vistosKey()) || "[]")); } catch { return new Set(); } };
const gravarVistos = (set) => { try { localStorage.setItem(vistosKey(), JSON.stringify([...set].slice(-400))); } catch {} };
function marcarVistos(itens) { const v = lerVistos(); itens.forEach((x) => v.add(chaveAv(x))); gravarVistos(v); }
let badgesEm = 0, badgesP = null;
function atualizarBadges(forcar = false) {
  if (badgesP) return badgesP;
  if (!forcar && Date.now() - badgesEm < 20000) return Promise.resolve();
  badgesP = atualizarBadgesAgora().catch(() => {}).finally(() => { badgesEm = Date.now(); badgesP = null; });
  return badgesP;
}
async function atualizarBadgesAgora() {
  const lst = await pendencias(), v = lerVistos();
  lst.forEach((x) => { x.acao = ACAO.includes(x.tipo); x.visto = !x.acao && v.has(chaveAv(x)); });
  S.avisos = lst;
  const vis = lst.filter((x) => !x.visto), n = vis.length, urg = vis.some((x) => x.urg);
  const bn = $("#bellN"); if (bn) { bn.hidden = !n; bn.textContent = n > 99 ? "99+" : n; bn.classList.toggle("urg", urg); }
  const b = $('[data-badge="inicio"]'); if (b) { const t = lst.filter((x) => x.acao).length; b.hidden = !t; b.textContent = t; b.classList.toggle("urg", lst.some((x) => x.acao && x.urg)); }
  if (n && !S.avisou) { S.avisou = true; folhaAvisos(true); }
}
const TIPO_AV = { cancelada: ["x", "#8B8079", "Cancelada"], predial: ["home", "#8B6F47", "Serviço predial"], confirmar: ["checkc", "var(--s-aguardando)", "Confirmar"], direcionar: ["send", "var(--s-aberta)", "Direcionar"], devolvida: ["undo", "var(--s-pendente)", "Direcionar de novo"],
  atender: ["tool", "var(--s-direcionada)", "Abrir"], pausa: ["pause", "#6A6E75"], paradas: ["clock", "var(--s-pendente)"], emergencia: ["alert", "var(--p-EMERGENCIA)"], backup: ["box", "var(--s-atendimento)"] };
function folhaAvisos(auto = false) {
  const lst = S.avisos || [], tarefas = lst.filter((x) => x.acao), info = lst.filter((x) => !x.acao && !x.visto), vistos = lst.filter((x) => x.visto);
  const item = (x) => { const [icn, cor, rotAcao] = TIPO_AV[x.tipo], i = lst.indexOf(x);
    return `<div class="aviso${x.urg ? " urg" : ""}${x.visto ? " visto" : ""}" style="--ac:${x.urg ? "var(--p-EMERGENCIA)" : cor}">
      <span class="aviso-ic">${ic(x.urg && x.tipo !== "pausa" ? "alert" : icn)}</span>
      <button class="aviso-tx" data-abrir="${i}"><b>${esc(x.titulo)}</b><small>${esc(x.texto)}</small>${x.quando ? `<em>${idade(x.quando)}</em>` : ""}</button>
      ${x.acao ? `<button class="btn btn-sm btn-primary" data-fazer="${i}">${rotAcao}</button>` : x.visto ? "" : `<button class="btn btn-sm" data-visto="${i}" title="Marcar como visto">${ic("check")}Visto</button>`}
    </div>`; };
  const n = tarefas.length + info.length;
  folha({
    titulo: auto ? `Olá, ${esc(S.eu.nome.split(" ")[0])}! ${n === 1 ? "Você tem 1 aviso" : `Você tem ${n} avisos`}` : "Avisos",
    sub: "Tarefas saem daqui sozinhas quando você as conclui. Informativos saem depois de vistos.",
    corpo: (tarefas.length ? `<div class="av-grupo"><div class="av-h">${ic("flag")}Precisa de você <span>${tarefas.length}</span></div><div class="avisos">${tarefas.map(item).join("")}</div></div>` : "")
      + (info.length ? `<div class="av-grupo"><div class="av-h">${ic("bell")}Para acompanhar <span>${info.length}</span><button class="linkish" id="todosVistos">Marcar todos como vistos</button></div><div class="avisos">${info.map(item).join("")}</div></div>` : "")
      + (!n ? `<div class="av-vazio">${ic("checkc")}<b>Tudo em dia</b><small>Nenhuma tarefa ou aviso novo para você.</small></div>` : "")
      + (vistos.length ? `<details class="av-vistos"><summary>Vistos (${vistos.length})</summary><div class="avisos">${vistos.map(item).join("")}</div></details>` : ""),
    rodape: `<button class="btn btn-primary" data-fechar id="avOk">${auto ? "Entendi" : "Fechar"}</button>`,
    aoAbrir: (el, fechar) => {
      el.addEventListener("click", (e) => {
        const abrir = e.target.closest("[data-abrir]"), fazer = e.target.closest("[data-fazer]"), visto = e.target.closest("[data-visto]");
        if (visto) { const x = lst[+visto.dataset.visto]; marcarVistos([x]); x.visto = true; const d = visto.closest(".aviso"); d.classList.add("saindo"); setTimeout(() => d.remove(), 220); visto.remove(); atualizarBadges(); return; }
        if (abrir || fazer) {
          const it = lst[+(abrir?.dataset.abrir ?? fazer.dataset.fazer)]; if (!it.acao) marcarVistos([it]); fechar();
          if (fazer && ["direcionar", "devolvida"].includes(it.tipo)) return executar("direcionar", it.os, fazer);
          if (it.rota) { if (it.aba) S.abaCtl = it.aba; ir(it.rota); } else if (it.os) abrirOS(it.os); else if (it.grupo) { S.lista.grupo = it.grupo; ir("ordens"); }
          atualizarBadges();
        }
      });
      $("#todosVistos", el)?.addEventListener("click", () => { marcarVistos(info); fechar(); toast("Avisos marcados como vistos."); atualizarBadges(); });
      // ao fechar pelo "Entendi" na abertura, os informativos contam como vistos
      if (auto) $("#avOk", el).addEventListener("click", () => { marcarVistos(info); atualizarBadges(); });
    },
  });
}

// carrega bibliotecas só quando precisa (PDF/Excel)
const scriptsCarregados = {};
function carregarScript(src, pronto) {
  if (pronto()) return Promise.resolve();
  return (scriptsCarregados[src] ??= new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => erro(new Error("Não foi possível carregar " + src)); document.head.appendChild(s); }));
}

function folhaPerfil() {
  folha({
    titulo: "Seu perfil", sub: S.eu.perfis.map((p) => PERFIS[p].nome).join(" · "),
    corpo: `<div class="perfil-top">${av(S.eu.id, "xl")}<div><b>${esc(S.eu.nome)}</b><small class="mono">${esc(S.eu.login)}</small>
        <div class="acoes-foto"><label class="btn btn-sm">${ic("camera")}${S.usuarios[S.eu.id]?.foto ? "Trocar foto" : "Adicionar foto"}<input type="file" accept="image/*" id="fFoto" hidden></label>
        ${S.usuarios[S.eu.id]?.foto ? `<button class="btn btn-sm btn-ghost" id="rmFoto">Remover</button>` : ""}</div></div></div>
      <p class="muted" style="font-size:12px;margin:-2px 0 10px">OS Granjas · versão ${VERSAO}</p>
      <div class="label">Notificações no celular</div>
      <div class="notif-st ${estadoNotif() === "ativa" ? "on" : ""}">${ic("bell")}<span>${{ ativa: "Ativas neste aparelho", desligada: "Desligadas", bloqueada: "Bloqueadas nas configurações do celular", instalar: "Instale o app na Tela de Início para ativar", "sem-suporte": "Este navegador não aceita notificações" }[estadoNotif()]}</span>
        <button class="btn btn-sm" id="btnNotif">${estadoNotif() === "ativa" ? "Ver" : "Ativar"}</button></div>
      <button class="perfil-aval" id="btnAvaliar">${ic("star")}<span><b>Avaliar o app</b><small>Mande uma sugestão, um problema ou um elogio</small></span>${ic("right")}</button>
      <div class="label">O que você pode fazer</div><div class="checks">${S.eu.perfis.map((p) => `<label>${esc(PERFIS[p].nome)}<small>${PERFIS[p].faz}</small></label>`).join("")}</div>`,
    rodape: `<button class="btn" id="btnSenha">${ic("cog")}Alterar senha</button><button class="btn btn-primary" id="btnSair">${ic("logout")}Sair</button>`,
    aoAbrir: (el, fechar) => {
      $("#btnSair", el).onclick = async () => { fechar(); sair(); };
      $("#btnSenha", el).onclick = () => { fechar(); folhaSenha(); };
      $("#btnNotif", el).onclick = () => { fechar(); folhaNotificacoes("perfil"); };
      $("#btnAvaliar", el).onclick = () => { fechar(); folhaAvaliar(); };
      const salvar = async (foto) => { await rpc("definir_foto", { p_foto: foto }); await carregarUsuarios(); fechar(); toast(foto ? "Foto atualizada." : "Foto removida."); recarregar(); };
      $("#rmFoto", el)?.addEventListener("click", () => salvar(null).catch((e) => toast(errMsg(e), true)));
      $("#fFoto", el).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { salvar(await reduzirFoto(f)); } catch (err) { toast("Não foi possível usar essa imagem.", true); }
      };
    },
  });
}
// Alterar a própria senha: confirma a senha atual antes (o administrador continua podendo redefinir em Usuários)
function folhaSenha() {
  folha({
    titulo: "Alterar senha", sub: "Use pelo menos 8 caracteres. Não use a mesma senha de outros sistemas.",
    corpo: `<label class="field"><span>Senha atual</span><input class="input" type="password" id="sAtual" autocomplete="current-password"></label>
      <label class="field"><span>Nova senha</span><input class="input" type="password" id="sNova" autocomplete="new-password"></label>
      <label class="field"><span>Repita a nova senha</span><input class="input" type="password" id="sConf" autocomplete="new-password"></label>
      <label class="checks" style="margin-bottom:6px"><label><input type="checkbox" id="sVer">Mostrar senhas</label></label><p class="err" id="sErr"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="sOk">Salvar nova senha</button>`,
    aoAbrir: (el, fechar) => {
      $("#sVer", el).onchange = (e) => ["sAtual", "sNova", "sConf"].forEach((i) => ($("#" + i, el).type = e.target.checked ? "text" : "password"));
      $("#sAtual", el).focus();
      $("#sOk", el).onclick = (e) => {
        const erro = (t) => ($("#sErr", el).textContent = t), atual = $("#sAtual", el).value, nova = $("#sNova", el).value, conf = $("#sConf", el).value;
        if (!atual) return erro("Digite a senha atual.");
        if (nova.length < 8) return erro("A nova senha precisa de pelo menos 8 caracteres.");
        if (nova !== conf) return erro("As duas senhas novas não são iguais.");
        if (nova === atual) return erro("A nova senha precisa ser diferente da atual.");
        busy(e.currentTarget, async () => {
          const { error: e1 } = await sb.auth.signInWithPassword({ email: `${S.eu.login}@${C.DOMINIO_LOGIN}`, password: atual });
          if (e1) return erro(/banned/i.test(e1.message) ? "Seu acesso foi retirado." : "Senha atual incorreta.");
          const { error: e2 } = await sb.auth.updateUser({ password: nova });
          if (e2) return erro(/different/i.test(e2.message) ? "A nova senha precisa ser diferente da atual." : /weak|short|characters/i.test(e2.message) ? "Senha fraca: use pelo menos 8 caracteres, misturando letras e números." : errMsg(e2));
          fechar(); toast("Senha alterada. Use a nova senha no próximo acesso.");
        });
      };
    },
  });
}
// recorta no centro e reduz para 160×160 (JPEG ~8 KB) antes de salvar
function reduzirFoto(arquivo) {
  return new Promise((ok, erro) => {
    const img = new Image(), url = URL.createObjectURL(arquivo);
    img.onload = () => { const t = 160, c = document.createElement("canvas"); c.width = c.height = t;
      const lado = Math.min(img.width, img.height); c.getContext("2d").drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, t, t);
      URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.82)); };
    img.onerror = erro; img.src = url;
  });
}

/* ---------------- folhas (painéis de ação) ---------------- */
function folha({ titulo, sub = "", corpo, rodape = "", tam = "", aoAbrir, aoFechar }) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-wrap";
  wrap.innerHTML = `<div class="sheet ${tam}" role="dialog" aria-modal="true">
    <div class="sheet-h"><div><h3>${titulo}</h3>${sub ? `<small>${sub}</small>` : ""}</div><button class="icon-btn" data-fechar aria-label="Fechar">${ic("x")}</button></div>
    <div class="sheet-b">${corpo}</div>${rodape ? `<div class="sheet-f">${rodape}</div>` : ""}</div>`;
  document.body.appendChild(wrap);
  document.body.style.overflow = "hidden";
  const fechar = () => { wrap.remove(); if (!$(".sheet-wrap") && !$(".page")) document.body.style.overflow = ""; document.removeEventListener("keydown", tecla); aoFechar?.(); };
  const tecla = (e) => { if (e.key === "Escape") fechar(); };
  document.addEventListener("keydown", tecla);
  wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest("[data-fechar]")) fechar(); });
  aoAbrir?.(wrap, fechar);
  return { el: wrap, fechar };
}
function sucesso({ titulo, texto, linhas = [], primario, secundario }) {
  folha({
    titulo: "Pronto", corpo: `<div class="done">${/devolvida/.test(titulo) ? `<div class="ck">${ic("check")}</div>` : `<svg class="ck-anim" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M20 33l8 8 16-17"/></svg>`}<h3>${titulo}</h3><p>${texto}</p>
      ${linhas.length ? `<dl class="review">${linhas.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : ""}</div>`,
    rodape: `${secundario ? `<button class="btn" id="sSec">${secundario.rot}</button>` : ""}<button class="btn btn-primary" id="sPri">${primario.rot}</button>`,
    aoAbrir: (el, fechar) => {
      if (!/devolvida/.test(titulo)) try { navigator.vibrate?.(35); } catch (e) {}
      $("#sPri", el).onclick = () => { fechar(); primario.fn?.(); if (!/devolvida/.test(titulo)) setTimeout(talvezPedirAvaliacao, 600); };
      if (secundario) $("#sSec", el).onclick = () => { fechar(); secundario.fn?.(); };
      $("#sPri", el).focus();
    },
  });
}
function recarregar() { S.wCache = null; const sel = S.sel; const y = rolagem().scrollTop; ir(S.rota); if (sel && !isMob()) abrirOS(sel); rolagem().scrollTop = y; atualizarBadges(true); }

/* ---------------- cartão de OS ---------------- */
function acoesRapidas(o) {
  const b = (a, rot, cls = "", i = "") => `<button class="btn btn-sm ${cls}" data-acao="${a}" data-id="${o.id}">${i ? ic(i) : ""}${rot}</button>`;
  if (tem("manutentor") && o.manutentor_id === S.eu.id) {
    if (o.status === "DIRECIONADA") return `<div class="os-actions">${b("recusar", "Recusar", "btn-danger")}${b("iniciar", "Iniciar", "btn-primary", "play")}</div>`;
    if (o.status === "EM ATENDIMENTO" && o.pausada_em) return `<div class="os-actions">${b("retomar", ehEtapa(o.pausa_motivo) ? MOTIVOS[o.pausa_motivo].volta : "Retomar atendimento", "btn-primary", "play")}</div>`;
    if (o.status === "EM ATENDIMENTO") return `<div class="os-actions">${b("material", "Material", "", "box")}${b("pausar", "Pausar", "", "pause")}${b("finalizar", "Finalizar", "btn-primary", "flag")}</div>`;
  }
  if ((tem("tecnico") || tem("gestor")) && o.solicitante_id === S.eu.id && o.status === "AGUARDANDO CONFIRMAÇÃO")
    return `<div class="os-actions">${b("naoresolvido", "Não resolvido", "btn-danger")}${b("confirmar", "Resolvido", "btn-primary", "check")}</div>`;
  if (tem("gestor") && ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status))
    return `<div class="os-actions">${b("direcionar", "Classificar e direcionar", "btn-primary", "send")}</div>`;
  return "";
}
// computador: uma OS por linha (lista densa, estilo sistema); o celular continua com cartões
function linhaOS(o) {
  const late = !["CONCLUÍDA", "CANCELADA"].includes(o.status) && (Date.now() - new Date(o.aberta_em)) / 36e5 > 72;
  const resp = o.manutentor_id && o.status !== "ABERTA" ? o.manutentor_id : o.solicitante_id;
  return `<div class="os osl${o.prioridade === "EMERGENCIA" && !["CONCLUÍDA", "CANCELADA"].includes(o.status) ? " emerg" : ""}${S.sel === o.id ? " sel" : ""}" style="--pc:${PCOR[o.prioridade] || "var(--line)"}" data-os="${o.id}" tabindex="0" role="row">
    <span class="l-id"><b>${osId(o.id)}</b>${o.status === "CANCELADA" ? "" : sev(o.prioridade)}</span>
    <span class="l-tx"><b>${esc(o.descricao)}</b><small>${esc(nomeN(o.nucleo_id))} · ${localCurto(o.galpoes)}${o.equipamento ? ` · ${esc(o.equipamento)}` : ""}${o.tipo === "PREVENTIVA" ? ` · <i class="l-prev">Preventiva</i>` : ""}</small></span>
    <span class="l-st">${stTag(o.status, o)}<span class="l-who">${o.predial && o.status !== "ABERTA" ? `${ic("home")}Predial` : `${av(resp)}<span>${esc(nomeU(resp))}</span>`}</span></span>
    <span class="l-age${late ? " late" : ""}" title="Aberta em ${fmtDH(o.aberta_em)}">${idadeCurta(o.aberta_em).replace("há ", "")}</span>
  </div>`;
}
function card(o, { acoes = false } = {}) {
  const late = o.status !== "CONCLUÍDA" && (Date.now() - new Date(o.aberta_em)) / 36e5 > 72;
  const emerg = o.prioridade === "EMERGENCIA" && o.status !== "CONCLUÍDA";
  const resp = o.manutentor_id && o.status !== "ABERTA" ? o.manutentor_id : o.solicitante_id;
  return `<article class="os${emerg ? " emerg" : ""}${S.sel === o.id ? " sel" : ""}" style="--pc:${PCOR[o.prioridade] || "var(--line)"}" data-os="${o.id}" tabindex="0">
    <div class="os-top"><span class="os-id">${osId(o.id)}</span>${(o.status === "CANCELADA" ? "" : sev(o.prioridade))}${o.tipo === "PREVENTIVA" ? `<span class="tag-prev">${ic("shield")}Preventiva</span>` : ""}<span class="os-age${late ? " late" : ""}" title="Aberta em ${fmtDH(o.aberta_em)} · ${idade(o.aberta_em)}">${idadeCurta(o.aberta_em)}</span></div>
    <div class="os-title">${esc(o.descricao)}</div>
    <div class="os-meta"><span>${ic("pin")}${esc(nomeN(o.nucleo_id))} · ${localCurto(o.galpoes)}</span>${o.equipamento ? `<span>${ic(eqIcon(o.equipamento))}${esc(o.equipamento)}</span>` : ""}</div>
    <div class="os-foot">${stTag(o.status, o)}${o.predial && o.status !== "ABERTA" ? `<span class="who">${ic("home")}Predial</span>` : `<span class="who">${av(resp)}${esc(nomeU(resp).split(" ")[0])}</span>`}</div>
    ${acoes ? acoesRapidas(o) : ""}
  </article>`;
}
const CAMPOS = "id,status,nucleo_id,galpoes,equipamento,descricao,aberta_em,solicitante_id,manutentor_id,prioridade,pausada_em,pausa_motivo,tipo,predial,predial_obs";
// Serviço predial (pedreiro): destino sem app; a conclusão é confirmada pelo técnico que abriu ou pelo gestor
const ehPredial = (o) => o?.predial && o.status === "DIRECIONADA";
const podeConcluirPredial = (o) => ehPredial(o) && (o.solicitante_id === S.eu.id || tem("gestor") || tem("admin"));
function ligarLista(el) {
  el.addEventListener("click", (e) => {
    const a = e.target.closest("[data-acao]");
    if (a) { e.stopPropagation(); return executar(a.dataset.acao, +a.dataset.id, a); }
    const c = e.target.closest("[data-os]"); if (c) abrirOS(+c.dataset.os);
  });
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-os]")) abrirOS(+e.target.dataset.os); });
}
const PRIO_POS = { EMERGENCIA: 0, ALTA: 1, MEDIA: 2, BAIXA: 3 };
const porUrgencia = (a, b) => (PRIO_POS[a.prioridade] ?? 4) - (PRIO_POS[b.prioridade] ?? 4) || new Date(a.aberta_em) - new Date(b.aberta_em);
const secao = (tit, itens, { acoes = false, vazio = "Nada por aqui.", link = "", max = 0, grupo = "" } = {}) => { const mostra = max ? itens.slice(0, max) : itens;
  const mais = max && itens.length > max ? `<button class="ver-todas" ${grupo ? `data-grupo="${grupo}"` : 'data-ir="ordens"'}>Ver todas as ${itens.length} ${ic("right")}</button>` : "";
  return `<section class="section">
  <div class="section-h"><h3>${tit}</h3><span class="count">${itens.length}</span>${link}</div>
  ${itens.length ? `<div class="stack">${mostra.map((o) => card(o, { acoes })).join("")}</div>${mais}` : `<div class="zero">${ic("inbox")}<span>${vazio}</span></div>`}</section>`; };

/* ---------------- Início ---------------- */
const chaveIni = () => "osg_ini_" + (S.eu?.id || "");
async function viewInicio() {
  const tok = S.tok;
  $("#view").innerHTML = `<div class="split"><div class="pane-list" id="pl"><div class="stack"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div>
    <div class="pane-detail" id="pd">${vazioDetalhe()}</div></div>`;
  if (isMob()) { try { const c = JSON.parse(localStorage.getItem(chaveIni()) || "null");   // celular: mostra na hora a última tela (sem ações) enquanto busca a nova
    if (c && Date.now() - c.em < 12 * 3600e3) { $("#pl").innerHTML = c.html; $("#pl").classList.add("pl-cache"); $("#pl").insertAdjacentHTML("afterbegin", `<div class="cache-tag">${ic("refresh")}Atualizando… (mostrando ${new Date(c.em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })})</div>`); } } catch (e) {} }
  const h = new Date().toLocaleString("pt-BR", { timeZone: TZ, hour: "numeric", hour12: false });
  const dia = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(new Date());
  let html = `<div class="hello"><small>${dia[0].toUpperCase() + dia.slice(1)}</small><h2>${+h < 12 ? "Bom dia" : +h < 18 ? "Boa tarde" : "Boa noite"}, ${esc(S.eu.nome.split(" ")[0])}</h2></div>`;
  const q = () => sb.from("ordens_servico").select(CAMPOS);

  if (tem("tecnico")) {
    const { data } = await q().eq("solicitante_id", S.eu.id).in("status", ABERTOS).order("id", { ascending: false }).range(0, 199);
    if (!(matchMedia("(max-width: 860px)").matches && !tem("gestor"))) html += `<button class="cta-nova" id="ctaNova"><span class="ic">${ic("plus")}</span><span><b>Abrir nova OS</b><span>Granja, aviários, equipamento e o que precisa</span></span><span class="go">${ic("right")}</span></button>`;
    html += secao("Confirme o serviço", data.filter((o) => o.status === "AGUARDANDO CONFIRMAÇÃO"), { acoes: true, vazio: "Nenhum serviço esperando sua confirmação." });
    html += secao("Suas OS em andamento", data.filter((o) => o.status !== "AGUARDANDO CONFIRMAÇÃO").sort(porUrgencia),
      { vazio: "Você não tem OS em andamento.", max: 5, grupo: "abertas" });
  }
  if (tem("gestor")) {
    const { data } = await q().in("status", ABERTOS).range(0, 999);
    const velhas = data.filter((o) => (Date.now() - new Date(o.aberta_em)) / 36e5 > 72);
    const dir = data.filter((o) => ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status)).sort(porUrgencia);
    const emerg = data.filter((o) => o.prioridade === "EMERGENCIA" && ["DIRECIONADA", "EM ATENDIMENTO"].includes(o.status));
    const stat = (n, rot, c, g, hot) => `<button class="stat${hot ? " hot" : ""}" style="--c:${c}" data-grupo="${g}"><small><i></i>${rot}</small><b>${n}</b></button>`;
    html += `<div class="stats">
      ${stat(dir.length, "A direcionar", "var(--s-aberta)", "classificar", false)}
      ${stat(data.filter((o) => o.prioridade === "EMERGENCIA").length, "Emergências abertas", "var(--p-EMERGENCIA)", "emergencia", data.some((o) => o.prioridade === "EMERGENCIA"))}
      ${stat(data.filter((o) => o.status === "AGUARDANDO CONFIRMAÇÃO").length, "Esperando o técnico", "var(--s-aguardando)", "aguardando")}
      ${stat(velhas.length, "Abertas há +3 dias", "var(--s-pendente)", "abertas", velhas.length > 0)}</div>`;
    const conferir = data.filter((o) => o.status === "AGUARDANDO CONFIRMAÇÃO" && o.solicitante_id === S.eu.id);
    if (conferir.length) html += secao("Preventivas para conferir", conferir, { acoes: true });
    html += secao("Para direcionar", dir, { acoes: true, vazio: "Tudo direcionado. Nenhuma OS esperando.", max: 5, grupo: "classificar" });
    if (emerg.length) html += secao("Emergências em andamento", emerg.sort(porUrgencia), { max: 5, grupo: "emergencia" });
    if (velhas.length) html += secao("Paradas há mais de 3 dias", velhas.filter((o) => !dir.includes(o)).sort(porUrgencia), { max: 5, grupo: "abertas" });
    html += `<button class="cta-linha" id="ctaPrev">${ic("shield")}<span><b>Abrir OS preventiva</b> · quando a equipe estiver com tempo livre</span>${ic("right")}</button>`;
  }
  if (tem("manutentor")) {
    const { data } = await q().eq("manutentor_id", S.eu.id).in("status", ["DIRECIONADA", "EM ATENDIMENTO"]).order("prioridade_ordem", { ascending: false }).order("id").range(0, 199);
    const { data: aps } = await sb.from("os_apoios").select("id,os_id,inicio").eq("usuario_id", S.eu.id).is("fim", null);
    if (aps?.length) { const { data: oa } = await q().in("id", aps.map((a) => a.os_id));
      html += `<section class="section"><div class="section-h"><h3>Apoiando agora</h3><span class="count">${aps.length}</span></div>${aps.map((a) => { const o = (oa || []).find((x) => x.id === a.os_id) || {};
        return `<div class="apoio-box"><div>${ic("tool")}<span>Você está apoiando a <b>${osId(a.os_id)}</b> com <b>${esc(nomeU(o.manutentor_id))}</b> desde ${fmtDH(a.inicio)}<small>${esc(o.descricao || "")} · ${esc(nomeN(o.nucleo_id))}</small></span></div>
          <div class="row"><button class="btn btn-sm" data-ver-os="${a.os_id}">Ver a OS</button><button class="btn btn-sm btn-primary" data-enc-apoio="${a.os_id}">Encerrar meu apoio</button></div></div>`; }).join("")}</section>`; }
    html += secao("Em atendimento agora", data.filter((o) => o.status === "EM ATENDIMENTO"), { acoes: true, vazio: "Nenhum atendimento em andamento." });
    html += secao("Sua fila", data.filter((o) => o.status === "DIRECIONADA").sort((a, b) => (a.tipo === "PREVENTIVA") - (b.tipo === "PREVENTIVA")), { acoes: true, vazio: "Sua fila está vazia. Bom trabalho!" });
  }
  if (tok !== S.tok) return;
  if (!S.avisos) await atualizarBadges();
  const ini1 = html.indexOf('<section'), fim1 = html.indexOf('<section', ini1 + 1);
  const topo = ini1 < 0 ? "" : html.slice(ini1, fim1 < 0 ? undefined : fim1);
  const pend = (S.avisos || []).filter((x) => x.urg && x.os && !x.visto && !topo.includes(`data-os="${x.os}"`));
  if (pend.length) html = html.replace('</h2></div>', `</h2></div><button class="alerta-emerg" id="verAvisos">${ic("alert")}<span><b>${pend.length} ${pend.length > 1 ? "avisos urgentes" : "aviso urgente"}</b><small>${esc(pend[0].titulo)}</small></span>${ic("right")}</button>`);
  if (matchMedia("(max-width: 860px)").matches) { const h1 = $(".topbar h1"), hs = html.match(/<div class="hello"><small>(.*?)<\/small><h2>(.*?)<\/h2><\/div>/);
    if (h1 && hs) { h1.innerHTML = `${hs[2]}<small>${hs[1]}</small>`; h1.classList.add("saud"); html = html.replace(hs[0], '<div class="hello curta"></div>'); } }
  $("#pl").innerHTML = html; $("#pl").classList.remove("pl-cache");
  if (isMob()) try { if (html.length < 250000) localStorage.setItem(chaveIni(), JSON.stringify({ em: Date.now(), html })); } catch (e) {}
  S.atualizadoEm = Date.now();
  $("#verAvisos")?.addEventListener("click", () => folhaAvisos());
  $("#ctaNova")?.addEventListener("click", () => novaOS());
  $("#ctaPrev")?.addEventListener("click", () => novaOS(true));
  $$("[data-ver-os]").forEach((b) => (b.onclick = () => abrirOS(+b.dataset.verOs)));
  $$("[data-enc-apoio]").forEach((b) => (b.onclick = () => busy(b, async () => { await rpc("encerrar_apoio", { p_os: +b.dataset.encApoio }); toast("Apoio encerrado. As suas horas de apoio pararam de contar."); recarregar(); })));
  $("#pl").addEventListener("click", (e) => {
    const s = e.target.closest("[data-grupo]"); if (s) { S.lista.grupo = s.dataset.grupo; ir("ordens"); }
    const l = e.target.closest("[data-ir]"); if (l) { e.preventDefault(); ir(l.dataset.ir); }
  });
  ligarLista($("#pl"));
}
const vazioDetalhe = () => `<div class="empty-detail"><div>${ic("inbox")}<p>Selecione uma OS para ver os detalhes</p></div></div>`;

/* ---------------- Ordens (busca e filtros) ---------------- */
// filtros da lista: [chave, rótulo, ícone, consulta no banco, teste local p/ contagem]
const GRUPOS = () => [
  ["abertas", "Em aberto", "inbox", (q) => q.in("status", ABERTOS), (o) => ABERTOS.includes(o.status)],
  ...(tem("gestor") ? [["classificar", "A direcionar", "send", (q) => q.in("status", ["ABERTA", "PENDENTE DE ATENDIMENTO"]), (o) => ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status)]] : []),
  ...(podeVerTudo() ? [["emergencia", "Emergências", "alert", (q) => q.in("status", ABERTOS).eq("prioridade", "EMERGENCIA"), (o) => ABERTOS.includes(o.status) && o.prioridade === "EMERGENCIA"]] : []),
  ["atendimento", "Em atendimento", "tool", (q) => q.in("status", ["DIRECIONADA", "EM ATENDIMENTO"]), (o) => ["DIRECIONADA", "EM ATENDIMENTO"].includes(o.status)],
  ["aguardando", "Aguardando técnico", "clock", (q) => q.eq("status", "AGUARDANDO CONFIRMAÇÃO"), (o) => o.status === "AGUARDANDO CONFIRMAÇÃO"],
  ["predial", "Serviço predial", "home", (q) => q.eq("status", "DIRECIONADA").eq("predial", true), (o) => o.status === "DIRECIONADA" && o.predial],
  ...(podeVerTudo() ? [["preventivas", "Preventivas", "shield", (q) => q.eq("tipo", "PREVENTIVA").in("status", ABERTOS), (o) => o.tipo === "PREVENTIVA" && ABERTOS.includes(o.status)]] : []),
  ["concluidas", "Concluídas", "checkc", (q) => q.eq("status", "CONCLUÍDA"), (o) => o.status === "CONCLUÍDA"],
  ["canceladas", "Canceladas", "x", (q) => q.eq("status", "CANCELADA"), (o) => o.status === "CANCELADA"],
  ["todas", "Todas", "list", (q) => q, () => true],
];
async function viewOrdens() {
  const L = S.lista; if (!GRUPOS().some((g) => g[0] === L.grupo)) L.grupo = "abertas";
  const rotG = () => GRUPOS().find((g) => g[0] === L.grupo);
  let cont = {};
  $("#view").innerHTML = `<div class="split tri">
    <aside class="pane-folders" aria-label="Filtros">
      <div class="pf-t">Mostrar</div>
      <div id="folders">${GRUPOS().map(([k, r, i]) => `<button data-g="${k}" aria-pressed="${k === L.grupo}">${ic(i)}<span>${r}</span><b data-c="${k}"></b></button>`).join("")}</div>
    </aside>
    <div class="pane-list">
      ${tem("tecnico") ? `<button class="btn btn-brand btn-block mob-only" id="btnNovaL" style="margin-bottom:12px">${ic("plus")}Abrir nova OS</button>` : ""}
      <div class="fchips mob-only" id="chips"></div>
      <button class="mostrar" id="btnMostrar"><small>Mostrar</small><span id="mostrarRot"></span>${ic("right")}</button>
      <div class="toolbar"><label class="search">${ic("search")}<input class="input" id="busca" placeholder="Buscar nº, serviço ou equipamento" value="${esc(L.q)}"></label>${podeVerTudo() ? `<button class="btn filtrar mob-only" id="btnFiltrar">${ic("filter")}Filtrar<b id="nFiltros"></b></button>` : ""}
        ${podeVerTudo() ? `<select class="input" id="fPes"><option value="">Todos os funcionários</option>${[["manutentor", "m", "Manutentores"], ["tecnico", "t", "Técnicos (quem abriu)"]].map(([pf, k, rot]) => `<optgroup label="${rot}">${Object.values(S.usuarios).filter((u) => u.perfis.includes(pf) && !u.excluido_em).sort((a, b) => a.nome.localeCompare(b.nome)).map((u) => `<option value="${k}:${u.id}" ${L.pes === `${k}:${u.id}` ? "selected" : ""}>${esc(u.nome)}</option>`).join("")}</optgroup>`).join("")}</select>` : ""}
        ${podeVerTudo() ? `<select class="input" id="fNuc"><option value="">Todas as granjas</option>${S.nucleos.map((n) => `<option value="${n.id}" ${+L.nuc === n.id ? "selected" : ""}>${esc(n.nome)}</option>`).join("")}</select>` : ""}</div>
      <div id="res" class="stack"><div class="skel"></div><div class="skel"></div></div>
      <button class="btn btn-sm more" id="mais" hidden>Mostrar mais</button>
    </div><div class="pane-detail" id="pd">${vazioDetalhe()}</div></div>`;
  let limite = 30, total = 0;
  const tok = S.tok;
  const escopo = (q) => { if (!podeVerTudo()) q = tem("tecnico") ? q.eq("solicitante_id", S.eu.id) : q.eq("manutentor_id", S.eu.id);
    if (podeVerTudo() && L.pes) { const [k, uid] = L.pes.split(":"); q = q.eq(k === "m" ? "manutentor_id" : "solicitante_id", uid); }
    return L.nuc ? q.eq("nucleo_id", +L.nuc) : q; };
  // celular: os 5 filtros principais em botões; o resto fica em "Mais"
  const PRINC = ["abertas", "classificar", "emergencia", "atendimento", "aguardando"];
  const pintarChips = () => { const gs = GRUPOS(), vis = gs.filter((g) => PRINC.includes(g[0]) || g[0] === L.grupo), resto = gs.filter((g) => !vis.includes(g));
    const curto = { aguardando: "Aguardando", atendimento: "Atendimento", classificar: "A direcionar" };
    $("#chips").innerHTML = vis.map(([k, r]) => `<button data-g="${k}" aria-pressed="${k === L.grupo}">${curto[k] || r}<b data-c="${k}">${cont[k] ?? ""}</b></button>`).join("")
      + (resto.length ? `<button id="chipMais">Mais${ic("down")}</button>` : "");
    sombraChips();
    const n = (L.pes ? 1 : 0) + (L.nuc ? 1 : 0), nb = $("#nFiltros"); if (nb) { nb.textContent = n || ""; $("#btnFiltrar").classList.toggle("on", !!n); } };
  // fileira que rola de lado: esmaece a borda onde tem mais botões escondidos
  const sombraChips = () => { const c = $("#chips"); if (!c) return; const fim = c.scrollLeft + c.clientWidth >= c.scrollWidth - 4;
    c.classList.toggle("tem-dir", !fim); c.classList.toggle("tem-esq", c.scrollLeft > 4); };
  $("#chips").addEventListener("scroll", sombraChips, { passive: true });
  const pintarRot = () => { pintarChips(); const g = rotG(); $("#mostrarRot").innerHTML = `${ic(g[2])}${g[1]}${cont[g[0]] != null ? `<b>${cont[g[0]]}</b>` : ""}`; };
  async function contar() {
    // o banco devolve só os totais por status e classificação (poucas linhas, mesmo com milhares de OS)
    const [pk, pu] = (L.pes || ":").split(":");
    const { data } = await sb.rpc("contagem_os", { p_nucleo: L.nuc ? +L.nuc : null,
      p_solicitante: !podeVerTudo() && tem("tecnico") ? S.eu.id : pk === "t" ? pu : null, p_manutentor: !podeVerTudo() && !tem("tecnico") ? S.eu.id : pk === "m" ? pu : null });
    if (tok !== S.tok || !data) return;
    cont = Object.fromEntries(GRUPOS().map((g) => [g[0], data.filter((x) => g[4](x)).reduce((a2, x) => a2 + Number(x.qtd), 0)]));
    $$("#folders [data-c], #chips [data-c]").forEach((b) => (b.textContent = cont[b.dataset.c]));
    pintarRot();
  }
  async function buscar() {
    // só a página visível vem do banco; a busca também é feita no banco
    $("#res")?.classList.add("carregando");
    let q = rotG()[3](escopo(sb.from("ordens_servico").select(CAMPOS)));
    const t = L.q.trim().replace(/[%*,()]/g, " ").trim(), num = t.toLowerCase().replace(/^os-?0*/, "");
    if (t) q = /^\d+$/.test(num) ? q.eq("id", +num) : q.or(`descricao.ilike.*${t}*,equipamento.ilike.*${t}*`);
    const { data, error } = await q.order("id", { ascending: false }).range(0, limite);
    $("#res")?.classList.remove("carregando");
    if (tok !== S.tok) return;
    if (error) return toast(errMsg(error), true);
    const dsk = ehDesk(); $("#res").classList.toggle("tabela", dsk && data.length > 0);
    $("#res").innerHTML = data.length ? (dsk ? `<div class="osl-h" role="row"><span>OS · class.</span><span>Serviço · local</span><span>Situação · com quem</span><span>Aberta</span></div>` : "") + data.slice(0, limite).map((o) => (dsk ? linhaOS(o) : card(o))).join("")
      : `<div class="zero">${ic("inbox")}<span>Nenhuma OS encontrada com esses filtros.</span></div>`;
    $("#mais").hidden = data.length <= limite;
  }
  const escolher = (k) => { L.grupo = k; $$("#chips button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.g === k)); $(`#chips [data-g="${k}"]`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); $$("#folders button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.g === k)); pintarRot(); limite = 30; buscar(); };
  $("#folders").onclick = (e) => { const b = e.target.closest("[data-g]"); if (b) escolher(b.dataset.g); };
  $("#chips").onclick = (e) => { if (e.target.closest("#chipMais")) return $("#btnMostrar").onclick(); const b = e.target.closest("[data-g]"); if (b) escolher(b.dataset.g); };
  $("#btnFiltrar")?.addEventListener("click", () => folha({ titulo: "Filtrar", corpo: `<div class="filtrar-f"><label class="field"><span>Funcionário</span></label><label class="field"><span>Granja</span></label></div>`,
    rodape: `<button class="btn" id="fLimpar">Limpar</button><button class="btn btn-primary" id="fAplicar">Aplicar</button>`,
    aoAbrir: (el, fechar) => { const [lp, ln] = $$(".filtrar-f .field", el); const cp = $("#fPes").cloneNode(true), cn = $("#fNuc").cloneNode(true); cp.id = "ffPes"; cn.id = "ffNuc";
      cp.value = L.pes || ""; cn.value = L.nuc || ""; lp.append(cp); ln.append(cn);
      $("#fLimpar", el).onclick = () => { cp.value = ""; cn.value = ""; };
      $("#fAplicar", el).onclick = () => { L.pes = cp.value; L.nuc = cn.value; $("#fPes").value = L.pes; $("#fNuc").value = L.nuc; fechar(); pintarChips(); contar(); buscar(); }; } }));
  requestAnimationFrame(() => $("#chips [aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest" }));
  // celular e telas menores: lista vertical em folha
  $("#btnMostrar").onclick = () => folha({ titulo: "Mostrar", corpo: `<div class="folders-v">${GRUPOS().map(([k, r, i]) =>
      `<button data-g="${k}" aria-pressed="${k === L.grupo}">${ic(i)}<span>${r}</span><b>${cont[k] ?? ""}</b>${k === L.grupo ? ic("check") : ""}</button>`).join("")}</div>`,
    aoAbrir: (el, fechar) => { $(".folders-v", el).onclick = (e) => { const b = e.target.closest("[data-g]"); if (b) { fechar(); escolher(b.dataset.g); } }; } });
  $("#busca").oninput = (e) => { L.q = e.target.value; limite = 30; clearTimeout(viewOrdens.t); viewOrdens.t = setTimeout(buscar, 350); };
  $("#fNuc")?.addEventListener("change", (e) => { L.nuc = e.target.value; contar(); buscar(); });
  $("#fPes")?.addEventListener("change", (e) => { L.pes = e.target.value; contar(); buscar(); });
  $("#mais").onclick = () => { limite += 30; buscar(); };
  $("#btnNovaL")?.addEventListener("click", novaOS);
  ligarLista($("#res"));
  pintarRot(); contar(); buscar();
}

/* ---------------- Detalhe da OS ---------------- */
async function abrirOS(id) {
  S.sel = id;
  $$(".os.sel").forEach((x) => x.classList.remove("sel"));
  $$(`.os[data-os="${id}"]`).forEach((x) => x.classList.add("sel"));
  let alvo;
  if (isMob() || !$("#pd")) {
    $(".page")?.remove();
    const pg = document.createElement("div"); pg.className = "page";
    pg.innerHTML = `<div class="page-bar"><button class="icon-btn" id="voltar" aria-label="Voltar">${ic("back")}</button><b>${osId(id)}</b>
      <button class="btn btn-sm fechar-t" id="fecharPg">${ic("x")}Fechar</button></div><div id="pgc"><div class="det"><div class="skel"></div></div></div>`;
    document.body.appendChild(pg); document.body.style.overflow = "hidden";
    $("#voltar", pg).onclick = $("#fecharPg", pg).onclick = () => { pg.remove(); document.body.style.overflow = ""; S.sel = null; $$(".os.sel").forEach((x) => x.classList.remove("sel")); };
    alvo = $("#pgc", pg);
  } else { alvo = $("#pd"); alvo.innerHTML = `<div class="det"><div class="skel"></div></div>`; }
  const [os, hist, at, lead, pzq] = await Promise.all([
    sb.from("ordens_servico").select("*").eq("id", id).single(),
    sb.from("os_historico").select("*").eq("os_id", id).order("id"),
    sb.from("os_atendimentos").select("*").eq("os_id", id).order("ciclo"),
    podeVerTudo() ? sb.from("vw_os_lead").select("*").eq("id", id).maybeSingle() : Promise.resolve({ data: null }),
    sb.from("os_pausas").select("*").eq("os_id", id).order("id"),
  ]);
  const pausas = pzq.data || [];
  const { data: apoios } = await sb.from("os_apoios").select("*").eq("os_id", id).order("id"); S.apoiosOS = apoios || [];
  // material do carro já lançado no sistema (só quem pode marcar enxerga)
  S.matLanOS = new Map();
  if (podeVerTudo() && (at.data || []).some((a) => a.materiais_carro?.length)) { const { data: ml } = await sb.from("materiais_lancados").select("*").eq("os_id", id); (ml || []).forEach((x) => S.matLanOS.set(`${String(x.codigo).toUpperCase()}|${x.unidade}|${x.controle || ""}`, x)); }
  if (os.error) { alvo.innerHTML = `<div class="det"><p class="err">${esc(errMsg(os.error))}</p></div>`; return; }
  alvo.innerHTML = (alvo.id === "pd" ? `<div class="det-bar"><span class="os-id">${osId(id)}</span><button class="icon-btn" data-fechar-det aria-label="Fechar detalhe" title="Fechar (Esc)">${ic("x")}</button></div>` : "")
    + detalheHTML(os.data, hist.data, at.data, lead.data, pausas);
  alvo.onclick = (e) => {
    if (e.target.closest("[data-fechar-det]")) return fecharDetalhe();
    const a = e.target.closest("[data-acao]"); if (a) executar(a.dataset.acao, id, a); };
  $$("[data-mat-os]", alvo).forEach((cb) => (cb.onchange = async () => { const atd = (at.data || []).find((x) => x.id === +cb.dataset.matAt); if (!atd) return; cb.disabled = true;
    const itens = atd.materiais_carro.map((m) => ({ os_id: id, codigo: m.codigo, unidade: m.unidade, controle: m.controle || "" }));
    try { await rpc("marcar_material_lancado", { p_itens: itens, p_lancado: cb.checked }); toast(cb.checked ? `${osId(id)}: material marcado como lançado.` : `${osId(id)}: marcação desfeita.`); if (S.matPainel) S.matPainel.sujo = true; abrirOS(id); }
    catch (e) { cb.checked = !cb.checked; cb.disabled = false; toast(errMsg(e), true); } }));
  $$(".tabs button", alvo).forEach((b) => (b.onclick = () => {
    $$(".tabs button", alvo).forEach((x) => x.setAttribute("aria-selected", x === b));
    $$("[data-tab]", alvo).forEach((p) => (p.hidden = p.dataset.tab !== b.dataset.t));
  }));
}
function fecharDetalhe() {
  S.sel = null; $$(".os.sel").forEach((x) => x.classList.remove("sel"));
  if ($("#pd")) $("#pd").innerHTML = vazioDetalhe();
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$(".sheet-wrap")) { if ($(".page")) $("#voltar")?.click(); else if (S.sel) fecharDetalhe(); } });
function proximoPasso(o) {
  const b = (a, rot, cls, i) => `<button class="btn ${cls}" data-acao="${a}">${i ? ic(i) : ""}${rot}</button>`;
  const box = (tom, icone, tit, txt, botoes, sticky = true) => `<div class="next tone${sticky ? " sticky" : ""}" style="--tc:${tom}">
    <div class="next-h">${ic(icone)}${tit}</div><p>${txt}</p><div class="row">${botoes}</div></div>`;
  if (ehPredial(o)) return box("#8B6F47", "home", "Com o serviço predial", `Encaminhada ao serviço predial${o.predial_obs ? ` (<b>${esc(o.predial_obs)}</b>)` : ""}. O pedreiro não usa o app: quando ficar pronto, ${podeConcluirPredial(o) ? "confirme aqui o que foi feito." : "o técnico que abriu ou o gestor confirma."}`,
    (podeConcluirPredial(o) ? b("concluir-predial", "Confirmar serviço concluído", "btn-primary", "check") : "") + (tem("gestor") ? b("direcionar", "Redirecionar", "", "send") : ""));
  { const meu = (S.apoiosOS || []).find((x) => x.os_id === o.id && x.usuario_id === S.eu.id && !x.fim);
    if (meu) return box("#2F6BD9", "tool", `Você está apoiando esta OS desde ${fmtDH(meu.inicio)}`, `O responsável é ${esc(nomeU(o.manutentor_id))}. Suas horas de apoio contam até você encerrar, até a OS ser finalizada ou até você iniciar a sua própria OS (o que vier primeiro).`,
      b("encerrar-apoio", "Encerrar meu apoio", "btn-primary", "check")); }
  if (tem("gestor") && ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status))
    return box("var(--s-aberta)", "send", o.status === "PENDENTE DE ATENDIMENTO" ? "Voltou para você: direcione de novo ou cancele" : "Precisa de direcionamento",
      o.status === "PENDENTE DE ATENDIMENTO" ? "Defina quem vai atender. Se a OS não faz mais sentido (duplicada, já resolvida, aberta por engano), cancele justificando." : "Defina a classificação e escolha quem vai atender. Se a OS não deve ser atendida (duplicada, já resolvida, aberta por engano), cancele justificando.",
      b("cancelar", "Cancelar OS", "btn-canc-forte", "x") + b("direcionar", "Classificar e direcionar", "btn-primary", "send"));
  if (tem("manutentor") && o.manutentor_id === S.eu.id && o.status === "DIRECIONADA")
    return box("var(--s-direcionada)", "tool", "Direcionada para você", "Ao sair para atender, toque em Iniciar e diga se está indo até o local, indo buscar material ou se já vai começar o serviço. Se não puder atender, recuse explicando o motivo.",
      b("recusar", "Recusar", "btn-danger") + b("iniciar", "Iniciar atendimento", "btn-primary", "play"));
  if (tem("manutentor") && o.manutentor_id === S.eu.id && o.status === "EM ATENDIMENTO" && o.pausada_em && ehEtapa(o.pausa_motivo))
    return box("#2F6BD9", MOTIVOS[o.pausa_motivo].i, `${MOTIVOS[o.pausa_motivo].etapa} · há ${fmtMin(pausaMin(o))}`, o.pausa_motivo === "DESLOCAMENTO" ? "O deslocamento conta como trabalho, mas não como tempo de serviço. Chegou ao local? Toque abaixo para começar o serviço." : "A ida ao almoxarifado conta como trabalho, mas não como tempo de serviço. Voltou? Toque abaixo para continuar.",
      b("retomar", MOTIVOS[o.pausa_motivo].volta, "btn-primary", "play"));
  if (tem("manutentor") && o.manutentor_id === S.eu.id && o.status === "EM ATENDIMENTO" && o.pausada_em)
    return box("#6A6E75", "pause", `Pausado · ${MOTIVOS[o.pausa_motivo].rot} · há ${fmtMin(pausaMin(o))}`, "O tempo da pausa não conta como execução. Retome quando voltar ao serviço.",
      b("retomar", "Retomar atendimento", "btn-primary", "play"));
  if (tem("manutentor") && o.manutentor_id === S.eu.id && o.status === "EM ATENDIMENTO")
    return box("var(--s-atendimento)", "flag", `Executando o serviço · atendimento iniciado há ${idade(o.iniciada_em)}`, "Precisa ir ao almoxarifado? Toque em Material. Vai almoçar ou parar? Pause. Ao terminar, finalize descrevendo o que foi feito.",
      b("material", "Material", "", "box") + b("pausar", "Pausar", "", "pause") + b("finalizar", "Finalizar atendimento", "btn-primary", "flag"));
  if ((tem("tecnico") || tem("gestor")) && o.solicitante_id === S.eu.id && o.status === "AGUARDANDO CONFIRMAÇÃO")
    return box("var(--s-aguardando)", "checkc", "O manutentor finalizou", "Confira no local e confirme se o serviço foi resolvido.",
      b("naoresolvido", "Não resolvido", "btn-danger") + b("confirmar", "Confirmar: resolvido", "btn-primary", "check"));
  const info = {
    "ABERTA": "Aguardando o gestor classificar e direcionar.",
    "DIRECIONADA": `Com ${nomeU(o.manutentor_id)}, aguardando início.`,
    "EM ATENDIMENTO": o.pausada_em ? `${nomeU(o.manutentor_id)} pausou o atendimento: ${MOTIVOS[o.pausa_motivo].rot.toLowerCase()} (há ${fmtMin(pausaMin(o))}).` : `${nomeU(o.manutentor_id)} está atendendo há ${idade(o.iniciada_em)}.`,
    "AGUARDANDO CONFIRMAÇÃO": `Aguardando ${nomeU(o.solicitante_id)} confirmar.`,
    "PENDENTE DE ATENDIMENTO": "Voltou para o gestor direcionar novamente.",
    "CONCLUÍDA": `Concluída em ${fmtDH(o.confirmada_em)}.`,
    "CANCELADA": `Cancelada por ${esc(nomeU(o.cancelada_por))} em ${fmtDH(o.cancelada_em)}: <b>${esc(MOTIVO_CANC[o.cancel_motivo] || "")}</b>${o.cancel_detalhe ? ` — ${esc(o.cancel_detalhe)}` : ""}. Não entra nas estatísticas.`,
  }[o.status];
  const alt = (tem("gerente") || tem("admin")) && o.prioridade && !["CONCLUÍDA", "CANCELADA"].includes(o.status) ? `<div class="row">${b("classificar", "Alterar classificação", "btn-sm")}</div>` : "";
  return `<div class="next"><div class="next-h">${ic(o.pausada_em ? "pause" : STATUS[o.status].i)}${o.pausada_em ? "Pausada" : STATUS[o.status].rot}</div><p${alt ? "" : ' style="margin-bottom:0"'}>${info}</p>${alt}</div>`;
}
// caixinha "lançado no sistema" do material do carro, dentro da OS (admin, gestor e gerente)
function matLanBox(o, a) {
  if (!podeVerTudo() || !a.materiais_carro?.length) return "";
  const its = a.materiais_carro, lan = S.matLanOS || new Map(), ks = its.map((m) => `${String(m.codigo).toUpperCase()}|${m.unidade}|${m.controle || ""}`), n = ks.filter((k) => lan.has(k)).length, ok = n === ks.length;
  const ult = ks.map((k) => lan.get(k)).filter(Boolean).sort((x, y) => new Date(y.lancado_em) - new Date(x.lancado_em))[0];
  return `<label class="mat-lan${ok ? " ok" : ""}"><span class="ckb"><input type="checkbox" data-mat-os="${o.id}" data-mat-at="${a.id}" ${ok ? "checked" : ""}><span></span></span>
    <span><b>${ok ? "Lançado no sistema" : n ? `Lançado em parte (${n} de ${ks.length} itens)` : "Marcar como lançado no sistema"}</b><small>${ok ? `por ${esc(nomeU(ult?.lancado_por))} em ${fmtDH(ult?.lancado_em)}` : "dá baixa de todos os itens deste atendimento"}</small></span></label>`;
}
function detalheHTML(o, hist, at, lead, pausas = []) {
  const T = ["ABERTA", "DIRECIONADA", "EM ATENDIMENTO", "AGUARDANDO CONFIRMAÇÃO", "CONCLUÍDA"], TR = ["Aberta", "Direcionada", "Atendimento", "Confirmação", "Concluída"];
  const quando = [o.aberta_em, o.direcionada_em, o.iniciada_em, o.finalizada_em, o.confirmada_em];
  const pos = o.status === "CANCELADA" ? 0 : T.indexOf(o.status), pend = o.status === "PENDENTE DE ATENDIMENTO";
  const steps = T.map((_, i) => `<div class="${pend ? (i === 0 ? "on" : i === 1 ? "bad" : "") : i <= pos ? "on" : ""}"><i></i>${TR[i]}${quando[i] && (pend ? i === 0 : i <= pos) ? `<small>${fmtDH(quando[i])}</small>` : ""}</div>`).join("");
  const ult = [...hist].reverse().find((h) => h.status === "PENDENTE DE ATENDIMENTO");
  const RES = { CONFIRMADO: ["ok", "Resolvido"], NAO_RESOLVIDO: ["bad", "Não resolvido"], RECUSADO: ["bad", "Recusada"], DEVOLVIDO: ["", "Devolvida pelo administrador"] };
  const ciclos = [...at].reverse().map((a) => `<div class="cycle">
    <div class="cycle-h">${av(a.manutentor_id, "sm")}<b>${esc(nomeU(a.manutentor_id))}</b><small>Atendimento ${a.ciclo}</small>${a.resultado ? `<span class="tag ${RES[a.resultado][0]}">${RES[a.resultado][1]}</span>` : a.finalizada_em ? `<span class="tag">Aguardando técnico</span>` : `<span class="tag">Em curso</span>`}</div>
    <small>Direcionada ${fmtDH(a.direcionada_em)}${a.iniciada_em ? ` · início ${fmtDH(a.iniciada_em)}` : ""}${a.finalizada_em ? ` · término ${fmtDH(a.finalizada_em)}` : ""}</small>
    ${(S.apoiosOS || []).filter((x) => x.atendimento_id === a.id).map((x) => `<div class="aj-linha">${ic("tool")}<span>Líder de apoio: <b>${esc(nomeU(x.usuario_id))}</b> · ${fmtDH(x.inicio)} → ${x.fim ? fmtDH(x.fim) : "apoiando agora"}</span></div>`).join("")}
    ${a.ajudantes?.length ? `<div class="aj-linha">${ic("users")}<span>Ajudantes: <b>${esc(a.ajudantes.map(nomeAj).join(", "))}</b></span></div>` : ""}
    ${(() => { const pz = pausas.filter((p) => p.atendimento_id === a.id); if (!pz.length) return "";
      const dur = (p) => ((p.fim ? new Date(p.fim) : new Date()) - new Date(p.inicio)) / 6e4, soma = (f) => pz.filter(f).reduce((s2, p) => s2 + dur(p), 0);
      const tot = soma(() => true), des = soma((p) => p.motivo === "DESLOCAMENTO"), mat = soma((p) => p.motivo === "MATERIAL"), par = tot - des - mat;
      const bruto = a.finalizada_em ? (new Date(a.finalizada_em) - new Date(a.iniciada_em)) / 6e4 : null;
      return `<div class="kv"><b>${[bruto != null ? `Serviço ${fmtMin(bruto - tot)}` : "", des ? `Deslocamento ${fmtMin(des)}` : "", mat ? `Material ${fmtMin(mat)}` : "", par ? `Pausas ${fmtMin(par)}` : ""].filter(Boolean).join(" · ")}</b>
        <ul class="mats">${pz.map((p) => `<li><span>${ic(MOTIVOS[p.motivo].i)} ${MOTIVOS[p.motivo].rot}${p.detalhe ? `<small class="muted">${esc(p.detalhe)}</small>` : ""}</span><b>${p.fim ? fmtMin((new Date(p.fim) - new Date(p.inicio)) / 6e4) : ehEtapa(p.motivo) ? "agora" : "em pausa"}</b></li>`).join("")}</ul></div>`; })()}
    ${a.motivo_recusa ? `<div class="kv"><b>Motivo da recusa</b><p>${esc(a.motivo_recusa)}</p></div>` : ""}
    ${a.servico_realizado ? `<div class="kv"><b>O que foi feito</b><p>${esc(a.servico_realizado)}</p></div>` : ""}
    ${a.finalizada_em ? `<div class="kv"><b>Material do estoque do carro${a.materiais_carro?.[0]?.almoxarifado ? ` · carro ${a.materiais_carro[0].almoxarifado}` : ""}</b>${a.materiais_carro?.length ? `<ul class="mats">${a.materiais_carro.map((m) => `<li><span>${esc(m.material)}<small class="muted mono">${esc(m.codigo)}${m.controle ? ` · ${esc(m.controle)}` : ""}</small></span><b>${m.quantidade} ${esc(m.unidade)}</b></li>`).join("")}</ul>${matLanBox(o, a)}` : `<p class="muted">Não usou</p>`}</div>` : ""}
  </div>`).join("");
  const EVI = { "OS aberta": "inbox", "Direcionada": "send", "Redirecionada após pendência": "send", "Atendimento iniciado": "play", "Atendimento finalizado": "flag",
    "Serviço confirmado pelo técnico": "checkc", "Técnico informou que não foi resolvido": "undo", "Recusada pelo manutentor": "undo", "Classificação alterada": "alert", "Atendimento pausado": "pause", "Atendimento retomado": "play" };
  const urgD = ["EMERGENCIA", "ALTA"].includes(o.prioridade);
  const quemDe = (st) => (["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(st) ? ["gestor", null] : st === "AGUARDANDO CONFIRMAÇÃO" ? ["tec", o.solicitante_id] : ["manut", o.manutentor_id]);
  const linha = hist.map((h, i) => { let dur = "";
    if (i) { const ant = hist[i - 1], [papel, uid] = quemDe(ant.status), real = (new Date(h.em) - new Date(ant.em)) / 6e4;
      const min = ant.status === "EM ATENDIMENTO" || urgD ? real : minUteis(uid, ant.em, h.em);
      if (min >= 1) dur = `<span class="tl-dur" style="--rc:${RESP[papel][2]}">+${fmtMin(min)} com o ${RESP[papel][0].toLowerCase()}</span>`; }
    return `<li style="--sc:${STATUS[h.status].c}"><span class="tdot">${ic(EVI[h.evento] || "clock")}</span><div>${dur}<b>${esc(h.evento)}</b>${h.detalhe ? `<p>${esc(h.detalhe)}</p>` : ""}<small>${fmtDH(h.em)} · ${esc(nomeU(h.usuario_id))}</small></div></li>`; }).join("");
  const rr = temposResp(o, at, pausas), aberta = !["CONCLUÍDA", "CANCELADA"].includes(o.status);
  const blocoResp = `<div class="rsp-os"><div class="rsp-os-h"><b>Tempo com cada responsável</b><small>${aberta ? "até agora · " : ""}${urgD ? "tempo corrido (Emergência/Alta)" : "horas úteis do expediente de cada um"}</small></div>
    <div class="rsp-os-g">${["gestor", "manut", "tec"].map((k) => `<div style="--rc:${RESP[k][2]}"><small>${RESP[k][0]}</small><b>${fmtMin(rr[k])}</b><span>${RESP[k][1]}</span></div>`).join("")}</div>
    ${rr.manut ? `<div class="rsp-os-m">${RESP_M.filter(([k2]) => rr[k2] >= 1).map(([k2, r2, c]) => `<span><i style="background:${c}"></i>${r2} <b>${fmtMin(rr[k2])}</b></span>`).join("")}</div>` : ""}
    <div class="rsp-os-t">Total: <b>${fmtMin(rr.total)}</b></div></div>`;
  const grid = [["Granja", esc(nomeN(o.nucleo_id))], ["Local", local(o.galpoes)], ["Equipamento", esc(o.equipamento || "—")],
    ["Solicitante", esc(nomeU(o.solicitante_id))], ["Aberta em", fmtDH(o.aberta_em)], o.predial ? ["Executor", `Serviço predial${o.predial_obs ? ` · ${esc(o.predial_obs)}` : ""}`] : ["Manutentor", esc(nomeU(o.manutentor_id))]];
  return `<div class="det">
    <div class="det-head"><span class="os-id">${osId(o.id)}</span>${(o.status === "CANCELADA" ? "" : sev(o.prioridade))}${stTag(o.status, o)}</div>
    <h2>${esc(o.descricao)}</h2>
    <div class="steps">${steps}</div>
    ${pend && ult ? `<div class="pend-box">${ic("undo")}<div><b>${esc(ult.evento)}</b>${ult.detalhe ? `<p>“${esc(ult.detalhe)}”</p>` : ""}</div></div>` : ""}
    <dl class="det-grid">${grid.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    ${proximoPasso(o)}${podeCancelar(o) && !(tem("gestor") && ["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status)) ? `<div class="canc-row"><button class="btn btn-sm btn-canc" data-acao="cancelar">${ic("x")}Cancelar esta OS</button></div>` : ""}
    ${blocoResp}
    <div class="tabs" role="tablist"><button data-t="at" aria-selected="true">Atendimentos (${at.length})</button><button data-t="hist" aria-selected="false">Linha do tempo</button>${lead ? `<button data-t="lead" aria-selected="false">Tempos</button>` : ""}</div>
    <div data-tab="at">${ciclos || `<div class="zero">Ainda não foi direcionada.</div>`}</div>
    <div data-tab="hist" hidden><ul class="timeline">${linha}</ul></div>
    ${lead ? `<div data-tab="lead" hidden><div class="lead-strip">
      <div><b>${fmtMin(lead.min_abertura_direcionamento)}</b><small>Até direcionar</small></div><div><b>${fmtMin(lead.min_espera_inicio)}</b><small>Espera p/ iniciar</small></div>
      <div><b>${fmtMin(lead.min_execucao)}</b><small>Serviço (execução)${(() => { const d = (m) => pausas.filter((p) => p.motivo === m).reduce((s2, p) => s2 + ((p.fim ? new Date(p.fim) : new Date()) - new Date(p.inicio)) / 6e4, 0); const des = d("DESLOCAMENTO"), mat = d("MATERIAL"); return (des ? ` · ${fmtMin(des)} deslocamento` : "") + (mat ? ` · ${fmtMin(mat)} material` : ""); })()}</small></div><div><b>${fmtMin(lead.min_lead_total)}</b><small>Lead total</small></div></div></div>` : ""}
  </div>`;
}

/* ---------------- ações ---------------- */
async function executar(acao, id, btn) {
  const { data: o, error } = await sb.from("ordens_servico").select("*").eq("id", id).single();
  if (error) return toast(errMsg(error), true);
  const resumo = [["OS", `<span class="mono">${osId(o.id)}</span>`], ["Serviço", esc(o.descricao)], ["Onde", `${esc(nomeN(o.nucleo_id))} · ${local(o.galpoes)}`]];
  const fim = (titulo, texto, linhas) => { fecharPagina(); S.avisos = null; recarregar(); sucesso({ titulo, texto, linhas,
    primario: { rot: "Concluir", fn: () => {} }, secundario: { rot: "Ver a OS", fn: () => abrirOS(o.id) } }); };
  if (acao === "iniciar") return folhaIniciar(o);
  if (acao === "cancelar") return folhaCancelar(o);
  if (acao === "concluir-predial") return folhaConcluirPredial(o);
  if (acao === "encerrar-apoio") return busy(btn, async () => { await rpc("encerrar_apoio", { p_os: id }); toast("Apoio encerrado. As suas horas de apoio pararam de contar."); recarregar(); abrirOS(id); });
  if (acao === "material") return busy(btn, async () => { await rpc("pausar_atendimento", { p_os: id, p_motivo: "MATERIAL", p_detalhe: "" });
    toast("Buscando material. Ao voltar, toque em “Voltei · continuar serviço”."); recarregar(); if (isMob()) abrirOS(id); });
  if (acao === "retomar") return busy(btn, async () => { const r = await rpc("retomar_atendimento", { p_os: id });
    if (ehEtapa(o.pausa_motivo)) { toast(o.pausa_motivo === "DESLOCAMENTO" ? `Serviço iniciado. Deslocamento: ${fmtMin(r.minutos)}.` : `Serviço retomado. Tempo buscando material: ${fmtMin(r.minutos)}.`); recarregar(); if (isMob()) abrirOS(id); return; }
    const exc = o.pausa_motivo === "ALMOCO" ? r.minutos - (S.jornada?.almoco_max_min || 120) : 0;
    toast(exc > 0 ? `Retomado. O almoço passou ${fmtMin(exc)} do padrão de ${fmtMin(S.jornada?.almoco_max_min || 120)} e ficará registrado.` : `Atendimento retomado após ${fmtMin(r.minutos)} de pausa.${r.pausou ? ` ${osId(r.pausou)} foi pausada.` : ""}`, exc > 0);
    recarregar(); if (isMob()) abrirOS(id); });
  if (acao === "pausar") return folhaPausa(o);
  if (acao === "confirmar") return busy(btn, async () => { await rpc("confirmar_os", { p_os: id, p_resolvido: true }); fim(`${osId(id)} concluída`, "Obrigado por confirmar. O atendimento foi encerrado.", resumo); });
  if (acao === "direcionar") return folhaDirecionar(o, fim);
  if (acao === "recusar") return folhaTexto(o, { titulo: "Recusar OS", sub: "A OS volta para o gestor com o seu motivo.", campo: "Motivo da recusa", ph: "Ex.: precisa de eletricista terceirizado; falta a peça no estoque",
    min: 10, botao: "Enviar recusa", perigo: true, ok: async (t) => { await rpc("recusar_os", { p_os: id, p_motivo: t }); fim("Recusa enviada ao gestor", "A OS voltou para o gestor de manutenção direcionar de novo.", [["Motivo", esc(t)], ...resumo]); } });
  if (acao === "naoresolvido") return folhaTexto(o, { titulo: "Não foi resolvido", sub: "A OS volta para o gestor direcionar um novo atendimento.", campo: "O que ainda falta?", ph: "Ex.: continua vazando na junção da linha 3",
    min: 0, botao: "Devolver para o gestor", perigo: true, ok: async (t) => { await rpc("confirmar_os", { p_os: id, p_resolvido: false, p_observacao: t }); fim(`${osId(id)} devolvida`, "O gestor vai direcionar um novo atendimento.", resumo); } });
  if (acao === "finalizar") return folhaFinalizar(o, fim);
  if (acao === "classificar") return folhaClassificar(o);
}
function fecharPagina() { $(".page")?.remove(); if (!$(".sheet-wrap")) document.body.style.overflow = ""; }
const prioOpts = (sel = "") => `<div class="prio-opts" id="prios">${Object.entries(PRIO).map(([k, v]) =>
  `<button type="button" class="prio-opt" style="--pc:${PCOR[k]}" data-p="${k}" aria-checked="${k === sel}"><b>${v.rot}</b><small>${v.desc}</small></button>`).join("")}</div>`;
function marcar(el, sel) { el.onclick = (e) => { const b = e.target.closest(sel); if (!b) return; $$(sel, el).forEach((x) => x.setAttribute("aria-checked", x === b)); }; }

async function folhaDirecionar(o, fim) {
  const { data: fila } = await sb.from("ordens_servico").select("manutentor_id,status,predial").in("status", ["DIRECIONADA", "EM ATENDIMENTO"]).range(0, 999);
  const mnts = Object.values(S.usuarios).filter((u) => u.ativo && u.perfis.includes("manutentor"));
  folha({
    titulo: "Classificar e direcionar", sub: `${osId(o.id)} · ${esc(o.descricao)}`,
    corpo: `<div class="label">Classificação</div>${prioOpts(o.prioridade || "")}
      <div class="label">Manutentor <span class="muted" style="font-weight:400">— carga atual entre parênteses</span></div>
      <div class="people" id="pessoas">${mnts.map((u) => { const n = fila.filter((f) => f.manutentor_id === u.id).length;
        return `<button type="button" class="person" data-u="${u.id}" aria-checked="false">${av(u.id)}<span><b>${esc(u.nome)}</b><small>Manutentor</small></span><span class="load"><b>${n}</b>na fila</span></button>`; }).join("")}
        <button type="button" class="person predial" data-u="PREDIAL" aria-checked="false"><span class="av-pred">${ic("home")}</span><span><b>Serviço predial</b><small>Pedreiro · sem app: o técnico ou o gestor confirma a conclusão</small></span><span class="load"><b>${fila.filter((f) => f.predial && f.status === "DIRECIONADA").length}</b>em aberto</span></button></div>
      <label class="field" id="predObsF" hidden style="margin-top:10px"><span>Quem vai fazer? <em>(opcional)</em></span><input class="input" id="predObs" maxlength="80" placeholder="Ex.: Pedreiro Zé, Empreiteira Silva"></label>
      <div id="eqBox">
      <div class="label" style="margin-top:14px">Equipe de apoio <span class="muted" style="font-weight:400">— opcional; o líder confirma ao iniciar</span></div>
      <div class="sub-label">Outro líder (manutentor)</div><div id="apBox"><div class="muted" style="font-size:13px">Escolha o manutentor responsável primeiro.</div></div>
      <div class="sub-label">Ajudantes</div>${chipsAjudantes([])}${NOTA_APOIO}</div>
      <p class="err" id="erroD"></p>`,
    rodape: `${podeCancelar(o) ? `<button class="btn btn-canc-forte rod-esq" id="cancD">${ic("x")}Cancelar OS</button>` : ""}<button class="btn" data-fechar>Voltar</button><button class="btn btn-primary" id="okD">${ic("send")}Direcionar</button>`,
    aoAbrir: (el, fechar) => {
      if ($("#cancD", el)) $("#cancD", el).onclick = () => { fechar(); setTimeout(() => folhaCancelar(o), 220); };
      marcar($("#prios", el), ".prio-opt"); marcar($("#pessoas", el), ".person"); ligarChips(el);
      let ocup = {}; ocupacaoAgora().then((x) => (ocup = x));
      $("#pessoas", el).addEventListener("click", () => setTimeout(() => { const u = $(".person[aria-checked=true]", el)?.dataset.u; if (!u) return;
        $("#predObsF", el).hidden = u !== "PREDIAL"; $("#eqBox", el).hidden = u === "PREDIAL"; if (u === "PREDIAL") return;
        $("#apBox", el).innerHTML = chipsApoio(lerApoio(el).filter((x) => x !== u), [u], ocup); ligarApoio(el); }));
      $("#okD", el).onclick = (e) => {
        const p = $(".prio-opt[aria-checked=true]", el)?.dataset.p, u = $(".person[aria-checked=true]", el)?.dataset.u;
        if (!p) return ($("#erroD", el).textContent = "Escolha a classificação.");
        if (!u) return ($("#erroD", el).textContent = "Escolha o manutentor ou o serviço predial.");
        if (u === "PREDIAL") { const obs = $("#predObs", el).value.trim();
          return busy(e.currentTarget, async () => { await rpc("direcionar_os", { p_os: o.id, p_manutentor: null, p_prioridade: p, p_predial: true, p_predial_obs: obs || null }); fechar();
            fim(`${osId(o.id)} encaminhada ao serviço predial`, "Quando ficar pronto, o técnico que abriu ou você confirma a conclusão no app.", [["Executor", `Serviço predial${obs ? ` · ${esc(obs)}` : ""}`], ["Classificação", sev(p)], ["Serviço", esc(o.descricao)]]); }); }
        const aj = lerChips(el), ap = lerApoio(el);
        busy(e.currentTarget, async () => { await rpc("direcionar_os", { p_os: o.id, p_manutentor: u, p_prioridade: p, ...(aj.length ? { p_ajudantes: aj } : {}), ...(ap.length ? { p_apoio: ap } : {}) }); fechar();
          fim(`${osId(o.id)} direcionada`, `${esc(nomeU(u))} já vê esta OS na fila.`, [["Manutentor", esc(nomeU(u))], ...(ap.length ? [["Líder de apoio", esc(ap.map(nomeU).join(", "))]] : []), ...(aj.length ? [["Ajudantes", esc(aj.map(nomeAj).join(", "))]] : []), ["Classificação", sev(p)], ["Serviço", esc(o.descricao)]]); });
      };
    },
  });
}
function folhaTexto(o, { titulo, sub, campo, ph, min, botao, perigo, ok }) {
  folha({
    titulo, sub,
    corpo: `<label class="field"><span>${campo}${min ? "" : " <em>(opcional)</em>"}</span><textarea class="input" id="txt" placeholder="${esc(ph)}" maxlength="1000"></textarea></label><p class="err" id="erroT"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn ${perigo ? "btn-brand" : "btn-primary"}" id="okT">${botao}</button>`,
    aoAbrir: (el, fechar) => {
      $("#txt", el).focus();
      $("#okT", el).onclick = (e) => {
        const t = $("#txt", el).value.trim();
        if (t.length < min) return ($("#erroT", el).textContent = `Explique com pelo menos ${min} caracteres.`);
        busy(e.currentTarget, async () => { await ok(t); fechar(); });
      };
    },
  });
}
function folhaFinalizar(o, fim) {
  const linha = () => `<div class="mat">
    <label class="a-cod">Código<input class="input m-cod" placeholder="10452"></label>
    <label class="a-nome">Produto<input class="input m-nome" placeholder="Abraçadeira de nylon 20cm"></label>
    <label class="a-ctrl">Controle <span class="muted">(se houver)</span><input class="input m-ctrl" placeholder="Opcional"></label>
    <label class="a-qtd">Qtd<input class="input m-qtd" type="number" inputmode="decimal" min="0" step="any"></label>
    <label class="a-un">Unid.<select class="input m-un">${UNIDADES.map((u) => `<option>${u}</option>`).join("")}</select></label>
    <button type="button" class="rm" aria-label="Remover">${ic("x")}</button></div>`;
  folha({
    titulo: "Finalizar atendimento", sub: `${osId(o.id)} · ${esc(o.descricao)}`, tam: "lg",
    corpo: `<label class="field"><span>O que foi feito</span><textarea class="input" id="serv" maxlength="2000" placeholder="Ex.: troquei a vedação do registro da linha 3 e testei a pressão"></textarea></label>
      <div class="label">Material do estoque do carro</div>
      <div class="choice" id="usou"><button type="button" data-v="nao" aria-pressed="false">Não usei</button><button type="button" data-v="sim" aria-pressed="false">Usei material do carro</button></div>
      <div class="note"><b>Só o que saiu do seu carro.</b> Material retirado do almoxarifado já tem o custo lançado automaticamente e não deve ser registrado aqui.</div>
      <div id="blocoCarro" hidden><div class="label">De qual carro saiu o material? <span class="obrig">obrigatório</span></div>
        <div class="carros" id="carros">${(S.carros || []).map((c) => `<button type="button" data-c="${c.codigo}" aria-pressed="false"><small>Almox.</small>${c.codigo}</button>`).join("")}</div></div>
      <div id="mats" hidden></div><button type="button" class="btn btn-sm" id="addM" hidden>${ic("plus")}Adicionar produto</button>
      <p class="err" id="erroF"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okF">${ic("flag")}Finalizar</button>`,
    aoAbrir: (el, fechar) => {
      let usou = null;
      $("#usou", el).onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; usou = b.dataset.v;
        $$("#usou button", el).forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#mats", el).hidden = $("#addM", el).hidden = $("#blocoCarro", el).hidden = usou !== "sim";
        if (usou === "sim" && !$("#mats", el).children.length) $("#mats", el).insertAdjacentHTML("beforeend", linha()); };
      let carro = null;
      $("#carros", el).onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; carro = +b.dataset.c;
        $$("#carros button", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#erroF", el).textContent = ""; };
      $("#addM", el).onclick = () => $("#mats", el).insertAdjacentHTML("beforeend", linha());
      $("#mats", el).onclick = (e) => { if (e.target.closest(".rm")) e.target.closest(".mat").remove(); };
      $("#okF", el).onclick = (e) => {
        const err = (t) => ($("#erroF", el).textContent = t), serv = $("#serv", el).value.trim();
        if (serv.length < 10) return err("Descreva o que foi feito (mínimo 10 caracteres).");
        if (!usou) return err("Informe se usou material do estoque do carro.");
        const mats = usou === "nao" ? [] : $$(".mat", el).map((m) => ({ codigo: $(".m-cod", m).value.trim(), material: $(".m-nome", m).value.trim(),
          controle: $(".m-ctrl", m).value.trim() || null, quantidade: +$(".m-qtd", m).value, unidade: $(".m-un", m).value })).filter((m) => m.codigo || m.material || m.quantidade);
        if (usou === "sim" && !mats.length) return err("Adicione pelo menos um produto ou marque \"Não usei\".");
        if (mats.some((m) => !m.codigo || !m.material || !(m.quantidade > 0))) return err("Preencha código, produto e quantidade de cada item.");
        if (mats.length && !carro) { $("#blocoCarro", el).scrollIntoView({ behavior: "smooth", block: "center" }); return err("Selecione o código do carro de onde saiu o material."); }
        busy(e.currentTarget, async () => { await rpc("finalizar_atendimento", { p_os: o.id, p_servico: serv, p_materiais: mats, p_almoxarifado: mats.length ? carro : null }); fechar();
          fim(`Atendimento de ${osId(o.id)} finalizado`, "Enviada para o técnico confirmar se foi resolvido.", [["O que foi feito", esc(serv)], ["Material do carro", mats.length ? `${mats.length} produto(s) · carro ${carro}` : "Não usou"]]); });
      };
    },
  });
}
// Iniciar: o manutentor diz o que está fazendo agora (deslocamento e material contam como trabalho, mas não como serviço)
function folhaIniciar(o) {
  const OP = [["DESLOCAMENTO", "truck", "Estou indo até o local", "Conta como deslocamento até você tocar em “Cheguei”."],
    ["MATERIAL", "box", "Vou buscar material no almoxarifado", "Conta como busca de material até você tocar em “Voltei”."],
    ["", "tool", "Já estou no local: começar o serviço", "Começa direto a contar o tempo de serviço."]];
  folha({
    titulo: "Iniciar atendimento", sub: `${osId(o.id)} · o que você vai fazer agora?`,
    corpo: `<div class="people" id="etapas">${OP.map(([k, i, t, d]) => `<button type="button" class="person" data-e="${k}" aria-checked="false"><span class="avatar" style="background:var(--surface-2);color:var(--ink-2)">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span></button>`).join("")}</div>
      <div class="label" style="margin-top:16px">Quem está com você hoje? <span class="muted" style="font-weight:400">— toque para marcar ou desmarcar</span></div><div class="sub-label">Outro líder (manutentor)</div><div id="apBox"><div class="muted" style="font-size:13px">Carregando…</div></div><div class="sub-label">Ajudantes</div><div id="ajBox"><div class="muted" style="font-size:13px">Carregando…</div></div>
      <p class="muted" style="font-size:12.5px;margin-top:10px">Os ajudantes marcados recebem as mesmas horas deste atendimento. Os horários são gravados sozinhos. Assim o tempo de serviço fica só com o serviço de fato, e o deslocamento e a busca de material ficam separados.</p><p class="err" id="erroI"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okI">${ic("play")}Iniciar</button>`,
    aoAbrir: (el, fechar) => {
      marcar($("#etapas", el), ".person");
      Promise.all([sb.from("os_atendimentos").select("ajudantes,apoio_planejado").eq("os_id", o.id).order("ciclo", { ascending: false }).limit(1), ocupacaoAgora()]).then(([{ data }, ocup]) => {
        $("#ajBox", el).innerHTML = chipsAjudantes(data?.[0]?.ajudantes || []); ligarChips(el);
        $("#apBox", el).innerHTML = chipsApoio(data?.[0]?.apoio_planejado || [], [S.eu.id], ocup); ligarApoio(el); });
      $("#okI", el).onclick = (e) => {
        const sel = $(".person[aria-checked=true]", el); if (!sel) return ($("#erroI", el).textContent = "Escolha uma opção.");
        const etapa = sel.dataset.e || null;
        const aj = $("#ajs", el) ? lerChips(el) : undefined, ap = $("#aps", el) ? lerApoio(el) : undefined;
        busy(e.currentTarget, async () => { const r = await rpc("iniciar_atendimento", { p_os: o.id, p_etapa: etapa, ...(aj ? { p_ajudantes: aj } : {}), ...(ap ? { p_apoio: ap } : {}) }); fechar();
          const msg = etapa === "DESLOCAMENTO" ? "Deslocamento iniciado. Ao chegar, toque em “Cheguei · iniciar serviço”." : etapa === "MATERIAL" ? "Busca de material iniciada. Ao voltar, toque em “Voltei · continuar serviço”." : "Serviço iniciado. Bom trabalho!";
          toast(r?.pausou ? `${msg} ${osId(r.pausou)} foi pausada automaticamente.` : msg); recarregar(); if (isMob()) abrirOS(o.id); });
      };
    },
  });
}
function folhaConcluirPredial(o) {
  folha({ titulo: `Concluir ${osId(o.id)}`, sub: "Serviço predial (pedreiro)",
    corpo: `<p class="muted" style="margin-bottom:12px">Confirme só depois de conferir o serviço pronto. A OS será <b>concluída</b> e ${o.solicitante_id === S.eu.id ? "o gestor" : "o técnico que abriu"} recebe o aviso.</p>
      <label class="field"><span>O que foi feito? <em>(obrigatório)</em></span><textarea class="input" id="prSv" rows="3" maxlength="500" placeholder="Ex.: refeito o reboco da mureta e trocado o piso da entrada"></textarea></label><p class="err" id="erroPr"></p>`,
    rodape: `<button class="btn" data-fechar>Voltar</button><button class="btn btn-primary" id="okPr">${ic("check")}Confirmar e concluir</button>`,
    aoAbrir: (el, fechar) => { $("#okPr", el).onclick = (e) => { const t = $("#prSv", el).value.trim(); if (t.length < 5) return ($("#erroPr", el).textContent = "Descreva o que foi feito (mínimo de 5 caracteres).");
      busy(e.currentTarget, async () => { await rpc("concluir_predial", { p_os: o.id, p_servico: t }); fechar(); fecharPagina(); recarregar(); toast(`${osId(o.id)} concluída. Serviço predial confirmado.`); }); }; } });
}
function folhaCancelar(o) {
  const souTec = !(tem("gestor") || tem("admin"));
  folha({
    titulo: `Cancelar ${osId(o.id)}`, sub: esc(o.descricao).slice(0, 90),
    corpo: `<p class="muted" style="margin-bottom:12px">A OS não é apagada: fica como <b>Cancelada</b> no histórico, com o motivo, e <b>sai das estatísticas</b>. ${souTec ? "O gestor" : "O técnico que abriu"}${o.manutentor_id ? " e o manutentor" : ""} ${o.manutentor_id ? "serão avisados" : "será avisado"}.</p>
      <div class="label">Motivo do cancelamento</div>
      <div class="people" id="cMot">${Object.entries(MOTIVO_CANC).map(([k, r]) => `<button type="button" class="person" data-m="${k}" aria-checked="false"><span><b>${r}</b></span></button>`).join("")}</div>
      <label class="field" id="cRefF" hidden style="margin-top:12px"><span>Qual OS ou preventiva resolveu? <em>(opcional)</em></span><input class="input" id="cRef" placeholder="Ex.: OS-0052" maxlength="20"></label>
      <label class="field" style="margin-top:12px"><span id="cDetR">${souTec ? "Observação <em>(opcional)</em>" : "Justificativa <em>(obrigatório)</em>"}</span><textarea class="input" id="cDet" rows="2" maxlength="300" placeholder="${souTec ? "Explique em poucas palavras" : "Ex.: duplicada da OS-0123, mesmo exaustor do aviário 3"}"></textarea></label>
      <p class="err" id="erroC"></p>`,
    rodape: `<button class="btn" data-fechar>Voltar</button><button class="btn btn-danger" id="okC">${ic("x")}Cancelar OS</button>`,
    aoAbrir: (el, fechar) => {
      let mot = null;
      $("#cMot", el).addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; mot = b.dataset.m;
        $$("#cMot .person", el).forEach((x) => x.setAttribute("aria-checked", x === b)); $("#cRefF", el).hidden = mot !== "RESOLVIDA";
        $("#cDetR", el).innerHTML = mot === "OUTRO" || !souTec ? "Justificativa <em>(obrigatório)</em>" : "Observação <em>(opcional)</em>"; });
      $("#okC", el).onclick = (e) => {
        if (!mot) return ($("#erroC", el).textContent = "Escolha o motivo.");
        const ref = $("#cRef", el).value.trim(), det = $("#cDet", el).value.trim();
        if ((mot === "OUTRO" || !souTec) && det.length < 10) { $("#cDet", el).focus(); return ($("#erroC", el).textContent = "Escreva a justificativa do cancelamento (mínimo de 10 caracteres)."); }
        busy(e.currentTarget, async () => {
          await rpc("cancelar_os", { p_os: o.id, p_motivo: mot, p_detalhe: [ref && `Resolvida em ${ref}`, det].filter(Boolean).join(" · ") || null });
          fechar(); fecharPagina(); recarregar(); toast(`${osId(o.id)} cancelada. ${souTec ? "O gestor foi avisado." : "O técnico foi avisado."}`);
        });
      };
    },
  });
}
function folhaPausa(o) {
  folha({
    titulo: "Pausar atendimento", sub: `${osId(o.id)} · o tempo da pausa não conta como execução`,
    corpo: `<div class="people" id="motivos">${Object.entries(MOTIVOS).filter(([k]) => k !== "OUTRA_OS" && !ehEtapa(k)).map(([k, m]) =>
        `<button type="button" class="person" data-m="${k}" aria-checked="false"><span class="avatar" style="background:var(--surface-2);color:var(--ink-2)">${ic(m.i)}</span><span><b>${m.rot}</b>${m.lim ? `<small>alerta se passar de ${fmtMin(m.lim)}</small>` : ""}</span></button>`).join("")}</div>
      <label class="field" style="margin-top:12px"><span>Detalhe <em id="detOpc">(opcional)</em></span><input class="input" id="pDet" maxlength="120" placeholder="Ex.: disjuntor 3x40A pedido ao almoxarifado"></label>
      <div class="note" id="infoAlmoco" hidden></div>
      <p class="muted" style="font-size:12.5px">O horário de início e de retorno é registrado automaticamente. Para atender outra OS, não precisa pausar: ao iniciar a outra, esta é pausada sozinha.</p><p class="err" id="erroP"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okP">${ic("pause")}Pausar</button>`,
    aoAbrir: (el, fechar) => {
      marcar($("#motivos", el), ".person");
      $("#motivos", el).addEventListener("click", () => { const m = $(".person[aria-checked=true]", el)?.dataset.m; $("#detOpc", el).textContent = m === "OUTRO" ? "(obrigatório)" : "(opcional)";
        const lim = S.jornada?.almoco_max_min || 120, volta = new Date(Date.now() + lim * 6e4).toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
        $("#infoAlmoco", el).hidden = m !== "ALMOCO"; $("#infoAlmoco", el).innerHTML = `<b>Almoço padrão: ${fmtMin(lim)}.</b> Retorno previsto até <b>${volta}</b>. Passando disso, a diferença fica registrada para o administrador.`; });
      $("#okP", el).onclick = (e) => {
        const m = $(".person[aria-checked=true]", el)?.dataset.m, d = $("#pDet", el).value.trim();
        if (!m) return ($("#erroP", el).textContent = "Escolha o motivo da pausa.");
        if (m === "OUTRO" && d.length < 3) return ($("#erroP", el).textContent = "Escreva o motivo.");
        busy(e.currentTarget, async () => { await rpc("pausar_atendimento", { p_os: o.id, p_motivo: m, p_detalhe: d }); fechar();
          toast(`Atendimento pausado: ${MOTIVOS[m].rot.toLowerCase()}.`); recarregar(); if (isMob()) abrirOS(o.id); });
      };
    },
  });
}
function folhaClassificar(o) {
  folha({
    titulo: "Alterar classificação", sub: `${osId(o.id)} · a mudança fica no histórico`, corpo: prioOpts(o.prioridade),
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okC">Salvar</button>`,
    aoAbrir: (el, fechar) => {
      marcar($("#prios", el), ".prio-opt");
      $("#okC", el).onclick = (e) => { const p = $(".prio-opt[aria-checked=true]", el).dataset.p;
        if (p === o.prioridade) return fechar();
        busy(e.currentTarget, async () => { await rpc("alterar_prioridade", { p_os: o.id, p_prioridade: p }); fechar(); toast(`Classificação alterada para ${PRIO[p].rot}.`); abrirOS(o.id); }); };
    },
  });
}

/* ---------------- Nova OS em 3 passos ---------------- */
function novaOS(prev = false) {
  const D = { nuc: null, toda: false, av: new Set(), eq: "", desc: "", mnt: "" };
  let passo = 1, carga = null;
  const f = folha({ titulo: prev ? "Nova OS preventiva" : "Nova ordem de serviço", sub: prev ? "Manutenção programada, sem problema aberto" : "Leva menos de um minuto", tam: "lg full", corpo: "", rodape: `<button class="btn" id="wVolta">Cancelar</button><button class="btn btn-primary" id="wSegue">Continuar</button>` });
  const el = f.el, corpo = $(".sheet-b", el);
  $(".sheet-h", el).insertAdjacentHTML("afterend", `<div class="wiz-prog" id="prog"></div>`);
  function render() {
    $("#prog", el).innerHTML = ["Onde", "O quê", "Revisar"].map((r, i) => `<div class="${i < passo ? "on" : ""}"><i></i>${i + 1}. ${r}</div>`).join("");
    $("#wVolta", el).textContent = passo === 1 ? "Cancelar" : "Voltar";
    $("#wSegue", el).innerHTML = passo === 3 ? `${ic(prev ? "shield" : "send")}${prev ? "Abrir preventiva" : "Abrir OS"}` : "Continuar";
    $("#wSegue", el).className = `btn ${passo === 3 ? "btn-brand" : "btn-primary"}`;
    if (passo === 1) {
      const n = S.nucleoPorId[D.nuc];
      corpo.innerHTML = `<div class="label">Granja</div>
        <div class="farms" id="farms">${S.nucleos.map((x) => `<button type="button" class="farm" data-n="${x.id}" aria-pressed="${x.id === D.nuc}"><b>${esc(x.nome)}</b><small>${x.galpoes.length} aviários</small></button>`).join("")}</div>
        ${n ? `<div class="label" id="lblAv">Aviários <span class="muted" style="font-weight:400">— toque em um ou mais</span></div>
        <div class="aviarios" id="avs"><button type="button" class="all" data-g="" aria-pressed="${D.toda}">Toda a granja</button>${n.galpoes.map((g) => `<button type="button" data-g="${g}" aria-pressed="${D.av.has(g)}">${g}</button>`).join("")}</div>` : ""}
        <p class="err" id="erroW"></p>`;
      $("#farms", el).onclick = (e) => { const b = e.target.closest("[data-n]"); if (!b) return; if (+b.dataset.n !== D.nuc) { D.nuc = +b.dataset.n; D.av.clear(); D.toda = false; } render(); $("#lblAv", el)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
      $("#avs", el)?.addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (!b) return;
        if (b.dataset.g === "") { D.toda = !D.toda; if (D.toda) D.av.clear(); } else { D.toda = false; const g = +b.dataset.g; D.av.has(g) ? D.av.delete(g) : D.av.add(g); }
        $$("#avs button", el).forEach((x) => x.setAttribute("aria-pressed", x.dataset.g === "" ? D.toda : D.av.has(+x.dataset.g))); });
    } else if (passo === 2) {
      corpo.innerHTML = `<div class="label">Local ou equipamento</div>
        <div class="equips" id="eqs">${EQUIP.map(([n, i]) => `<button type="button" class="equip" data-e="${esc(n)}" aria-pressed="${n === D.eq}">${ic(i)}${esc(n)}</button>`).join("")}</div>
        <label class="field" style="margin-top:10px"><span>Outro <em>(se não estiver na lista)</em></span><input class="input" id="eqOutro" maxlength="80" placeholder="Ex.: Balança do silo" value="${EQUIP.some(([n]) => n === D.eq) ? "" : esc(D.eq)}"></label>
        <label class="field"><span>O que precisa ser feito</span><textarea class="input" id="desc" maxlength="2000" placeholder="${prev ? "Ex.: limpeza e revisão dos exaustores; verificar correias e lubrificar." : "Ex.: comedouro da linha 2 não desce ração no fundo do aviário. Se for urgente, explique o motivo."}">${esc(D.desc)}</textarea></label>
        <p class="err" id="erroW"></p>`;
      $("#eqs", el).onclick = (e) => { const b = e.target.closest("[data-e]"); if (!b) return; D.eq = b.dataset.e; $("#eqOutro", el).value = "";
        $$("#eqs .equip", el).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#desc", el).focus(); };
      $("#eqOutro", el).oninput = (e) => { D.eq = e.target.value; $$("#eqs .equip", el).forEach((x) => x.setAttribute("aria-pressed", "false")); };
      $("#desc", el).oninput = (e) => (D.desc = e.target.value);
    } else {
      if (prev && !carga) { carga = {}; sb.from("ordens_servico").select("manutentor_id").in("status", ["DIRECIONADA", "EM ATENDIMENTO"]).then(({ data }) => { (data || []).forEach((x) => (carga[x.manutentor_id] = (carga[x.manutentor_id] || 0) + 1)); if (passo === 3) render(); }); }
      const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor") && u.ativo && !u.excluido_em).sort((a, b) => (carga?.[a.id] || 0) - (carga?.[b.id] || 0) || a.nome.localeCompare(b.nome));
      corpo.innerHTML = `${prev ? `<div class="note" style="margin-bottom:12px"><b>Preventiva:</b> entra na fila do manutentor <b>depois das corretivas</b> e, ao ser finalizada, <b>volta para você conferir</b>.</div>
        <div class="label">Direcionar para <span class="muted" style="font-weight:400">— opcional; quem está com menos OS aparece primeiro</span></div>
        <div class="people" id="pMnt"><button type="button" class="person" data-u="" aria-checked="${!D.mnt}"><span class="avatar" style="background:var(--surface-2);color:var(--ink-2)">${ic("clock")}</span><span><b>Direcionar depois</b><small>Fica em “A direcionar”</small></span></button>
        ${mnts.map((u) => `<button type="button" class="person" data-u="${u.id}" aria-checked="${D.mnt === u.id}">${av(u.id)}<span><b>${esc(u.nome)}</b><small>${carga ? `${carga[u.id] || 0} OS em mãos` : "…"}</small></span></button>`).join("")}
        <button type="button" class="person predial" data-u="PREDIAL" aria-checked="${D.mnt === "PREDIAL"}"><span class="av-pred">${ic("home")}</span><span><b>Serviço predial</b><small>Pedreiro · sem app: você confirma a conclusão</small></span></button></div>
        <label class="field" id="pObsF" ${D.mnt === "PREDIAL" ? "" : "hidden"} style="margin-top:10px"><span>Quem vai fazer? <em>(opcional)</em></span><input class="input" id="pObs" maxlength="80" placeholder="Ex.: Pedreiro Zé, Empreiteira Silva" value="${esc(D.pObs || "")}"></label>` : `<p class="muted" style="margin-bottom:12px">Confira antes de enviar. O gestor de manutenção vai classificar e direcionar.</p>`}
        <dl class="review"><div><dt>Granja</dt><dd>${esc(nomeN(D.nuc))}</dd></div><div><dt>Local</dt><dd>${D.toda ? "Toda a granja" : local([...D.av])}</dd></div>
        <div><dt>Equipamento</dt><dd>${esc(D.eq)}</dd></div><div><dt>O que precisa</dt><dd>${esc(D.desc)}</dd></div></dl>
        <p style="margin-top:10px"><button class="linkish" id="editar">Corrigir alguma coisa</button></p><p class="err" id="erroW"></p>`;
      $("#editar", el).onclick = () => { passo = 1; render(); };
      $("#pMnt", el)?.addEventListener("click", (e) => { const b = e.target.closest("[data-u]"); if (!b) return; D.mnt = b.dataset.u; $$("#pMnt .person", el).forEach((x) => x.setAttribute("aria-checked", x === b));
        const pf = $("#pObsF", el); if (pf) { pf.hidden = D.mnt !== "PREDIAL"; if (!pf.hidden) $("#pObs", el).focus(); } });
      $("#pObs", el)?.addEventListener("input", (e) => (D.pObs = e.target.value));
    }
    corpo.scrollTop = 0;
  }
  $("#wVolta", el).onclick = () => (passo === 1 ? f.fechar() : (passo--, render()));
  $("#wSegue", el).onclick = (e) => {
    const err = (t) => ($("#erroW", el).textContent = t);
    if (passo === 1) { if (!D.nuc) return err("Escolha a granja."); if (!D.toda && !D.av.size) return err("Escolha um ou mais aviários, ou \"Toda a granja\"."); }
    if (passo === 2) { if (D.eq.trim().length < 3) return err("Escolha ou escreva o local/equipamento."); if (D.desc.trim().length < 3) return err("Descreva o que precisa ser feito."); }
    if (passo < 3) { passo++; return render(); }
    busy(e.currentTarget, async () => {
      const pred = prev && D.mnt === "PREDIAL", obs = (D.pObs || "").trim();
      const id = await rpc("abrir_os", { p_nucleo_id: D.nuc, p_galpoes: D.toda ? [] : [...D.av], p_equipamento: D.eq.trim(), p_descricao: D.desc.trim(), ...(prev ? { p_tipo: "PREVENTIVA", p_manutentor: pred ? null : D.mnt || null } : {}) });
      if (pred) await rpc("direcionar_os", { p_os: id, p_manutentor: null, p_prioridade: "BAIXA", p_predial: true, p_predial_obs: obs || null });
      f.fechar(); recarregar();
      if (pred) return sucesso({ titulo: `${osId(id)} preventiva aberta e encaminhada ao serviço predial`, texto: "O pedreiro não usa o app. Quando o serviço ficar pronto, você confirma a conclusão no app.",
        linhas: [["Granja", esc(nomeN(D.nuc))], ["Local", D.toda ? "Toda a granja" : local([...D.av])], ["Executor", `Serviço predial${obs ? ` · ${esc(obs)}` : ""}`]],
        primario: { rot: "Abrir outra preventiva", fn: () => novaOS(prev) }, secundario: { rot: "Ver a OS", fn: () => abrirOS(id) } });
      sucesso({ titulo: `${osId(id)} ${prev ? "preventiva " : ""}aberta com sucesso`, texto: prev ? (D.mnt ? `Direcionada para ${esc(nomeU(D.mnt))}. Entra na fila depois das corretivas e volta para você conferir.` : "Ficou em “A direcionar”. Direcione quando alguém estiver livre.") : "O gestor de manutenção vai classificar e direcionar. Você acompanha tudo em Minhas OS.",
        linhas: [["Granja", esc(nomeN(D.nuc))], ["Local", D.toda ? "Toda a granja" : local([...D.av])], ["Equipamento", esc(D.eq)]],
        primario: { rot: prev ? "Abrir outra preventiva" : "Abrir outra OS", fn: () => novaOS(prev) }, secundario: { rot: "Ver a OS", fn: () => abrirOS(id) } });
    });
  };
  render();
}

/* ---------------- Painel ---------------- */
/* ---------------- gráficos (SVG, sem biblioteca) ---------------- */
function donut(partes, { centro = "", sub = "", tam = 170, esp = 20 } = {}) {
  const p = partes.filter((x) => x.v > 0), tot = p.reduce((a, x) => a + x.v, 0), r = (tam - esp) / 2, cx = tam / 2, circ = 2 * Math.PI * r;
  let off = 0; const gap = p.length > 1 ? 2.5 : 0;
  const arcos = p.map((x) => { const len = (x.v / tot) * circ, el = `<circle r="${r}" cx="${cx}" cy="${cx}" fill="none" style="stroke:${x.c}" stroke-width="${esp}"
      stroke-dasharray="${Math.max(0.01, len - gap)} ${circ}" stroke-dashoffset="${-off}"><title>${x.l}: ${x.v}</title></circle>`; off += len; return el; }).join("");
  return `<div class="donut" style="--t:${tam}px"><svg viewBox="0 0 ${tam} ${tam}"><circle r="${r}" cx="${cx}" cy="${cx}" fill="none" stroke="#F1ECE6" stroke-width="${esp}"/>${arcos}</svg>
    <div class="donut-c"><b>${centro}</b><small>${sub}</small></div></div>`;
}
const legenda = (partes, tot) => `<div class="leg">${partes.map((x) => `<div><i style="background:${x.c}"></i><span>${x.l}</span><b>${x.txt ?? x.v}</b>${tot ? `<em>${pct(x.v, tot)}%</em>` : ""}</div>`).join("")}</div>`;
const donutBloco = (partes, opts) => { const tot = partes.reduce((a, x) => a + x.v, 0); return tot ? `<div class="donut-bloco">${donut(partes, opts)}${legenda(partes, tot)}</div>` : `<div class="zero">Sem dados no período.</div>`; };
function suave(pts) { // curva suave passando pelos pontos
  if (pts.length < 2) return pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join("");
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[i], [x2, y2] = pts[i + 1], [x3, y3] = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${x1 + (x2 - x0) / 6},${y1 + (y2 - y0) / 6} ${x2 - (x3 - x1) / 6},${y2 - (y3 - y1) / 6} ${x2},${y2}`; }
  return d;
}
let gid = 0;
function linhas(rotulos, series, { alt = 230, largura = 640 } = {}) {
  const W = Math.max(300, Math.round(largura)), H = alt, pl = 34, pr = 14, pt = 16, pb = 28, n = rotulos.length;
  const bruto = Math.max(1, ...series.flatMap((s2) => s2.v)), passo = Math.max(1, Math.ceil(bruto / 4)), max = passo * 4;
  const x = (i) => pl + (n < 2 ? (W - pl - pr) / 2 : (i * (W - pl - pr)) / (n - 1)), y = (v) => pt + (H - pt - pb) * (1 - v / max);
  const grade = [0, 1, 2, 3, 4].map((k) => `<line x1="${pl}" x2="${W - pr}" y1="${y(k * passo)}" y2="${y(k * passo)}" class="gl"/><text x="${pl - 8}" y="${y(k * passo) + 4}" class="gy">${k * passo}</text>`).join("");
  const cada = Math.max(1, Math.ceil(n / 7));
  const eixo = rotulos.map((r2, i) => (i % cada === 0 || i === n - 1 ? `<text x="${x(i)}" y="${H - 8}" class="gx">${r2}</text>` : "")).join("");
  const desenhos = series.map((s2) => { const id = `g${++gid}`, pts = s2.v.map((v, i) => [x(i), y(v)]);
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s2.c}" stop-opacity=".22"/><stop offset="1" stop-color="${s2.c}" stop-opacity="0"/></linearGradient></defs>
      <path d="${suave(pts)} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z" fill="url(#${id})"/>
      <path d="${suave(pts)}" fill="none" stroke="${s2.c}" stroke-width="2.6" stroke-linecap="round"/>
      ${pts.map((p2, i) => `<circle cx="${p2[0]}" cy="${p2[1]}" r="3.6" fill="#fff" stroke="${s2.c}" stroke-width="2"><title>${rotulos[i]} · ${s2.l}: ${s2.v[i]}</title></circle>`).join("")}`; }).join("");
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${grade}${desenhos}${eixo}</svg>
    <div class="leg leg-h">${series.map((s2) => `<div><i style="background:${s2.c}"></i><span>${s2.l}</span><b>${s2.v.reduce((a, b) => a + b, 0)}</b></div>`).join("")}</div></div>`;
}
function medidor(p, { rot = "", cor = "var(--brand)" } = {}) {
  const r = 70, c = Math.PI * r, len = (Math.max(0, Math.min(100, p)) / 100) * c;
  return `<div class="gauge"><svg viewBox="0 0 180 104"><path d="M20,94 A70,70 0 0 1 160,94" fill="none" stroke="#F1ECE6" stroke-width="16" stroke-linecap="round"/>
    <path d="M20,94 A70,70 0 0 1 160,94" fill="none" style="stroke:${cor}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${len} ${c}"/></svg>
    <div class="gauge-c"><b>${p}%</b><small>${rot}</small></div></div>`;
}
const delta = (atual, antes, menorMelhor = false, fmt = (v) => v) => {
  if (antes == null || atual == null || !antes) return "";
  const d = Math.round(((atual - antes) / antes) * 100); if (!d) return `<span class="dl">= período anterior</span>`;
  const bom = menorMelhor ? d < 0 : d > 0;
  return `<span class="dl ${bom ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}%<em> vs ${fmt(antes)}</em></span>`;
};


const vals = (a) => a.filter((x) => x != null && !isNaN(x)).map(Number);
const media = (a) => { const v = vals(a); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const mediana = (a) => { const v = vals(a).sort((x, y) => x - y); if (!v.length) return null; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const minEntre = (f, i) => (f && i ? (new Date(f) - new Date(i)) / 6e4 : null);
const barras = (it, max) => `<div class="bars">${it.map((x) => `<div class="bar"><span class="l">${x.l}</span><span class="t"><i style="width:${max ? (x.v / max) * 100 : 0}%;--bc:${x.c || "var(--ink-2)"}"></i></span><b>${x.txt ?? x.v}</b>${x.e !== undefined ? `<em>${x.e}</em>` : ""}</div>`).join("")}</div>`;
const card2 = (t, sub, id, wide = false) => `<section class="card${wide ? " wide" : ""}"><h3>${t}</h3><p class="muted">${sub}</p><div id="${id}"></div></section>`;

// baixa no sistema: a lista de materiais do painel (com o "Lançado"), aberta direto pelos Controles — também no computador
async function viewBaixas() {
  await viewPainel();
  const c = $("#view .content"); if (!c) return; c.classList.add("baixas");
  c.insertAdjacentHTML("afterbegin", abasCtl("baixa"));
  $("#cAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewControles(b.dataset.a); };
  $("#pSeg [data-v=mat]")?.click(); if ($("#pSeg")) $("#pSeg").hidden = true;
  const sm = $(".pnl-tit small"); if (sm) sm.textContent = "Baixa no sistema · material do estoque dos carros";
}
async function viewPainel() {
  $("#view").innerHTML = `<div class="content pnl">
    <header class="pnl-cab"><div class="pnl-tit"><small>Painel de manutenção das granjas</small><h2 id="pnlTit">Últimos 30 dias</h2><p id="pnlSub">Todas as granjas · corretivas e preventivas</p></div>
    <div class="dash-bar">
      <select class="input" id="pPer"><option value="7">Últimos 7 dias</option><option value="30" selected>Últimos 30 dias</option><option value="90">Últimos 90 dias</option></select>
      <select class="input" id="pTipo"><option value="">Corretivas e preventivas</option><option value="CORRETIVA">Só corretivas</option><option value="PREVENTIVA">Só preventivas</option></select>
      <select class="input" id="pNuc"><option value="">Todas as granjas</option>${S.nucleos.map((n) => `<option value="${n.id}">${esc(n.nome)}</option>`).join("")}</select>
    </div>
    </header>
    <div class="seg" id="pSeg">${[["geral", "Visão geral"], ["resp", "Responsáveis"], ["prio", "Classificação"], ["equipe", "Equipe"], ["locais", "Granjas e equipamentos"], ["mat", "Materiais"]]
      .map(([k, r], i) => `<button data-v="${k}" aria-pressed="${i === 0}">${r}</button>`).join("")}</div>
    <div data-v="geral"><div class="kpis" id="kpis"></div><div class="grid2">
      ${card2("Em aberto agora", "OS não concluídas, de qualquer data, por etapa.", "gSit")}
      ${card2("Há quanto tempo estão em aberto", "Quanto mais à direita, mais antiga a pendência.", "gIdade")}
      ${card2("Onde o tempo é gasto", "Média por etapa das OS concluídas no período.", "gEtapas")}
      ${card2("Retornos ao gestor", "OS que precisaram de novo direcionamento.", "gRet")}
      ${card2("Abertas × concluídas", "Por semana. Abertas acima das concluídas por várias semanas = fila crescendo.", "gSerie", true)}</div></div>
    <div data-v="resp" hidden><div id="pResp" class="rx"><div class="skel"></div></div></div>
    <div data-v="prio" hidden><div class="grid2">
      ${card2("Fila agora por classificação", "OS não concluídas, de qualquer data.", "gFila")}
      ${card2("Como as OS do período foram classificadas", "Distribuição definida pelo gestor.", "gMix")}
      ${card2("Tempo para começar o serviço", "Mediana da abertura até o manutentor iniciar. O esperado é Emergência ser a menor.", "gComeca")}
      ${card2("Lead típico por classificação", "Mediana da abertura até a confirmação (concluídas).", "gLeadP")}</div></div>
    <div data-v="equipe" hidden>
      <p class="muted" style="margin-bottom:14px">Atendimentos direcionados no período. “Horas líquidas” = tempo entre Iniciar e Finalizar menos as pausas; não inclui deslocamento.</p>
      <section class="card" style="margin-bottom:14px"><h3>Desempenho por manutentor</h3><p class="muted">Toque em um manutentor para ver o detalhamento completo.</p><div id="gTeam"></div></section>
      <div class="grid2">${card2("OS atendidas por manutentor", "Finalizadas no período, divididas pela classificação.", "gAtend", true)}
      ${card2("Tempo parado por motivo", "Soma das pausas no período. Não conta como execução.", "gPausas")}
      ${card2("Tempo parado por manutentor", "Horas pausadas no período, por motivo.", "gPausasM")}</div>
      </div>
    <div data-v="locais" hidden><div class="grid2">
      ${card2("OS por granja", "Abertas no período · lead típico das concluídas.", "gGranja")}
      ${card2("Aviários com mais OS", "Em laranja: 2 ou mais OS no período (problema que se repete).", "gAv")}
      ${card2("OS por local ou equipamento", "Quantidade no período · lead típico das concluídas.", "gEq", true)}</div></div>
    <div data-v="mat" hidden><section class="card"><h3>${ic("box")} Material do estoque dos carros</h3><p class="muted">Cada OS com os itens e o destino (granja e aviário). Material do almoxarifado não entra aqui. Marque <b>Lançado</b> quando já tiver dado baixa no sistema.</p>
      <div class="mat-bar"><div class="seg" id="matVis"></div><button class="btn btn-sm" id="matXls">${ic("download")}Exportar Excel</button><div class="seg" id="matF">${[["falta", "Falta lançar"], ["ok", "Lançados"], ["todos", "Todos"]].map(([k, r]) => `<button data-f="${k}" aria-pressed="${k === (S.matFiltro || "falta")}">${r}</button>`).join("")}</div><span id="matCont" class="muted"></span></div>
      <div id="gMat"></div></section></div>
  </div>`;
  $("#matXls").onclick = (e) => busy(e.currentTarget, exportarMateriais);
  $("#matVis").onclick = (e) => { const b = e.target.closest("[data-v2]"); if (!b) return; S.matVisao = b.dataset.v2; desenharMateriais(); };
  $("#matF").onclick = (e) => { const b = e.target.closest("[data-f]"); if (!b) return; S.matFiltro = b.dataset.f; $$("#matF button").forEach((x) => x.setAttribute("aria-pressed", x === b)); desenharMateriais(); };
  $("#pSeg").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; $$("#pSeg button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $$("#view [data-v]:not(button)").forEach((p) => (p.hidden = p.dataset.v !== b.dataset.v)); };
  const titPainel = () => { const t = (id) => $(id).selectedOptions[0]?.textContent || ""; $("#pnlTit").textContent = t("#pPer"); $("#pnlSub").textContent = `${t("#pNuc")} · ${t("#pTipo").toLowerCase()}`; };
  $("#pPer").onchange = $("#pNuc").onchange = $("#pTipo").onchange = () => { titPainel(); carregarPainel(); };
  titPainel(); carregarPainel();
}
async function carregarPainel() {
  const tok = S.tok, dias = +$("#pPer").value, nuc = $("#pNuc").value ? +$("#pNuc").value : null;
  const ini0 = new Date(`${hojeISO(-dias + 1)}T00:00:00-03:00`), fim0 = new Date(Date.now() + 864e5);
  let qL = sb.from("vw_os_lead").select("*").gte("aberta_em", ini0.toISOString()).lt("aberta_em", fim0.toISOString()).order("id");
  let qA = sb.from("ordens_servico").select("id,status,aberta_em,nucleo_id,manutentor_id,prioridade,pausada_em,pausa_motivo").in("status", ABERTOS).order("id");
  const qP = sb.from("os_pausas").select("*").gte("inicio", ini0.toISOString()).order("id");
  const qT = sb.from("os_atendimentos").select("*, ordens_servico(nucleo_id,prioridade)").gte("direcionada_em", ini0.toISOString()).order("id");
  if (nuc) { qL = qL.eq("nucleo_id", nuc); qA = qA.eq("nucleo_id", nuc); }
  let qAnt = sb.from("vw_os_lead").select("status,min_lead_total,min_ate_inicio").gte("aberta_em", new Date(ini0 - dias * 864e5).toISOString()).lt("aberta_em", ini0.toISOString()).order("id");
  if (nuc) qAnt = qAnt.eq("nucleo_id", nuc);
  const [rL, rA, rT, rP, rAnt] = await Promise.all([todas(qL), todas(qA), todas(qT), todas(qP), todas(qAnt)]);
  if (tok !== S.tok) return;
  const tipo = $("#pTipo").value, prev = tipo ? await idsPreventivas() : new Set(); if (tok !== S.tok) return;
  const L = rL.data.filter((r) => r.status !== "CANCELADA" && filtroTipo(tipo, prev, r.id)), A = rA.data.filter((o) => filtroTipo(tipo, prev, o.id)), T = rT.data.filter((a) => a.resultado !== "CANCELADO" && (!nuc || a.ordens_servico?.nucleo_id === nuc) && filtroTipo(tipo, prev, a.os_id));
  if ($("#pResp")) { const conc = L.filter((r) => r.status === "CONCLUÍDA"), { data: ats } = await todas(sb.from("os_atendimentos").select("*").in("os_id", conc.map((r) => r.id).slice(0, 1000)).order("id")),
      { data: pzs } = await todas(sb.from("os_pausas").select("*").in("os_id", conc.map((r) => r.id).slice(0, 1000)).order("id"));
    if (tok === S.tok) $("#pResp").innerHTML = htmlResp(agregarResp(conc.map((r) => temposResp(r, ats || [], pzs || [])))); }
  const idsT = new Set(T.map((a) => a.id)), PZ = rP.data.filter((p) => idsT.has(p.atendimento_id));
  const durP = (p) => ((p.fim ? new Date(p.fim) : new Date()) - new Date(p.inicio)) / 6e4;
  const pausaAt = (atId) => PZ.filter((p) => p.atendimento_id === atId && p.fim).reduce((s2, p) => s2 + durP(p), 0);
  const etapaAt = (atId) => PZ.filter((p) => p.atendimento_id === atId && p.fim && ehEtapa(p.motivo)).reduce((s2, p) => s2 + durP(p), 0);
  const concl = L.filter((r) => r.status === "CONCLUÍDA"), volt = L.filter((r) => r.recusas > 0 || r.nao_resolvidos > 0);
  const h = (o) => (Date.now() - new Date(o.aberta_em)) / 36e5, emerg = A.filter((o) => o.prioridade === "EMERGENCIA").length, velhas = A.filter((o) => h(o) > 168).length;
  const An = (rAnt.data || []).filter((r) => r.status !== "CANCELADA" && filtroTipo(tipo, prev, r.id)), cAn = An.filter((r) => r.status === "CONCLUÍDA");
  const kpi = (i, cor, v, l, s2, d = "", hot = false) => `<div class="kpi${hot ? " hot" : ""}" style="--kc:${cor}"><div class="kpi-h"><span class="kpi-ic" style="--kc:${cor}">${ic(i)}</span><small>${l}</small></div><b>${v}</b><span class="kpi-s">${s2}</span>${d}</div>`;
  const leadA = mediana(concl.map((r) => r.min_lead_total)), leadB = mediana(cAn.map((r) => r.min_lead_total));
  const comA = mediana(L.map((r) => r.min_ate_inicio)), comB = mediana(An.map((r) => r.min_ate_inicio));
  $("#kpis").innerHTML = kpi("inbox", "#2F6BD9", L.length, "OS abertas", "no período", delta(L.length, An.length, false))
    + kpi("checkc", "#1E8E4E", `${pct(concl.length, L.length)}%`, "Finalizadas", `${concl.length} concluídas`, delta(pct(concl.length, L.length), pct(cAn.length, An.length), false, (v) => v + "%"))
    + kpi("clock", "#E8A317", fmtMin(leadA), "Lead típico", "abertura → confirmação", delta(leadA, leadB, true, fmtMin))
    + kpi("play", "#6D4AD4", fmtMin(comA), "Até começar", "abertura → início", delta(comA, comB, true, fmtMin))
    + kpi("undo", "#B8325B", `${pct(volt.length, L.length)}%`, "Voltaram ao gestor", `${volt.length} recusadas ou não resolvidas`)
    + kpi("alert", "#DF2331", A.length, "Em aberto agora", [emerg ? `${emerg} emergência(s)` : "", velhas ? `${velhas} há +7 dias` : ""].filter(Boolean).join(" · ") || "sem emergência", "", emerg > 0 || velhas > 0);

  // geral
  const st = ABERTOS.map((k) => ({ l: STATUS[k].rot, v: A.filter((o) => o.status === k).length, c: STATUS[k].c }));
  $("#gSit").innerHTML = donutBloco(ABERTOS.map((k) => ({ l: STATUS[k].rot, v: A.filter((o) => o.status === k && !o.pausada_em).length, c: STATUS[k].c }))
    .concat([{ l: "Pausadas", v: A.filter((o) => o.pausada_em).length, c: "#B9B0A6" }]), { centro: A.length, sub: "em aberto" });
  const fx = [["Até 1 dia", 0, 24], ["1 a 3 dias", 24, 72], ["3 a 7 dias", 72, 168], ["+7 dias", 168, 1e9]].map(([l, a, b]) => [l, A.filter((o) => h(o) >= a && h(o) < b).length]);
  const mf = Math.max(1, ...fx.map((x) => x[1]));
  $("#gIdade").innerHTML = `<div class="cols">${fx.map(([l, n], i) => `<div class="col${i === 3 && n ? " hot" : ""}"><b>${n}</b><div class="h"><i style="height:${(n / mf) * 100}%"></i></div><span>${l}</span></div>`).join("")}</div>`;
  const ET = [["min_abertura_direcionamento", "Até direcionar", "#2563EB"], ["min_espera_inicio", "Espera até iniciar", "#D97706"], ["min_execucao", "Execução", "#7C3AED"], ["min_confirmacao", "Esperando o técnico confirmar", "#0D9488"]]
    .map(([k, l, c]) => ({ l, c, v: media(concl.map((r) => r[k])) || 0 }));
  const tot = ET.reduce((s, x) => s + x.v, 0);
  $("#gEtapas").innerHTML = concl.length ? `<div class="stacked">${ET.map((x) => `<i style="flex:${Math.max(x.v, tot * .01)};background:${x.c}"></i>`).join("")}</div>
    <div class="legend">${ET.map((x) => `<div><i style="background:${x.c}"></i><span>${x.l}</span><b>${fmtMin(x.v)}</b><em>${pct(x.v, tot)}%</em></div>`).join("")}</div>` : `<div class="zero">Nenhuma OS concluída no período.</div>`;
  const rec = L.filter((r) => r.recusas > 0).length, nr = L.filter((r) => r.nao_resolvidos > 0).length;
  $("#gRet").innerHTML = barras([{ l: "Voltaram ao gestor (total)", v: volt.length, c: "var(--ink-2)", e: `${pct(volt.length, L.length)}%` },
    { l: "Recusadas pelo manutentor", v: rec, c: "var(--s-direcionada)", e: "antes de iniciar" }, { l: "Técnico: não resolvido", v: nr, c: "var(--s-pendente)", e: "retrabalho" }], Math.max(1, volt.length));
  const passo = dias <= 14 ? 1 : 7, n = Math.ceil(dias / passo), ab = Array(n).fill(0), co = Array(n).fill(0);
  const ix = (ts) => Math.floor((new Date(ts) - ini0) / (864e5 * passo));
  L.forEach((r) => { const i = ix(r.aberta_em); if (i >= 0 && i < n) ab[i]++; if (r.confirmada_em) { const j = ix(r.confirmada_em); if (j >= 0 && j < n) co[j]++; } });
  const mb = Math.max(1, ...ab, ...co), rot = (i) => new Date(ini0.getTime() + i * passo * 864e5).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" });
  $("#gSerie").innerHTML = linhas(ab.map((_, i) => rot(i)), [{ l: "Abertas", v: ab, c: "#DF2331" }, { l: "Concluídas", v: co, c: "#1E8E4E" }], { largura: $("#gSerie").clientWidth || 640, alt: isMob() ? 200 : 240 });

  // classificação
  const KP = [...Object.keys(PRIO), null], rotP = (k) => (k ? PRIO[k].rot : "A classificar");
  const fila = KP.map((k) => ({ l: rotP(k), v: A.filter((o) => (o.prioridade ?? null) === k).length, c: PCOR[k] || "#D6D6D1" }));
  $("#gFila").innerHTML = barras(fila, Math.max(1, ...fila.map((x) => x.v)));
  const mix = KP.map((k) => ({ k, v: L.filter((r) => (r.prioridade ?? null) === k).length })).filter((x) => x.v);
  $("#gMix").innerHTML = donutBloco(mix.map((x) => ({ l: rotP(x.k), v: x.v, c: PCOR[x.k] || "#CFC7BE" })), { centro: L.length, sub: "OS no período" });
  const porP = (campo, base) => Object.keys(PRIO).map((k) => { const g = base.filter((r) => r.prioridade === k); return { l: PRIO[k].rot, c: PCOR[k], m: mediana(g.map((r) => r[campo])), n: g.length }; });
  const cm = porP("min_ate_inicio", L), lp = porP("min_lead_total", concl);
  $("#gComeca").innerHTML = barras(cm.map((x) => ({ l: x.l, v: x.m || 0, txt: fmtMin(x.m), c: x.c, e: `${x.n} OS` })), Math.max(1, ...cm.map((x) => x.m || 0)));
  $("#gLeadP").innerHTML = barras(lp.map((x) => ({ l: x.l, v: x.m || 0, txt: fmtMin(x.m), c: x.c, e: `${x.n} OS` })), Math.max(1, ...lp.map((x) => x.m || 0)));

  // equipe
  const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor")).sort((a, b) => a.nome.localeCompare(b.nome));
  const eq = mnts.map((u) => { const at = T.filter((a) => a.manutentor_id === u.id), fin = at.filter((a) => a.finalizada_em), ex = fin.map((a) => minEntre(a.finalizada_em, a.iniciada_em) - pausaAt(a.id));
    const av = fin.filter((a) => ["CONFIRMADO", "NAO_RESOLVIDO"].includes(a.resultado));
    const des = PZ.filter((p) => p.manutentor_id === u.id && p.motivo === "DESLOCAMENTO").reduce((s2, p) => s2 + durP(p), 0), mat = PZ.filter((p) => p.manutentor_id === u.id && p.motivo === "MATERIAL").reduce((s2, p) => s2 + durP(p), 0);
    return { u, rec: at.length, fin: fin.length, horas: ex.reduce((s, x) => s + (x || 0), 0) + fin.reduce((s, a) => s + etapaAt(a.id), 0), servico: ex.reduce((s, x) => s + (x || 0), 0), des, mat, exec: mediana(ex), resp: mediana(at.map((a) => minEntre(a.iniciada_em, a.direcionada_em))),
      retr: av.length ? pct(av.filter((a) => a.resultado === "NAO_RESOLVIDO").length, av.length) : null, recusas: at.filter((a) => a.resultado === "RECUSADO").length,
      maos: A.filter((o) => o.manutentor_id === u.id && ["DIRECIONADA", "EM ATENDIMENTO"].includes(o.status)).length, longos: ex.filter((x) => x > 720).length,
      mix: Object.keys(PRIO).map((k) => [k, fin.filter((a) => a.ordens_servico?.prioridade === k).length]),
      parado: PZ.filter((p) => p.manutentor_id === u.id && !ehEtapa(p.motivo)).reduce((s2, p) => s2 + durP(p), 0),
      media: media(ex), respMed: media(at.map((a) => minEntre(a.iniciada_em, a.direcionada_em))),
      porMot: Object.keys(MOTIVOS).filter((k) => !ehEtapa(k)).map((k) => [k, PZ.filter((p) => p.manutentor_id === u.id && p.motivo === k).reduce((s2, p) => s2 + durP(p), 0)]) }; });
  const COR_M = { ALMOCO: "#A1A4A9", PECA: "#D9590B", EXPEDIENTE: "#5B6470", OUTRA_OS: "#7C3AED", OUTRO: "#C9A227", DESLOCAMENTO: "#2F6BD9", MATERIAL: "#E39A12" };
  const pm = Object.keys(MOTIVOS).filter((k) => !ehEtapa(k)).map((k) => { const g = PZ.filter((p) => p.motivo === k); return { k, n: g.length, m: g.reduce((s2, p) => s2 + durP(p), 0) }; });
  $("#gPausas").innerHTML = PZ.length ? barras(pm.map((x) => ({ l: `${ic(MOTIVOS[x.k].i)} ${MOTIVOS[x.k].rot}`, v: x.m, txt: fmtMin(x.m), c: COR_M[x.k], e: `${x.n} pausa(s)` })), Math.max(1, ...pm.map((x) => x.m)))
    + `<p class="muted" style="font-size:12px;margin-top:12px">“Aguardando peça” alto indica falta de material no carro ou demora do almoxarifado.</p>` : `<div class="zero">Nenhuma pausa registrada no período.</div>`;
  const mF = Math.max(1, ...eq.map((e) => e.fin)), mP = Math.max(1, ...eq.map((e) => e.parado));
  $("#gPausasM").innerHTML = `<div class="bars">${eq.map((e) => `<div class="bar" style="grid-template-columns:minmax(110px,30%) 1fr max-content"><span class="l">${esc(e.u.nome)}</span>
    <span class="t" style="height:12px;background:none"><span class="stacked" style="height:12px;width:${Math.max(2, (e.parado / mP) * 100)}%">${e.porMot.filter((m) => m[1] > 0).map(([k, v]) => `<i style="flex:${v};background:${COR_M[k]}"></i>`).join("")}</span></span><b>${fmtMin(e.parado)}</b></div>`).join("")}</div>
    <div class="legend" style="grid-template-columns:repeat(3,max-content);gap:6px 16px">${Object.keys(MOTIVOS).map((k) => `<div style="grid-template-columns:10px auto"><i style="background:${COR_M[k]}"></i><span>${MOTIVOS[k].rot}</span></div>`).join("")}</div>`;
  $("#gAtend").innerHTML = `<div class="bars">${eq.map((e) => `<div class="bar" style="grid-template-columns:minmax(110px,22%) 1fr 44px"><span class="l">${esc(e.u.nome)}</span>
    <span class="t" style="height:14px;background:none"><span class="stacked" style="height:14px;width:${Math.max(2, (e.fin / mF) * 100)}%">${e.mix.filter((m) => m[1]).map(([k, v]) => `<i style="flex:${v};background:${PCOR[k]}"></i>`).join("")}</span></span><b>${e.fin}</b></div>`).join("")}</div>
    <div class="legend" style="grid-template-columns:repeat(4,max-content);gap:16px">${Object.keys(PRIO).map((k) => `<div style="grid-template-columns:10px auto"><i style="background:${PCOR[k]}"></i><span>${PRIO[k].rot}</span></div>`).join("")}</div>`;
  S.painel = { T, PZ, A, ini0, dias, pausaAt, durP };
  const eqMed = (f) => media(eq.map(f).filter((x) => x != null));
  const linhaT = (e) => `<tr data-u="${e.u.id}"><td data-l="Manutentor"><span class="who-cell">${av(e.u.id)}${esc(e.u.nome)}</span></td>
    <td class="n" data-l="OS atendidas">${e.fin}</td><td class="n" data-l="Horas trabalhadas">${fmtHoras(e.horas)}</td><td class="n" data-l="Deslocamento">${fmtMin(e.des)}</td><td class="n" data-l="Material">${fmtMin(e.mat)}</td><td class="n" data-l="Tempo médio">${fmtMin(e.media)}</td><td class="n" data-l="Resposta média">${fmtMin(e.respMed)}</td>
    <td class="n" data-l="Retrabalho">${e.retr == null ? "—" : e.retr + "%"}</td><td class="n" data-l="Recusas">${e.recusas}</td><td class="n" data-l="Tempo parado">${fmtMin(e.parado)}</td><td class="n" data-l="Em mãos">${e.maos}${e.longos ? ` <span title="Atendimento com mais de 12 h">${ic("alert")}</span>` : ""}</td></tr>`;
  $("#gTeam").innerHTML = `<div class="tbl"><table class="t team-t"><thead><tr><th>Manutentor</th><th class="n">OS atendidas</th><th class="n">Horas trabalhadas</th><th class="n">Deslocamento</th><th class="n">Material</th><th class="n">Tempo médio por OS</th>
    <th class="n">Resposta média</th><th class="n">Retrabalho</th><th class="n">Recusas</th><th class="n">Tempo parado</th><th class="n">Em mãos</th></tr></thead>
    <tbody>${eq.map(linhaT).join("")}</tbody>
    <tfoot><tr><td data-l="">Média da equipe</td><td class="n">${Math.round(eqMed((e) => e.fin) || 0)}</td><td class="n">${fmtHoras(eqMed((e) => e.horas))}</td><td class="n">${fmtMin(eqMed((e) => e.des))}</td><td class="n">${fmtMin(eqMed((e) => e.mat))}</td><td class="n">${fmtMin(eqMed((e) => e.media))}</td>
    <td class="n">${fmtMin(eqMed((e) => e.respMed))}</td><td class="n">${eqMed((e) => e.retr) == null ? "—" : Math.round(eqMed((e) => e.retr)) + "%"}</td><td class="n">${(eqMed((e) => e.recusas) || 0).toFixed(1).replace(".", ",")}</td>
    <td class="n">${fmtMin(eqMed((e) => e.parado))}</td><td class="n">—</td></tr></tfoot></table></div>
    <p class="muted" style="font-size:12px;margin-top:10px">Horas trabalhadas = tempo registrado entre Iniciar e Finalizar, menos as pausas. Não inclui deslocamento nem serviço feito sem OS.</p>`;
  $("#gTeam").onclick = (ev) => { const tr = ev.target.closest("tr[data-u]"); if (tr) folhaDesempenho(tr.dataset.u, eq); };

  // locais
  const g = {}; L.forEach((r) => { (g[r.nucleo_id] ??= []).push(r); });
  const og = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
  $("#gGranja").innerHTML = og.length ? barras(og.map(([id, rs]) => ({ l: esc(nomeN(+id)), v: rs.length, e: fmtMin(mediana(rs.map((r) => r.min_lead_total))) })), og[0][1].length) : `<div class="zero">Sem OS no período.</div>`;
  const porAv = {}; let toda = 0; L.forEach((r) => { if (!(r.galpoes || []).length) toda++; (r.galpoes || []).forEach((x) => { const k = `${r.nucleo_id}|${x}`; porAv[k] = (porAv[k] || 0) + 1; }); });
  const ta = Object.entries(porAv).sort((a, b) => b[1] - a[1]).slice(0, 10);
  $("#gAv").innerHTML = ta.length ? barras(ta.map(([k, v]) => { const [nn, x] = k.split("|"); return { l: `${esc(nomeN(+nn))} · Av. ${x}`, v, c: v > 1 ? "#D9590B" : "#A1A4A9" }; }), ta[0][1])
    + `<p class="muted" style="font-size:12px;margin-top:12px">${toda} OS foram para a granja toda e não entram nesta lista.</p>` : `<div class="zero">Sem OS com aviário no período.</div>`;
  const e2 = {}; L.forEach((r) => { (e2[(r.equipamento || "Não informado").trim()] ??= []).push(r); });
  const oe = Object.entries(e2).sort((a, b) => b[1].length - a[1].length).slice(0, 12);
  $("#gEq").innerHTML = oe.length ? barras(oe.map(([k, rs]) => ({ l: `${ic(eqIcon(k))} ${esc(k)}`, v: rs.length, e: fmtMin(mediana(rs.map((r) => r.min_lead_total))) })), oe[0][1].length) : `<div class="zero">Sem OS no período.</div>`;

  // materiais
  const mt = {}; L.forEach((r) => (r.materiais_carro || []).forEach((m) => { const k = `${String(m.codigo).toUpperCase()}|${m.unidade}`;
    (mt[k] ??= { c: m.codigo, n: m.material, u: m.unidade, q: 0, os: new Set(), pares: [], locais: {} }).q += +m.quantidade; mt[k].os.add(r.id); mt[k].pares.push({ os: r.id, ctl: m.controle || "" });
    const lc = (mt[k].locais[r.nucleo_id] ??= { todo: false, av: new Set() }); if (!(r.galpoes || []).length) lc.todo = true; (r.galpoes || []).forEach((x) => lc.av.add(x)); }));
  const lm = Object.values(mt).sort((a, b) => b.os.size - a.os.size);
  // o que já foi lançado no sistema (por OS + código)
  const porOS = L.filter((r) => (r.materiais_carro || []).length).sort((a, b) => a.id - b.id)
    .map((r) => ({ id: r.id, nuc: r.nucleo_id, gal: r.galpoes || [], eq: r.equipamento, mnt: r.manutentor_id, status: r.status, data: r.confirmada_em || r.aberta_em,
      itens: r.materiais_carro.map((m) => ({ c: m.codigo, n: m.material, q: +m.quantidade, u: m.unidade, ctl: m.controle || "", car: m.almoxarifado ?? null })) }));
  const idsMat = porOS.map((o) => o.id);
  const { data: lan } = idsMat.length ? await todas(sb.from("materiais_lancados").select("os_id,codigo,unidade,controle,lancado_em,lancado_por").in("os_id", idsMat.slice(0, 1000))) : { data: [] };
  if (tok !== S.tok) return;
  S.matPainel = { lm, porOS, lan: new Map((lan || []).map((x) => [chaveLan(x), x])) };
  desenharMateriais();
}
const chaveMat = (os, m) => `${os}|${String(m.c).toUpperCase()}|${m.u}|${m.ctl || ""}`;
const chaveLan = (x) => `${x.os_id}|${String(x.codigo).toUpperCase()}|${x.unidade}|${x.controle || ""}`;
const itemLan = (os, m) => ({ os_id: os, codigo: m.c, unidade: m.u, controle: m.ctl || "" });
const nomeCarro = (c) => { if (c == null) return "Carro não informado"; const n = S.carroNome?.[c]; return !n || n === String(c) ? `Carro ${c}` : n.includes(String(c)) ? n : `${c} · ${n}`; };
const carrosDe = (o) => [...new Set(o.itens.map((m) => m.car))];
// Excel do material dos carros: Detalhado (por OS), Por carro e Itens (lista para filtrar)
async function exportarMateriais() {
  const M = S.matPainel; if (!M?.porOS?.length) return toast("Nenhuma OS com material de carro no período.", true);
  await carregarScript("xlsx.mini.min.js", () => window.XLSX);
  const X = window.XLSX, wb = X.utils.book_new(), lan = M.lan, per = $("#pPer").selectedOptions[0]?.textContent || "", nuc = $("#pNuc").selectedOptions[0]?.textContent || "";
  const ok = (os, m) => lan.has(chaveMat(os, m)), estO = (os, its) => { const n = its.filter((m) => ok(os, m)).length; return n === its.length ? "✓" : n ? "parcial" : ""; };
  const quem = (os, its) => { const u = its.map((m) => lan.get(chaveMat(os, m))).filter(Boolean).sort((a, b) => new Date(b.lancado_em) - new Date(a.lancado_em))[0]; return u ? `${nomeU(u.lancado_por)} · ${fmtDH(u.lancado_em)}` : ""; };
  const cab = [["Material do estoque dos carros"], [`${C.NOME_EMPRESA} · ${per} · ${nuc}`], [`Gerado em ${new Date().toLocaleString("pt-BR", { timeZone: TZ })} por ${S.eu.nome}`], []];
  const aba = (nome, linhas, larg, filtro) => { const ws = X.utils.aoa_to_sheet(linhas); ws["!cols"] = larg.map((w) => ({ wch: w })); if (filtro) ws["!autofilter"] = { ref: filtro }; X.utils.book_append_sheet(wb, ws, nome); };
  const blocoOS = (o, its) => [[`${osId(o.id)}`, `Lançado: ${estO(o.id, its) || "não"}`, `${nomeN(o.nuc)} · ${localCurto(o.gal)}`, o.eq || "", o.mnt ? nomeU(o.mnt) : "", dataBR(new Date(o.data)), [...new Set(its.map((m) => nomeCarro(m.car)))].join(", "), quem(o.id, its)],
    ...its.map((m) => ["", ok(o.id, m) ? "✓" : "", m.c, m.n, m.ctl, m.q, m.u]), []];
  const det = [...cab, ["OS", "Lançado", "Destino (granja · aviário) / Código", "Equipamento / Produto", "Manutentor / Controle", "Data / Quantidade", "Carro / Unidade", "Lançado por"], []];
  M.porOS.forEach((o) => det.push(...blocoOS(o, o.itens)));
  aba("Detalhado", det, [11, 12, 34, 30, 22, 14, 18, 26]);
  const grupos = {}; M.porOS.forEach((o) => carrosDe(o).forEach((c) => (grupos[c ?? "—"] ??= { car: c, lista: [] }).lista.push({ o, its: o.itens.filter((m) => m.car === c) })));
  const pc = [...cab];
  Object.values(grupos).sort((a, b) => (a.car ?? 1e9) - (b.car ?? 1e9)).forEach((g) => {
    pc.push([nomeCarro(g.car).toUpperCase(), `${g.lista.length} OS`, `${g.lista.filter((x) => estO(x.o.id, x.its) === "✓").length} lançada(s)`], ["OS", "Lançado", "Destino / Código", "Equipamento / Produto", "Manutentor / Controle", "Data / Quantidade", "Carro / Unidade", "Lançado por"]);
    g.lista.forEach((x) => pc.push(...blocoOS(x.o, x.its)));
    const soma = {}; g.lista.forEach((x) => x.its.forEach((m) => { const k = `${String(m.c).toUpperCase()}|${m.u}`; (soma[k] ??= { c: m.c, n: m.n, u: m.u, q: 0 }).q += m.q; }));
    pc.push([`Total do ${nomeCarro(g.car)}`], ...Object.values(soma).sort((a, b) => String(a.c).localeCompare(String(b.c))).map((t) => ["", "", t.c, t.n, "", t.q, t.u]), [], []); });
  aba("Por carro", pc, [11, 12, 34, 30, 22, 14, 18, 26]);
  const lista = [["Lançado", "OS", "Data", "Granja", "Aviários", "Equipamento", "Manutentor", "Carro", "Código", "Produto", "Controle", "Quantidade", "Unidade", "Lançado por"]];
  M.porOS.forEach((o) => o.itens.forEach((m) => lista.push([ok(o.id, m) ? "✓" : "", osId(o.id), dataBR(new Date(o.data)), nomeN(o.nuc), localCurto(o.gal), o.eq || "", o.mnt ? nomeU(o.mnt) : "", nomeCarro(m.car), m.c, m.n, m.ctl, m.q, m.u, quem(o.id, [m])])));
  aba("Itens (lista)", lista, [9, 10, 11, 14, 16, 22, 18, 18, 10, 30, 12, 11, 9, 26], `A1:N${lista.length}`);
  await salvarArquivo(new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `material-carros_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
function desenharMateriais() {
  const { lm, porOS = [], lan } = S.matPainel || { lm: [], porOS: [], lan: new Map() }, f = S.matFiltro || "falta", vis0 = S.matVisao || "os";
  const filtrar = (lst, est) => lst.filter((x) => f === "todos" || (f === "ok" ? est(x) === "ok" : est(x) !== "ok"));
  const marcar = async (cb, itens, rotulo) => { cb.disabled = true;
    try { await rpc("marcar_material_lancado", { p_itens: itens, p_lancado: cb.checked });
      itens.forEach((x) => { const k = chaveLan(x); if (cb.checked) lan.set(k, { ...x, lancado_em: new Date().toISOString(), lancado_por: S.eu.id }); else lan.delete(k); });
      toast(cb.checked ? `${rotulo}: marcado como lançado.` : `${rotulo}: desmarcado.`); desenharMateriais();
    } catch (e) { cb.checked = !cb.checked; cb.disabled = false; toast(errMsg(e), true); } };
  const ck = (attr, ok, titulo) => `<label class="ckb" title="${titulo}"><input type="checkbox" ${attr} ${ok ? "checked" : ""}><span></span></label>`;
  { const pend = porOS.filter((o) => o.itens.some((m) => !lan.has(chaveMat(o.id, m)))).length, bt = $("#pSeg [data-v=mat]");
    if (bt) bt.innerHTML = `Materiais${pend ? ` <b class="seg-cnt" title="OS com material para lançar">${pend}</b>` : ` <b class="seg-cnt ok">${ic("check")}</b>`}`; }
  $("#matVis").innerHTML = [["os", "Detalhado"], ["carro", "Por carro"], ["cod", "Somado por código"]].map(([k, r]) => `<button data-v2="${k}" aria-pressed="${k === vis0}">${r}</button>`).join("");
  // bloco de uma OS (Detalhado e Por carro): itens, destino, carro e a caixinha "Lançado"
  const estItens = (os, itens) => { const n = itens.filter((m) => lan.has(chaveMat(os, m))).length; return n === itens.length ? "ok" : n ? "parcial" : "falta"; };
  const bloco = (o, itens, chaveCk) => { const e = estItens(o.id, itens), ult = itens.map((m) => lan.get(chaveMat(o.id, m))).filter(Boolean).sort((a, b) => new Date(b.lancado_em) - new Date(a.lancado_em))[0], temCtl = itens.some((m) => m.ctl), cars = [...new Set(itens.map((m) => m.car))];
    return `<article class="mos ${e}"><header class="mos-h">${ck(`data-mos="${chaveCk}"`, e === "ok", e === "ok" ? `Lançado por ${esc(nomeU(ult?.lancado_por))} em ${fmtDH(ult?.lancado_em)}` : "Marcar como lançada")}
      <div class="mos-t"><button class="os-chip${e === "ok" ? " ok" : ""}" data-os-mat="${o.id}">${osId(o.id)}</button><b>${esc(nomeN(o.nuc))}</b><span>${localCurto(o.gal)}</span>${o.eq ? `<span class="muted">· ${esc(o.eq)}</span>` : ""}</div>
      <div class="mos-m">${cars.map((c) => `<span class="car-tag">${ic("truck")}${esc(nomeCarro(c))}</span>`).join("")}<span>${o.mnt ? esc(nomeU(o.mnt)) : "—"}</span><span>${dataBR(new Date(o.data))}</span>${e === "ok" ? `<span class="tag ok">${ic("check")}Lançada</span>` : e === "parcial" ? `<span class="tag">parcial</span>` : ""}</div></header>
      <table class="mos-t2"><thead><tr><th class="ck">Lançado</th><th>Código</th><th>Produto</th>${temCtl ? "<th>Controle</th>" : ""}<th class="n">Quantidade</th></tr></thead><tbody>${itens.map((m) => `<tr class="${lan.has(chaveMat(o.id, m)) ? "ok" : ""}"><td class="ck">${ck(`data-mit="${esc(chaveMat(o.id, m))}"`, lan.has(chaveMat(o.id, m)), lan.has(chaveMat(o.id, m)) ? `Lançado por ${esc(nomeU(lan.get(chaveMat(o.id, m))?.lancado_por))} em ${fmtDH(lan.get(chaveMat(o.id, m))?.lancado_em)}` : "Marcar este item como lançado")}</td><td class="mono">${esc(m.c)}</td><td>${esc(m.n)}</td>${temCtl ? `<td class="mono">${esc(m.ctl)}</td>` : ""}<td class="n"><b>${m.q.toLocaleString("pt-BR")}</b> ${esc(m.u)}</td></tr>`).join("")}</tbody></table></article>`; };
  if (vis0 === "carro") {   // ---------- agrupado por carro (cada OS aparece no carro de onde saiu o material)
    const grupos = {}; porOS.forEach((o) => carrosDe(o).forEach((c) => (grupos[c ?? "—"] ??= { car: c, lista: [] }).lista.push({ o, itens: o.itens.filter((m) => m.car === c) })));
    const gs = Object.values(grupos).sort((a, b) => (a.car ?? 1e9) - (b.car ?? 1e9)), todos = gs.flatMap((g) => g.lista), okN = todos.filter((x) => estItens(x.o.id, x.itens) === "ok").length;
    $("#matCont").innerHTML = todos.length ? `<b>${okN}</b> de ${todos.length} lançadas` : "";
    const html = gs.map((g) => { const lst = g.lista.filter((x) => f === "todos" || (f === "ok" ? estItens(x.o.id, x.itens) === "ok" : estItens(x.o.id, x.itens) !== "ok")); if (!lst.length) return "";
      const ok = g.lista.filter((x) => estItens(x.o.id, x.itens) === "ok").length;
      return `<section class="car-g"><h4>${ic("truck")}${esc(nomeCarro(g.car))}<em>${g.lista.length} OS · ${ok} lançada(s)</em></h4><div class="mos-lista">${lst.map((x) => bloco(x.o, x.itens, `${x.o.id}|${g.car ?? ""}`)).join("")}</div></section>`; }).join("");
    $("#gMat").innerHTML = !porOS.length ? `<div class="zero">Nenhuma OS com material de carro no período.</div>` : html || `<div class="zero">${f === "ok" ? "Nada lançado ainda." : "Tudo lançado no período. 👍"}</div>`;
    $$("#gMat [data-mos]").forEach((cb) => (cb.onchange = () => { const [id, car] = cb.dataset.mos.split("|"), o = porOS.find((x) => x.id === +id); if (!o) return;
      const its = o.itens.filter((m) => String(m.car ?? "") === car); marcar(cb, its.map((m) => itemLan(o.id, m)), `${osId(o.id)} (${nomeCarro(its[0]?.car)})`); }));
  } else if (vis0 === "os") {   // ---------- Detalhado: uma OS por bloco (mais fácil de lançar)
    const estOS = (o) => { const n = o.itens.filter((m) => lan.has(chaveMat(o.id, m))).length; return n === o.itens.length ? "ok" : n ? "parcial" : "falta"; };
    const okN = porOS.filter((o) => estOS(o) === "ok").length, vis = filtrar(porOS, estOS);
    $("#matCont").innerHTML = porOS.length ? `<b>${okN}</b> de ${porOS.length} OS lançadas` : "";
    $("#gMat").innerHTML = !porOS.length ? `<div class="zero">Nenhuma OS com material de carro no período.</div>` : !vis.length ? `<div class="zero">${f === "ok" ? "Nenhuma OS lançada ainda." : "Tudo lançado no período. 👍"}</div>`
      : `<div class="mos-lista">${vis.map((o) => bloco(o, o.itens, o.id)).join("")}</div>`;
    $$("#gMat [data-mos]").forEach((cb) => (cb.onchange = () => { const o = porOS.find((x) => x.id === +cb.dataset.mos); if (o) marcar(cb, o.itens.map((m) => itemLan(o.id, m)), osId(o.id)); }));
  } else {   // ---------- somado por código (conferência)
    const pOk = (m, p) => lan.has(chaveMat(p.os, { ...m, ctl: p.ctl })), osOk = (m, os) => m.pares.filter((p) => p.os === os).every((p) => pOk(m, p));
    const est = (m) => { const n = m.pares.filter((p) => pOk(m, p)).length; return n === m.pares.length ? "ok" : n ? "parcial" : "falta"; };
    const okN = lm.filter((m) => est(m) === "ok").length, vis = filtrar(lm, est);
    $("#matCont").innerHTML = lm.length ? `<b>${okN}</b> de ${lm.length} itens lançados` : "";
    $("#gMat").innerHTML = !lm.length ? `<div class="zero">Nenhum material de carro no período.</div>` : !vis.length ? `<div class="zero">${f === "ok" ? "Nenhum item lançado ainda." : "Tudo lançado no período. 👍"}</div>`
      : `<div class="tbl"><table class="t mat-t"><thead><tr><th class="ck">Lançado</th><th>Código</th><th>Produto</th><th class="n">Quantidade</th><th>Onde foi usado (granja / aviário)</th><th>OS</th></tr></thead>
      <tbody>${vis.map((m) => { const e = est(m); return `<tr class="${e}"><td class="ck">${ck(`data-mat="${esc(m.c)}|${esc(m.u)}"`, e === "ok", "Marcar em todas as OS desta linha")}${e === "parcial" ? `<small class="parc">parcial</small>` : ""}</td>
        <td class="mono">${esc(m.c)}</td><td>${esc(m.n)}</td><td class="n">${m.q.toLocaleString("pt-BR")} ${esc(m.u)}</td><td style="white-space:normal;min-width:180px">${esc(ondeTexto(m.locais))}</td>
        <td class="os-chips">${[...m.os].sort((a, b) => a - b).map((os) => `<button class="os-chip${osOk(m, os) ? " ok" : ""}" data-os-mat="${os}">${osId(os)}</button>`).join("")}</td></tr>`; }).join("")}</tbody></table></div>`;
    $$("#gMat [data-mat]").forEach((cb) => (cb.onchange = () => { const [c, u] = cb.dataset.mat.split("|"), m = lm.find((x) => x.c === c && x.u === u); if (m) marcar(cb, m.pares.map((p) => itemLan(p.os, { ...m, ctl: p.ctl })), `${m.c} · ${m.n}`); }));
  }
  $$("#gMat [data-mit]").forEach((cb) => (cb.onchange = () => { const chave = cb.dataset.mit, os = chave.split("|")[0], o = porOS.find((x) => x.id === +os), m = o?.itens.find((x) => chaveMat(o.id, x) === chave);
    if (m) marcar(cb, [itemLan(o.id, m)], `${osId(o.id)} · ${m.c} ${m.n}${m.ctl ? ` (${m.ctl})` : ""}`); }));
  $$("#gMat [data-os-mat]").forEach((b) => (b.onclick = () => abrirOS(+b.dataset.osMat)));
}

const fmtHoras = (m) => (m == null ? "—" : `${(m / 60).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h`);
function folhaDesempenho(uid, eq) {
  const P = S.painel, u = S.usuarios[uid], e = eq.find((x) => x.u.id === uid);
  const at = P.T.filter((a) => a.manutentor_id === uid), fin = at.filter((a) => a.finalizada_em).sort((a, b) => new Date(b.finalizada_em) - new Date(a.finalizada_em));
  const liq = (a) => minEntre(a.finalizada_em, a.iniciada_em) - P.pausaAt(a.id);
  const eqMed = (f) => media(eq.map(f).filter((x) => x != null));
  const cmp = (v, ref, menorMelhor = true, fmt = fmtMin) => ref == null || v == null ? "" :
    `<span class="cmp">equipe: ${fmt(ref)}</span>`;
  const kpi = (l, v, sub) => `<div class="kpi"><small>${l}</small><b>${v}</b><span>${sub}</span></div>`;
  // por semana
  const passo = 7, n = Math.max(1, Math.ceil(P.dias / passo)), osS = Array(n).fill(0), hS = Array(n).fill(0);
  fin.forEach((a) => { const i = Math.floor((new Date(a.finalizada_em) - P.ini0) / (864e5 * passo)); if (i >= 0 && i < n) { osS[i]++; hS[i] += liq(a); } });
  const mo = Math.max(1, ...osS), mh = Math.max(1, ...hS), rot = (i) => new Date(P.ini0.getTime() + i * passo * 864e5).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" });
  // por classificação e por equipamento
  const porP = Object.keys(PRIO).map((k) => { const g = fin.filter((a) => a.ordens_servico?.prioridade === k); return { l: PRIO[k].rot, c: PCOR[k], n: g.length, m: media(g.map(liq)) }; });
  const eqs = {}; fin.forEach((a) => { const k = a.ordens_servico?.equipamento || "Não informado"; (eqs[k] ??= []).push(liq(a)); });
  const oe = Object.entries(eqs).sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  const pz = Object.keys(MOTIVOS).filter((k) => !ehEtapa(k)).map((k) => ({ k, m: P.PZ.filter((p) => p.manutentor_id === uid && p.motivo === k).reduce((s2, p) => s2 + P.durP(p), 0) })).filter((x) => x.m > 0);
  const RES = { CONFIRMADO: ["ok", "Resolvido"], NAO_RESOLVIDO: ["bad", "Não resolvido"] };
  folha({
    titulo: `Desempenho · ${esc(u.nome)}`, sub: `Últimos ${P.dias} dias · atendimentos direcionados no período`, tam: "xl full",
    corpo: `<div class="kpis kpis-4">
        ${kpi("OS atendidas", e.fin, `${e.rec} recebidas · ${e.recusas} recusada(s) · ${cmp(e.fin, eqMed((x) => x.fin), false, (v) => Math.round(v))}`)}
        ${kpi("Horas trabalhadas", fmtHoras(e.horas), `serviço + deslocamento + material · ${cmp(e.horas, eqMed((x) => x.horas), false, fmtHoras)}`)}
        ${kpi("Tempo médio por OS", fmtMin(e.media), `mediana ${fmtMin(e.exec)} · ${cmp(e.media, eqMed((x) => x.media))}`)}
        ${kpi("Resposta média", fmtMin(e.respMed), `do direcionamento ao início · ${cmp(e.respMed, eqMed((x) => x.respMed))}`)}
        ${kpi("Retrabalho", e.retr == null ? "—" : e.retr + "%", `técnico informou não resolvido`)}
        ${kpi("Tempo parado", fmtMin(e.parado), `em pausas no período`)}
        ${kpi("Em mãos agora", e.maos, `direcionadas + em atendimento`)}
        ${kpi("OS por dia útil", (e.fin / Math.max(1, Math.round(P.dias * 5 / 7))).toFixed(1).replace(".", ","), `média no período`)}</div>
      <div class="grid2">
        <section class="card wide"><h3>Por semana</h3><p class="muted">OS finalizadas e horas trabalhadas (líquidas).</p>
          <div class="series">${osS.map((v, i) => `<div><div class="pair"><i style="height:${(v / mo) * 100}%;background:var(--ink-2)"><em>${v || ""}</em></i><i style="height:${(hS[i] / mh) * 100}%;background:#9EA2A8"><em>${hS[i] ? fmtHoras(hS[i]).replace(" h", "h") : ""}</em></i></div><span>${rot(i)}</span></div>`).join("")}</div>
          <div class="legend" style="grid-template-columns:repeat(2,max-content);gap:18px"><div style="grid-template-columns:10px auto"><i style="background:var(--ink-2)"></i><span>OS finalizadas</span></div><div style="grid-template-columns:10px auto"><i style="background:#9EA2A8"></i><span>Horas trabalhadas</span></div></div></section>
        <section class="card"><h3>Tempo médio por classificação</h3><p class="muted">Execução líquida média.</p>${barras(porP.map((x) => ({ l: x.l, v: x.m || 0, txt: fmtMin(x.m), c: x.c, e: `${x.n} OS` })), Math.max(1, ...porP.map((x) => x.m || 0)))}</section>
        <section class="card"><h3>Por local ou equipamento</h3><p class="muted">OS atendidas · tempo médio.</p>${oe.length ? barras(oe.map(([k, v]) => ({ l: esc(k), v: v.length, e: fmtMin(media(v)) })), oe[0][1].length) : `<div class="zero">Sem OS no período.</div>`}</section>
        <section class="card"><h3>Onde o tempo foi gasto</h3><p class="muted">Atendimentos do período.</p>${barras([["Serviço (execução)", e.servico, "#1E8E4E"], ["Deslocamento", e.des, "#2F6BD9"], ["Buscando material", e.mat, "#E39A12"], ["Pausas", e.parado, "#A1A4A9"]].map(([l, v, c]) => ({ l, v, txt: fmtMin(v), c })), Math.max(1, e.servico, e.des, e.mat, e.parado))}</section>
        <section class="card"><h3>Pausas</h3><p class="muted">Tempo parado por motivo.</p>${pz.length ? barras(pz.map((x) => ({ l: MOTIVOS[x.k].rot, v: x.m, txt: fmtMin(x.m) })), Math.max(...pz.map((x) => x.m))) : `<div class="zero">Nenhuma pausa no período.</div>`}</section>
        <section class="card"><h3>Qualidade</h3><p class="muted">Resultado confirmado pelo técnico.</p>${barras([
          { l: "Resolvido", v: fin.filter((a) => a.resultado === "CONFIRMADO").length, c: "var(--s-concluida)" },
          { l: "Não resolvido", v: fin.filter((a) => a.resultado === "NAO_RESOLVIDO").length, c: "var(--s-pendente)" },
          { l: "Aguardando técnico", v: fin.filter((a) => !a.resultado).length, c: "#9EA2A8" }], Math.max(1, fin.length))}</section>
        <section class="card wide"><h3>Últimas OS atendidas</h3><p class="muted">Toque para abrir a OS.</p>
          <div class="tbl"><table class="t users"><thead><tr><th>OS</th><th>Serviço</th><th>Onde</th><th class="n">Execução</th><th>Resultado</th></tr></thead><tbody>
          ${fin.slice(0, 12).map((a) => `<tr data-os="${a.os_id}"><td class="mono">${osId(a.os_id)}</td><td>${esc(a.ordens_servico?.descricao || "")}</td><td>${esc(nomeN(a.ordens_servico?.nucleo_id))}</td><td class="n">${fmtMin(liq(a))}</td>
            <td>${a.resultado ? `<span class="tag ${RES[a.resultado][0]}">${RES[a.resultado][1]}</span>` : `<span class="tag">Aguardando técnico</span>`}</td></tr>`).join("") || `<tr><td colspan="5">Nenhuma OS finalizada no período.</td></tr>`}
          </tbody></table></div></section>
      </div>
      <p class="muted" style="font-size:12px;margin-top:12px">Horas trabalhadas são as registradas no sistema (Iniciar → Finalizar, menos pausas). Deslocamento e serviços fora de OS não entram. Use como acompanhamento, não como avaliação isolada: tipo de serviço, distância entre núcleos e classificação influenciam os tempos.</p>`,
    aoAbrir: (el, fechar) => { el.addEventListener("click", (ev) => { const tr = ev.target.closest("tr[data-os]"); if (tr) { fechar(); abrirOS(+tr.dataset.os); } }); },
  });
}

/* ---------------- Usuários ---------------- */
async function invocarAdmin(body) {
  const { data, error } = await sb.functions.invoke("admin-usuarios", { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).erro || m; } catch {} throw new Error(m); }
  return data;
}
function viewAjudantes() {
  const todos = Object.values(S.ajudantes || {}).sort((a, b) => (b.ativo - a.ativo) || a.nome.localeCompare(b.nome)), n = (k) => Object.values(S.usuarios).filter((u) => situacaoU(u) === k).length;
  $("#view").innerHTML = `<div class="content">
    <div class="dash-bar"><div class="seg" id="uAba" style="margin:0">${[["ativo", "Com acesso"], ["bloqueado", "Bloqueados"], ["excluido", "Excluídos"]].map(([k, r]) => `<button data-a="${k}" aria-pressed="false">${r}<b>${n(k)}</b></button>`).join("")}<button data-a="ajudantes" aria-pressed="true">Ajudantes<b>${ajAtivos().length}</b></button></div>
      <div style="flex:1"></div><button class="btn btn-primary" id="novoAj">${ic("plus")}Cadastrar ajudante</button></div>
    <div class="note" style="margin-bottom:12px"><b>Ajudantes não têm login.</b> O gestor indica quem vai junto ao direcionar a OS, e o líder confirma ao iniciar. Cada ajudante recebe as <b>mesmas horas do atendimento</b> (serviço, deslocamento e material).</div>
    ${todos.length ? `<div class="tbl" style="background:var(--surface)"><table class="t users"><thead><tr><th>Nome</th><th>Situação</th></tr></thead>
      <tbody>${todos.map((a) => `<tr data-aj="${a.id}"><td><span class="who-cell"><span class="avatar sm" style="background:var(--surface-2);color:var(--ink-2)">${ic("user")}</span>${esc(a.nome)}</span></td><td><span class="onoff${a.ativo ? "" : " off"}">${a.ativo ? "Ativo" : "Inativo"}</span></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="zero">Nenhum ajudante cadastrado.</div>`}
    <p class="muted" style="font-size:12.5px;margin-top:10px">Desativar não apaga o histórico: as horas que o ajudante já tem continuam nos relatórios.</p></div>`;
  $("#uAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewUsuarios(b.dataset.a); };
  $("#novoAj").onclick = () => folhaAjudante(null);
  $(".users tbody")?.addEventListener("click", (e) => { const tr = e.target.closest("[data-aj]"); if (tr) folhaAjudante(S.ajudantes[tr.dataset.aj]); });
}
function folhaAjudante(a) {
  folha({ titulo: a ? "Editar ajudante" : "Cadastrar ajudante", sub: "Equipe de apoio do manutentor (sem login)",
    corpo: `<label class="field"><span>Nome completo</span><input class="input" id="ajNome" maxlength="80" value="${a ? esc(a.nome) : ""}" placeholder="Ex.: Antônio Pereira"></label>
      ${a ? `<label class="check-row"><input type="checkbox" id="ajAtivo" ${a.ativo ? "checked" : ""}> Ativo (aparece para escolher nas OS)</label>` : ""}<p class="err" id="erroAj"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okAj">${ic("check")}Salvar</button>`,
    aoAbrir: (el, fechar) => { $("#okAj", el).onclick = (e) => { const nome = $("#ajNome", el).value.trim(); if (nome.length < 3) return ($("#erroAj", el).textContent = "Informe o nome do ajudante.");
      busy(e.currentTarget, async () => { await rpc("salvar_ajudante", { p_id: a?.id || null, p_nome: nome, p_ativo: a ? $("#ajAtivo", el).checked : true }); await carregarAjudantes(); fechar(); toast(a ? "Ajudante atualizado." : "Ajudante cadastrado."); viewAjudantes(); }); }; } });
}
// ---------- Horários: expediente padrão e por funcionário (usado nas horas úteis)
const ORD_DIAS = [1, 2, 3, 4, 5, 6, 0];
function resumoJornada(j) {
  const txt = (d) => (j[d] || []).map(([a, b]) => `${a}–${b}`).join(" e ") || "folga", grupos = [];
  ORD_DIAS.forEach((d) => { const t = txt(d), g = grupos.at(-1); if (g && g.t === t) g.dias.push(d); else grupos.push({ t, dias: [d] }); });
  const ab = (d) => DIAS_SEM[d].slice(0, 3);
  return grupos.filter((g) => g.t !== "folga").map((g) => `${g.dias.length > 1 ? `${ab(g.dias[0])}–${ab(g.dias.at(-1))}` : ab(g.dias[0])} ${g.t}`).join(" · ") || "sem expediente";
}
function viewHorarios() {
  const pessoas = Object.values(S.usuarios).filter((u) => u.ativo && !u.excluido_em).sort((a, b) => a.nome.localeCompare(b.nome)), P0 = S.jornadaPadrao || JORNADA_PADRAO, h0 = horasSemana(P0);
  $("#view").innerHTML = `<div class="content">
    ${abasCtl("hor")}
    <section class="card hor-padrao"><div class="hor-h"><div><h3>${ic("clock")} Expediente padrão da empresa</h3><p class="muted">Vale para todos que não têm horário próprio. Usado para medir os tempos em <b>horas úteis</b>.</p></div>
      <button class="btn" data-ed="padrao">Editar padrão</button></div>
      <div class="hor-res"><b>${resumoJornada(P0)}</b><span class="hor-tot ${Math.abs(h0 - 44) > 0.01 ? "dif" : "ok"}">${h0.toLocaleString("pt-BR")} h por semana</span></div>
      ${Math.abs(h0 - 44) > 0.01 ? `<p class="note" style="margin-top:10px">O padrão soma <b>${h0.toLocaleString("pt-BR")} h</b>, e a jornada contratual é de <b>44 h</b>. Ajuste o almoço ou o sábado para bater (ex.: sábado até as 11h).</p>` : ""}</section>
    <section class="card"><h3>Horário de cada funcionário</h3><p class="muted">Quem tem horário diferente do padrão (turno, escala) pode ter o seu. Os tempos de espera de cada um passam a contar no horário dele${S.jh ? ", <b>a partir da data informada</b>: antes dela, os relatórios usam o horário anterior" : ""}. Gestores podem ficar <b>sem horário fixo</b>.</p>
      <div class="tbl"><table class="t hor-t"><thead><tr><th>Nome</th><th>Função</th><th>Expediente</th><th class="n">Horas/semana</th><th></th></tr></thead><tbody>
      ${pessoas.map((u) => { const J = jornadaEm(u.id), j = J.dias, prop = J.proprio, fut = S.jh && (S.jh[u.id] || []).find((x) => x.desde > Date.now());
        const desde = J.desde && J.desde > JH_INI("2000-01-02") ? `<span class="tag">desde ${fmtD(J.desde)}</span>` : "";
        return `<tr><td><span class="who-cell">${av(u.id)}${esc(u.nome)}</span></td><td>${u.perfis.map((p) => `<span class="chip">${PERFIS[p].nome}</span>`).join("")}</td>
          <td>${J.sem ? `<b>Sem horário fixo</b> <span class="tag">mede no padrão</span>` : `${resumoJornada(j)} ${prop ? `<span class="tag ok">próprio</span>` : `<span class="tag">padrão</span>`}`} ${desde}${fut ? ` <span class="tag hor-fut">muda em ${fmtD(fut.desde)}</span>` : ""}</td><td class="n"><b>${J.sem ? "—" : `${horasSemana(j).toLocaleString("pt-BR")} h`}</b></td><td class="n"><button class="btn btn-sm" data-ed="${u.id}">Editar</button></td></tr>`; }).join("")}</tbody></table></div></section></div>`;
  $("#cAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewControles(b.dataset.a); };
  $$("[data-ed]").forEach((b) => (b.onclick = () => folhaJornada(b.dataset.ed === "padrao" ? null : b.dataset.ed)));
}
function folhaJornada(uid) {
  const J0 = uid ? jornadaEm(uid) : { dias: jornadaDe(null) }, base = JSON.parse(JSON.stringify(J0.dias)), prop = uid && J0.proprio, hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  const hist = S.jh ? (S.jh[uid || ""] || []).slice().reverse() : [];
  const histTxt = (e) => (e.sem ? "Sem horário fixo" : e.dias ? resumoJornada(e.dias) : "Expediente padrão");
  const linha = (d) => { const t = base[d] || []; return `<div class="hj-l" data-d="${d}"><b>${DIAS_SEM[d]}</b>${[0, 1].map((i) => `<span class="hj-t"><input type="time" class="input" data-i="${i}" data-k="0" value="${t[i]?.[0] || ""}"><em>às</em><input type="time" class="input" data-i="${i}" data-k="1" value="${t[i]?.[1] || ""}"></span>`).join("")}</div>`; };
  folha({ titulo: uid ? `Horário de ${esc(nomeU(uid))}` : "Expediente padrão da empresa", sub: "Dois turnos por dia (antes e depois do almoço). Deixe em branco nos dias de folga.",
    corpo: `${S.jh ? `<label class="field hj-desde"><span>Vale a partir de <em>(os relatórios usam o horário anterior antes desta data)</em></span><input type="date" class="input" id="jDesde" value="${hoje}"></label>` : ""}
      ${uid && S.jh ? `<label class="hj-sem"><input type="checkbox" id="jSem" ${J0.sem ? "checked" : ""}><span><b>Sem horário fixo</b><small>Para gestores e quem não cumpre escala. As esperas dele são medidas no expediente padrão da empresa.</small></span></label>` : ""}
      <div class="hj" id="hjDias">${ORD_DIAS.map(linha).join("")}</div><div class="hj-tot" id="hjTotL">Total: <b id="hjTot"></b> por semana <span id="hjAviso"></span></div><p class="err" id="erroJ"></p>
      ${hist.length ? `<div class="hj-hist"><div class="label">Histórico</div>${hist.map((e) => `<div class="hj-hi"><span><b>${e.desde <= JH_INI("2000-01-02") ? "Desde o início" : `A partir de ${fmtD(e.desde)}`}</b>${histTxt(e)}${e.desde > Date.now() ? ` <span class="tag hor-fut">futuro</span>` : ""}</span>${hist.length > 1 || uid ? `<button class="btn btn-sm" data-xh="${e.id}">Excluir</button>` : ""}</div>`).join("")}</div>` : ""}`,
    rodape: `${uid ? `<button class="btn" id="jPad" ${prop || J0.sem ? "" : "disabled"}>Voltar ao padrão</button>` : ""}<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="jOk">${ic("check")}Salvar</button>`,
    aoAbrir: (el, fechar) => {
      const ler = () => { const j = {}; let erro = "";
        $$(".hj-l", el).forEach((l) => { const d = +l.dataset.d, ts = [0, 1].map((i) => [$(`[data-i="${i}"][data-k="0"]`, l).value, $(`[data-i="${i}"][data-k="1"]`, l).value]).filter(([a, b]) => a || b);
          ts.forEach(([a, b]) => { if (!a || !b || minHora(b) <= minHora(a)) erro = `${DIAS_SEM[d]}: confira início e fim de cada turno.`; }); if (ts.length) j[d] = ts; });
        return { j, erro }; };
      const atual = () => { const { j } = ler(), h = horasSemana(j); $("#hjTot", el).textContent = `${h.toLocaleString("pt-BR")} h`; $("#hjAviso", el).innerHTML = Math.abs(h - 44) < 0.01 ? `<span class="tag ok">44 h</span>` : `<span class="tag">contrato: 44 h</span>`; };
      el.addEventListener("input", atual); atual();
      const semT = () => { const sem = !!$("#jSem", el)?.checked; $("#hjDias", el).hidden = $("#hjTotL", el).hidden = sem; };
      $("#jSem", el)?.addEventListener("change", semT); semT();
      const desde = () => $("#jDesde", el)?.value || null;
      const salvar = (btn, dias, sem, msg) => { if (S.jh && !desde()) return ($("#erroJ", el).textContent = "Informe a partir de quando vale.");
        busy(btn, async () => { await (S.jh ? rpc("salvar_horario_v2", { p_usuario: uid, p_dias: dias, p_desde: desde(), p_sem: sem }) : rpc("salvar_horario", { p_usuario: uid, p_dias: dias }));
          await carregarJornadas(); fechar(); toast(S.jh ? `${msg} Vale a partir de ${fmtD(JH_INI(desde()))}.` : msg); viewHorarios(); }); };
      $("#jPad", el)?.addEventListener("click", (e) => salvar(e.currentTarget, null, false, "Voltou para o expediente padrão."));
      $$("[data-xh]", el).forEach((b) => (b.onclick = (e) => busy(e.currentTarget, async () => { await rpc("excluir_horario_hist", { p_id: +b.dataset.xh }); await carregarJornadas(); fechar(); toast("Registro do histórico excluído."); viewHorarios(); })));
      $("#jOk", el).onclick = (e) => { if ($("#jSem", el)?.checked) return salvar(e.currentTarget, null, true, "Marcado como sem horário fixo.");
        const { j, erro } = ler(); if (erro) return ($("#erroJ", el).textContent = erro); if (!Object.keys(j).length) return ($("#erroJ", el).textContent = "Informe pelo menos um dia de trabalho.");
        salvar(e.currentTarget, j, false, "Horário salvo."); };
    } });
}
const situacaoU = (u) => (u.excluido_em ? "excluido" : u.ativo ? "ativo" : "bloqueado");
function viewUsuarios(aba = S.abaUsu || "ativo") {
  S.abaUsu = aba;
  if (aba === "ajudantes") return viewAjudantes();
  const todos = Object.values(S.usuarios), n = (k) => todos.filter((u) => situacaoU(u) === k).length;
  const u = todos.filter((x) => situacaoU(x) === aba).sort((a, b) => a.nome.localeCompare(b.nome));
  const sit = { ativo: ["Com acesso", "onoff"], bloqueado: ["Bloqueado", "onoff off"], excluido: ["Excluído", "onoff off"] };
  $("#view").innerHTML = `<div class="content">
    <div class="dash-bar"><div class="seg" id="uAba" style="margin:0">${[["ativo", "Com acesso"], ["bloqueado", "Bloqueados"], ["excluido", "Excluídos"]]
      .map(([k, r]) => `<button data-a="${k}" aria-pressed="${k === aba}">${r}<b>${n(k)}</b></button>`).join("")}<button data-a="ajudantes" aria-pressed="false">Ajudantes<b>${ajAtivos().length}</b></button></div><div style="flex:1"></div>
      <button class="btn btn-primary" id="novoU">${ic("plus")}Cadastrar usuário</button></div>
    ${u.length ? `<div class="tbl" style="background:var(--surface)"><table class="t users"><thead><tr><th>Nome</th><th>Login</th><th>Perfis</th><th>Notificações</th><th>Situação</th></tr></thead>
    <tbody>${u.map((x) => `<tr data-u="${x.id}"><td><span class="who-cell">${av(x.id)}${esc(x.nome)}</span></td><td class="mono">${esc(x.login)}</td>
      <td>${x.perfis.map((p) => `<span class="chip">${PERFIS[p].nome}</span>`).join("")}</td><td>${x.push_em ? `<span class="tag ok">${ic("bell")}Ativas</span>` : `<span class="muted">—</span>`}</td><td><span class="${sit[aba][1]}">${sit[aba][0]}</span></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="zero">Nenhum usuário nesta situação.</div>`}
    <p class="muted" style="font-size:12.5px;margin-top:10px">Bloquear ou excluir não apaga o histórico: as OS, atendimentos, materiais e pausas continuam com o nome da pessoa.</p></div>`;
  $("#uAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewUsuarios(b.dataset.a); };
  $("#novoU").onclick = () => folhaUsuario(null);
  $(".users tbody")?.addEventListener("click", (e) => { const tr = e.target.closest("[data-u]"); if (tr) folhaUsuario(S.usuarios[tr.dataset.u]); });
}
function folhaUsuario(u) {
  const novo = !u, sit = u ? situacaoU(u) : "ativo";
  const fim = async (fechar, msg, r) => { await carregarUsuarios(); fechar(); toast(msg + (r?.devolvidas ? ` ${r.devolvidas} OS que estavam com a pessoa voltaram para o gestor.` : "")); viewUsuarios(); };
  folha({
    titulo: novo ? "Cadastrar usuário" : esc(u.nome), sub: novo ? "O login é usado para entrar; não precisa de e-mail." : `Login: ${esc(u.login)} · ${{ ativo: "com acesso", bloqueado: "bloqueado", excluido: "excluído" }[sit]}`,
    corpo: sit === "excluido" ? `<div class="note">Este usuário foi excluído em ${fmtDH(u.excluido_em)}. Ele não entra no sistema, mas o histórico dele continua preservado.
        Se foi um engano, restaure: ele volta bloqueado e você libera quando quiser.</div><p class="err" id="erroU"></p>`
      : `<label class="field"><span>Nome completo</span><input class="input" id="uNome" value="${esc(u?.nome ?? "")}"></label>
      ${novo ? `<label class="field"><span>Login</span><input class="input" id="uLogin" autocapitalize="none" placeholder="ex.: joao.silva"></label>
      <label class="field"><span>Senha inicial <em>(mín. 8)</em></span><input class="input" id="uSenha"></label>` : ""}
      <div class="label">Perfis</div><div class="checks">${Object.entries(PERFIS).map(([k, p]) => `<label><input type="checkbox" value="${k}" ${u?.perfis.includes(k) ? "checked" : ""}>${p.nome}<small>${p.faz}</small></label>`).join("")}</div>
      ${novo ? "" : `<div class="label">Redefinir senha</div><div style="display:flex;gap:8px"><input class="input" id="uNova" placeholder="Nova senha (mín. 8)"><button class="btn" id="uSenhaBtn">Redefinir</button></div>
      <div class="zona">
        <div><b>${sit === "ativo" ? "Bloquear acesso" : "Desbloquear acesso"}</b><small>${sit === "ativo" ? "A pessoa sai do sistema em até 1 minuto e não consegue entrar. OS em mãos voltam para o gestor." : "A pessoa volta a entrar com o mesmo login e senha."}</small></div>
        <button class="btn ${sit === "ativo" ? "btn-danger" : ""}" id="uBloq">${sit === "ativo" ? "Bloquear" : "Desbloquear"}</button></div>
      <div class="zona perigo"><div><b>Excluir usuário</b><small>Some das listas e perde o acesso. O histórico é preservado (exclusão lógica).</small></div><button class="btn btn-danger" id="uExc">Excluir</button></div>`}
      <p class="err" id="erroU"></p>`,
    rodape: sit === "excluido" ? `<button class="btn" data-fechar>Fechar</button><button class="btn btn-primary" id="uRest">Restaurar usuário</button>`
      : `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="okU">${novo ? "Cadastrar" : "Salvar"}</button>`,
    aoAbrir: (el, fechar) => {
      const erro = (t) => ($("#erroU", el).textContent = t);
      $("#uRest", el)?.addEventListener("click", (e) => busy(e.currentTarget, async () => { await invocarAdmin({ acao: "restaurar", id: u.id }); await fim(fechar, "Usuário restaurado (bloqueado)."); }));
      $("#uSenhaBtn", el)?.addEventListener("click", (e) => { const s2 = $("#uNova", el).value; if (s2.length < 8) return erro("A senha precisa de 8 caracteres.");
        busy(e.currentTarget, async () => { await invocarAdmin({ acao: "senha", id: u.id, senha: s2 }); $("#uNova", el).value = ""; toast("Senha redefinida."); }); });
      $("#uBloq", el)?.addEventListener("click", (e) => {
        const bloquear = sit === "ativo";
        if (bloquear && u.id === S.eu.id) return erro("Você não pode bloquear o seu próprio usuário.");
        confirmar({ titulo: bloquear ? `Bloquear ${esc(u.nome)}?` : `Desbloquear ${esc(u.nome)}?`, texto: bloquear ? "A pessoa perde o acesso imediatamente. As OS que estiverem com ela voltam para o gestor direcionar." : "A pessoa volta a acessar o sistema normalmente.",
          botao: bloquear ? "Bloquear acesso" : "Desbloquear", perigo: bloquear,
          ok: async () => { const r = await invocarAdmin({ acao: "atualizar", id: u.id, nome: u.nome, perfis: u.perfis, ativo: !bloquear }); await fim(fechar, bloquear ? "Acesso bloqueado." : "Acesso liberado.", r); } });
      });
      $("#uExc", el)?.addEventListener("click", () => {
        if (u.id === S.eu.id) return erro("Você não pode excluir o seu próprio usuário.");
        confirmar({ titulo: "Tem certeza que deseja excluir este usuário?", texto: `<b>${esc(u.nome)}</b> perde o acesso e sai das listas. O histórico de OS, materiais e pausas é mantido. Dá para restaurar depois em “Excluídos”.`,
          botao: "Sim, excluir", perigo: true, digitar: "EXCLUIR",
          ok: async () => { const r = await invocarAdmin({ acao: "excluir", id: u.id }); await fim(fechar, "Usuário excluído.", r); } });
      });
      $("#okU", el)?.addEventListener("click", (e) => {
        const perfis = $$(".checks input[value]:checked", el).map((c) => c.value), nome = $("#uNome", el).value.trim();
        if (!nome) return erro("Informe o nome.");
        if (!perfis.length) return erro("Marque pelo menos um perfil.");
        busy(e.currentTarget, async () => {
          if (novo) await invocarAdmin({ acao: "criar", nome, login: $("#uLogin", el).value, senha: $("#uSenha", el).value, perfis });
          else await invocarAdmin({ acao: "atualizar", id: u.id, nome, perfis, ativo: u.ativo });
          await fim(fechar, novo ? "Usuário cadastrado." : "Alterações salvas.");
        });
      });
    },
  });
}
// confirmação com botão de perigo (e, se pedido, digitar uma palavra)
function confirmar({ titulo, texto, botao, perigo, digitar, ok }) {
  folha({ titulo, corpo: `<p style="margin-bottom:12px">${texto}</p>${digitar ? `<label class="field"><span>Para confirmar, digite <b>${digitar}</b></span><input class="input" id="cfTxt" autocapitalize="characters"></label>` : ""}<p class="err" id="cfErr"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn ${perigo ? "btn-danger-cheio" : "btn-primary"}" id="cfOk">${botao}</button>`,
    aoAbrir: (el, fechar) => { $("#cfOk", el).onclick = (e) => { if (digitar && $("#cfTxt", el).value.trim().toUpperCase() !== digitar) return ($("#cfErr", el).textContent = `Digite ${digitar} para confirmar.`);
      busy(e.currentTarget, async () => { await ok(); fechar(); }); }; } });
}

/* ---------------- início ---------------- */
sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") telaLogin(); });
iniciar().catch((e) => (erroRede(e) ? telaForaDoAr() : telaLogin(errMsg(e))));

/* ---------------- Relatórios (resumo consolidado + PDF + Excel) ---------------- */
function faixaPeriodo(sel, de, ate) {
  const d = (iso) => new Date(`${iso}T00:00:00-03:00`), mais = (x, n) => new Date(x.getTime() + n * 864e5);
  const hoje = d(hojeISO()), dow = (hoje.getUTCDay() + 6) % 7; // segunda = 0 (meia-noite de Brasília = 03:00 UTC)
  const [y, m] = hojeISO().split("-").map(Number), mes = (yy, mm) => d(`${yy}-${String(mm).padStart(2, "0")}-01`);
  switch (sel) {
    case "hoje": return [hoje, mais(hoje, 1), "Hoje"];
    case "semana": return [mais(hoje, -dow), mais(hoje, 1), "Esta semana"];
    case "semana_ant": return [mais(hoje, -dow - 7), mais(hoje, -dow), "Semana passada"];
    case "mes": return [mes(y, m), mais(hoje, 1), "Este mês"];
    case "mes_ant": return [m === 1 ? mes(y - 1, 12) : mes(y, m - 1), mes(y, m), "Mês passado"];
    case "30": return [mais(hoje, -29), mais(hoje, 1), "Últimos 30 dias"];
    default: return [d(de), mais(d(ate), 1), "Período escolhido"];
  }
}
const dataBR = (x) => x.toLocaleDateString("pt-BR", { timeZone: TZ });

/* =====================================================================
   JORNADA E TEMPOS POR RESPONSÁVEL
   • Cada pessoa tem o seu expediente (padrão da empresa ou personalizado).
   • Esperas (gestor encaminhar, fila, pausas, técnico confirmar) contam em horas úteis
     do expediente de quem estava com a OS. Emergência e Alta contam corrido.
   • Serviço, deslocamento e material contam o tempo real.
   ===================================================================== */
const DIAS_SEM = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const JORNADA_PADRAO = { 1: [["07:00", "11:00"], ["13:00", "17:00"]], 2: [["07:00", "11:00"], ["13:00", "17:00"]], 3: [["07:00", "11:00"], ["13:00", "17:00"]],
  4: [["07:00", "11:00"], ["13:00", "17:00"]], 5: [["07:00", "11:00"], ["13:00", "17:00"]], 6: [["07:00", "12:00"]] };
// horário que valia numa data (ms): com o histórico (jornadas_hist) usa o vigente naquele dia; sem ele, o atual
const JH_INI = (d) => Date.parse(`${d}T00:00:00-03:00`);
function jornadaEm(uid, ts = Date.now()) {
  const pad = () => { const l = S.jh?.[""]; let r = null; if (l) for (const e of l) if (e.desde <= ts) r = e; return r?.dias || S.jornadaPadrao || JORNADA_PADRAO; };
  if (!S.jh) return { dias: (uid && S.jornadas?.[uid]) || S.jornadaPadrao || JORNADA_PADRAO, proprio: !!(uid && S.jornadas?.[uid]) };
  let e = null; if (uid) for (const x of S.jh[uid] || []) if (x.desde <= ts) e = x;
  if (e?.sem) return { dias: pad(), sem: true, desde: e.desde, id: e.id };
  if (e?.dias) return { dias: e.dias, proprio: true, desde: e.desde, id: e.id };
  return { dias: pad(), desde: e?.desde };
}
const jornadaDe = (uid) => jornadaEm(uid).dias;
const minHora = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };
const horasSemana = (j) => Object.values(j || {}).flat().reduce((s2, [a, b]) => s2 + Math.max(0, minHora(b) - minHora(a)), 0) / 60;
function minUteis(uid, a, b) {
  if (!a || !b) return 0; const t0 = +new Date(a), t1 = +new Date(b); if (!(t1 > t0)) return 0;
  const OFF = 3 * 36e5, d0 = new Date(t0 - OFF); d0.setUTCHours(0, 0, 0, 0); let dia = d0.getTime() + OFF, s = 0, j = null, jAte = -Infinity;
  const troca = S.jh ? [...(S.jh[uid] || []), ...(S.jh[""] || [])].map((e) => e.desde).sort((a, b) => a - b) : [];
  while (dia < t1) { if (!j || dia >= jAte) { j = jornadaEm(uid, dia).dias; jAte = troca.find((x) => x > dia) ?? Infinity; }
    for (const [i, f] of j[new Date(dia - OFF).getUTCDay()] || []) { const x0 = Math.max(dia + minHora(i) * 6e4, t0), x1 = Math.min(dia + minHora(f) * 6e4, t1); if (x1 > x0) s += x1 - x0; } dia += 864e5; }
  return s / 6e4;
}
async function carregarJornadas() {
  const [{ data: js }, { data: cfg }] = await Promise.all([sb.from("jornadas").select("usuario_id,dias"), sb.from("jornada_config").select("dias_padrao").maybeSingle()]);
  S.jornadas = Object.fromEntries((js || []).map((x) => [x.usuario_id, x.dias])); S.jornadaPadrao = cfg?.dias_padrao || JORNADA_PADRAO;
  const { data: h, error: eh } = await sb.from("jornadas_hist").select("id,usuario_id,desde,dias,sem_horario").order("desde");
  S.jh = eh || !h?.length ? null : h.reduce((m, x) => { (m[x.usuario_id || ""] ??= []).push({ id: x.id, desde: JH_INI(x.desde), dia: x.desde, dias: x.dias, sem: x.sem_horario }); return m; }, {});
}
const RESP = { gestor: ["Gestor", "encaminhar / direcionar", "#7E0C16"], manut: ["Manutentor", "da OS chegar até finalizar", "#1E8E4E"], tec: ["Técnico", "confirmar o serviço", "#C9A227"] };
const RESP_M = [["fila", "Fila (até iniciar)", "#A1A4A9"], ["des", "Deslocamento", "#2F6BD9"], ["mat", "Material", "#E39A12"], ["serv", "Serviço", "#1E8E4E"], ["par", "Pausas", "#C9B98F"], ["pred", "Serviço predial", "#8B6F47"]];
// Tempo de cada responsável numa OS. A soma (gestor + manutentor + técnico) é o tempo total da OS.
function temposResp(o, ats, pzs) {
  const urg = ["EMERGENCIA", "ALTA"].includes(o.prioridade), agora = new Date().toISOString();
  const real = (a, b) => (a && b ? Math.max(0, (new Date(b) - new Date(a)) / 6e4) : 0), util = (uid, a, b) => (urg ? real(a, b) : minUteis(uid, a, b));
  const fimOS = o.status === "CANCELADA" ? o.cancelada_em : null;
  const r = { gestor: 0, fila: 0, des: 0, mat: 0, serv: 0, par: 0, pred: 0, tec: 0, partes: [], urg };
  const cic = [...ats].filter((a) => a.os_id === o.id).sort((x, y) => x.ciclo - y.ciclo);
  let ant = o.aberta_em;
  cic.forEach((a, i) => {
    const ult = i === cic.length - 1, g = util(a.gestor_id, ant, a.direcionada_em); r.gestor += g; r.partes.push(["gestor", a.gestor_id, g]);
    if (a.destino === "PREDIAL") { const pr = util(null, a.direcionada_em, a.avaliado_em || fimOS || (ult ? agora : null)); r.pred += pr; r.partes.push(["manut", "PREDIAL", pr, { fila: 0 }]); ant = a.avaliado_em || ant; return; }
    const fimFila = a.iniciada_em || a.avaliado_em || fimOS || (ult ? agora : null), fl = util(a.manutentor_id, a.direcionada_em, fimFila); r.fila += fl;
    let manut = fl;
    if (a.iniciada_em) {
      const fim = a.finalizada_em || fimOS || agora, pz = pzs.filter((p) => p.atendimento_id === a.id);
      const soma = (f, fn = real) => pz.filter(f).reduce((s2, p) => s2 + fn(p.inicio, p.fim || fim), 0);
      const des = soma((p) => p.motivo === "DESLOCAMENTO"), mat = soma((p) => p.motivo === "MATERIAL"), parReal = soma((p) => !ehEtapa(p.motivo));
      const par = urg ? parReal : soma((p) => !ehEtapa(p.motivo), (x, y) => minUteis(a.manutentor_id, x, y)), serv = Math.max(0, real(a.iniciada_em, fim) - des - mat - parReal);
      r.des += des; r.mat += mat; r.serv += serv; r.par += par; manut += des + mat + serv + par;
      if (a.finalizada_em) { const t = util(o.solicitante_id, a.finalizada_em, a.avaliado_em || fimOS || (ult ? agora : null)); r.tec += t; r.partes.push(["tec", o.solicitante_id, t]); }
    }
    r.partes.push(["manut", a.manutentor_id, manut, { fila: fl }]);
    ant = a.avaliado_em || ant;
  });
  if (!cic.length) { const g = util(null, o.aberta_em, fimOS || agora); r.gestor += g; r.partes.push(["gestor", null, g]); }
  r.manut = r.fila + r.des + r.mat + r.serv + r.par + r.pred; r.total = r.gestor + r.manut + r.tec; return r;
}
// com quem a OS está agora (para pendências)
function comQuem(o, ats) {
  const a = [...ats].filter((x) => x.os_id === o.id).sort((x, y) => x.ciclo - y.ciclo).at(-1);
  if (["ABERTA", "PENDENTE DE ATENDIMENTO"].includes(o.status) || !a) return ["gestor", null, a?.avaliado_em || o.aberta_em];
  if (o.status === "AGUARDANDO CONFIRMAÇÃO") return ["tec", o.solicitante_id, a.finalizada_em];
  if (o.predial || a.destino === "PREDIAL") return ["manut", "PREDIAL", a.direcionada_em];
  return ["manut", a.manutentor_id, a.direcionada_em];
}
// Agrega por responsável e por pessoa (OS concluídas do período)
function agregarResp(lista) {
  const n = lista.length || 1, med = (k) => lista.reduce((s2, x) => s2 + x[k], 0) / n, mdn = (k) => mediana(lista.map((x) => x[k]));
  const ag = { n: lista.length, media: {}, mediana: {} };
  ["gestor", "manut", "tec", "total", "fila", "des", "mat", "serv", "par", "pred"].forEach((k) => { ag.media[k] = lista.length ? med(k) : 0; ag.mediana[k] = mdn(k); });
  const rk = (papel) => { const m = {}; lista.forEach((x) => x.partes.filter((p) => p[0] === papel && p[1]).forEach(([, uid, min, ex]) => { const e = (m[uid] ??= { uid, v: [], fila: [] }); e.v.push(min); if (ex) e.fila.push(ex.fila); }));
    return Object.values(m).map((e) => ({ uid: e.uid, nome: e.uid === "PREDIAL" ? "Serviço predial" : nomeU(e.uid), n: e.v.length, media: e.v.reduce((a, b) => a + b, 0) / e.v.length, mediana: mediana(e.v), fila: e.fila.length ? e.fila.reduce((a, b) => a + b, 0) / e.fila.length : 0 })).sort((a, b) => b.media - a.media); };
  ag.rk = { gestor: rk("gestor"), manut: rk("manut"), tec: rk("tec") };
  return ag;
}
// HTML do bloco "Tempos por responsável" (relatório e painel)
function htmlResp(ag, { compacto = false } = {}) {
  if (!ag.n) return `<div class="rx-card"><div class="rel-vazio">Ainda não há OS concluídas no período para medir os tempos por responsável.</div></div>`;
  const tot = ag.media.total || 1;
  const card = (k) => { const [rot, sub, cor] = RESP[k]; return `<button class="rsp-c" data-ir="resp" style="--rc:${cor}"><small>${rot}</small><b>${fmtMin(ag.media[k])}</b><span>${sub}</span>
    <div class="rsp-bar"><i style="width:${Math.round((ag.media[k] / tot) * 100)}%"></i></div><em>${Math.round((ag.media[k] / tot) * 100)}% do tempo total · mediana ${fmtMin(ag.mediana[k])}</em></button>`; };
  const pilha = `<div class="rsp-pilha">${["gestor", "manut", "tec"].map((k) => `<i style="flex:${ag.media[k] || 0.0001};background:${RESP[k][2]}" title="${RESP[k][0]}"></i>`).join("")}</div>
    <div class="rsp-leg">${["gestor", "manut", "tec"].map((k) => `<span><i style="background:${RESP[k][2]}"></i>${RESP[k][0]} ${Math.round((ag.media[k] / tot) * 100)}%</span>`).join("")}<span class="rsp-tot">Total médio: <b>${fmtMin(ag.media.total)}</b> por OS</span></div>`;
  const mx = (arr) => Math.max(1, ...arr.map((x) => x.media));
  const ranking = (tit, sub, papel, cor, vazio) => { const lst = ag.rk[papel], m = mx(lst);
    return `<div class="rx-card"><h4>${tit} <em>${lst.length}</em></h4><p class="rx-nota" style="margin:-6px 0 12px">${sub}</p>${lst.length ? `<div class="rx-rows">${lst.map((x, i) => `<div class="rx-row">
      <span class="rx-row-l"><span class="rx-lab"><b>${esc(x.nome)}</b><small>${x.n} OS</small></span></span>
      <div class="rx-hb"><i style="width:${(x.media / m) * 100}%;background:${cor}"></i></div><span class="rx-row-v"><b>${fmtMin(x.media)}</b></span><span class="rx-row-s">mediana ${fmtMin(x.mediana)}</span></div>`).join("")}</div>` : `<div class="rel-vazio">${vazio}</div>`}</div>`; };
  const mM = ag.media, totM = mM.manut || 1;
  const quebra = `<div class="rx-card"><h4>Tempo com o manutentor, em partes</h4><div class="rsp-pilha fina">${RESP_M.map(([k, , c]) => `<i style="flex:${mM[k] || 0.0001};background:${c}"></i>`).join("")}</div>
    <div class="rsp-leg">${RESP_M.map(([k, r, c]) => `<span><i style="background:${c}"></i>${r} <b>${fmtMin(mM[k])}</b></span>`).join("")}</div>
    <p class="rx-nota">Serviço de fato: <b>${fmtMin(mM.serv)}</b> por OS (${Math.round((mM.serv / totM) * 100)}% do tempo com o manutentor).</p></div>`;
  return `<div class="rsp-grid">${card("gestor")}${card("manut")}${card("tec")}</div>
    <div class="rx-card">${pilha}</div>
    ${compacto ? "" : quebra}
    <div class="rx-2">${ranking("Tempo para direcionar · por gestor", "Da abertura (ou devolução) até direcionar, nas horas úteis do gestor.", "gestor", RESP.gestor[2], "Sem direcionamentos no período.")}
    ${ranking("Tempo para confirmar · por técnico", "Da finalização até a confirmação, nas horas úteis de quem abriu a OS.", "tec", RESP.tec[2], "Sem confirmações no período.")}</div>
    ${ranking("Tempo com cada manutentor", "Da OS chegar até finalizar (fila + deslocamento + material + serviço + pausas).", "manut", RESP.manut[2], "Sem atendimentos no período.")}
    <p class="rx-nota">Horas úteis = expediente de cada pessoa (Controles → Horários). Emergência e Alta contam tempo corrido. Serviço, deslocamento e material contam o tempo real.</p>`;
}

async function viewRelatorios() {
  const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor")).sort((a, b) => a.nome.localeCompare(b.nome));
  $("#view").innerHTML = `<div class="content">
    <section class="card rel-filtros">
      <div class="rf-grid">
        <label class="field"><span>Período</span><select class="input" id="rPer">
          <option value="hoje">Hoje</option><option value="semana">Esta semana</option><option value="semana_ant">Semana passada</option>
          <option value="mes" selected>Este mês</option><option value="mes_ant">Mês passado</option><option value="30">Últimos 30 dias</option><option value="x">Escolher datas…</option></select></label>
        <label class="field" id="rDeL" hidden><span>De</span><input type="date" class="input" id="rDe" value="${hojeISO(-30)}"></label>
        <label class="field" id="rAteL" hidden><span>Até</span><input type="date" class="input" id="rAte" value="${hojeISO()}"></label>
        <label class="field"><span>Manutentor</span><select class="input" id="rMnt"><option value="">Todos</option>${mnts.map((u) => `<option value="${u.id}">${esc(u.nome)}</option>`).join("")}</select></label>
        <label class="field"><span>Granja</span><select class="input" id="rNuc"><option value="">Todas</option>${S.nucleos.map((n) => `<option value="${n.id}">${esc(n.nome)}</option>`).join("")}</select></label>
        <label class="field"><span>Tipo</span><select class="input" id="rTipo"><option value="">Corretivas e preventivas</option><option value="CORRETIVA">Só corretivas</option><option value="PREVENTIVA">Só preventivas</option></select></label>
        <label class="field"><span>Classificação</span><select class="input" id="rPrio"><option value="">Todas</option>${Object.entries(PRIO).map(([k, v]) => `<option value="${k}">${v.rot}</option>`).join("")}</select></label>
      </div>
      <div class="rel-acoes"><span class="muted" id="rInfo"></span><div class="grow"></div>
        <button class="btn" id="bXls">${ic("sheet")}Exportar Excel</button><button class="btn btn-primary" id="bPdf">${ic("download")}Exportar PDF</button></div>
    </section>
    <div id="relOut"><div class="stack"><div class="skel"></div><div class="skel"></div></div></div></div>`;
  $("#rPer").onchange = () => { const x = $("#rPer").value === "x"; $("#rDeL").hidden = $("#rAteL").hidden = !x; gerarRelatorio(); };
  ["rDe", "rAte", "rMnt", "rNuc", "rPrio", "rTipo"].forEach((i) => ($("#" + i).onchange = gerarRelatorio));
  $("#bPdf").onclick = (e) => busy(e.currentTarget, exportarPDF);
  $("#bXls").onclick = (e) => busy(e.currentTarget, exportarExcel);
  gerarRelatorio();
}

async function gerarRelatorio() {
  const tok = S.tok, [ini0, fim0, rotPer] = faixaPeriodo($("#rPer").value, $("#rDe").value, $("#rAte").value);
  if (!(fim0 > ini0)) return toast("Confira as datas do período.", true);
  const mnt = $("#rMnt").value, nuc = $("#rNuc").value ? +$("#rNuc").value : null, prio = $("#rPrio").value;
  const dentro = (ts) => ts && new Date(ts) >= ini0 && new Date(ts) < fim0;
  const antes = new Date(ini0.getTime() - 90 * 864e5).toISOString();
  let qL = sb.from("vw_os_lead").select("*").gte("aberta_em", ini0.toISOString()).lt("aberta_em", fim0.toISOString()).order("id");
  if (nuc) qL = qL.eq("nucleo_id", nuc); if (prio) qL = qL.eq("prioridade", prio);
  const [rL, rT, rP, rO] = await Promise.all([todas(qL),
    todas(sb.from("os_atendimentos").select("*, ordens_servico(nucleo_id,prioridade,equipamento,descricao,galpoes)").gte("direcionada_em", antes).order("id")),
    todas(sb.from("os_pausas").select("*").gte("inicio", antes).order("id")),
    todas(sb.from("ordens_servico").select("id,descricao,equipamento,galpoes,status,pausada_em,pausa_motivo,solicitante_id,predial").gte("aberta_em", ini0.toISOString()).lt("aberta_em", fim0.toISOString()).order("id"))]);
  if (tok !== S.tok) return;
  const err = rL.error || rT.error || rP.error; if (err) return toast(errMsg(err), true);
  const osInfo = Object.fromEntries(rO.data.map((o) => [o.id, o]));
  const tipo = $("#rTipo").value, prevIds = tipo ? await idsPreventivas() : new Set();
  const canceladas = rL.data.filter((r) => r.status === "CANCELADA" && filtroTipo(tipo, prevIds, r.id));
  let L = rL.data.filter((r) => r.status !== "CANCELADA" && filtroTipo(tipo, prevIds, r.id)), T = rT.data.filter((a) => a.resultado !== "CANCELADO" && (!nuc || a.ordens_servico?.nucleo_id === nuc) && (!prio || a.ordens_servico?.prioridade === prio) && filtroTipo(tipo, prevIds, a.os_id));
  if (mnt) { const osDoMnt = new Set(T.filter((a) => a.manutentor_id === mnt).map((a) => a.os_id)); L = L.filter((r) => r.manutentor_id === mnt || osDoMnt.has(r.id)); T = T.filter((a) => a.manutentor_id === mnt); }
  const pausaAt = (id) => rP.data.filter((p) => p.atendimento_id === id && p.fim).reduce((s2, p) => s2 + (new Date(p.fim) - new Date(p.inicio)) / 6e4, 0);
  const liq = (a) => minEntre(a.finalizada_em, a.iniciada_em) - pausaAt(a.id);
  const etapaAt = (id, m) => rP.data.filter((p) => p.atendimento_id === id && p.fim && (m ? p.motivo === m : ehEtapa(p.motivo))).reduce((s2, p) => s2 + (new Date(p.fim) - new Date(p.inicio)) / 6e4, 0);
  const finT = T.filter((a) => dentro(a.finalizada_em)), iniT = T.filter((a) => dentro(a.iniciada_em));
  const devol = T.filter((a) => dentro(a.avaliado_em) && ["RECUSADO", "NAO_RESOLVIDO", "DEVOLVIDO"].includes(a.resultado));
  const idsT = new Set(T.map((a) => a.id)), pz = rP.data.filter((p) => idsT.has(p.atendimento_id) && dentro(p.inicio));
  const parado = pz.filter((p) => !ehEtapa(p.motivo)).reduce((s2, p) => s2 + ((p.fim ? new Date(p.fim) : new Date()) - new Date(p.inicio)) / 6e4, 0);
  const concl = L.filter((r) => r.status === "CONCLUÍDA"), pend = L.filter((r) => r.status !== "CONCLUÍDA");
  const semInicio = pend.filter((r) => ["ABERTA", "DIRECIONADA", "PENDENTE DE ATENDIMENTO"].includes(r.status));
  const R = {
    rotPer, ini0, fim0, filtros: [["Período", `${rotPer} (${dataBR(ini0)} a ${dataBR(new Date(fim0 - 1))})`], ["Manutentor", mnt ? nomeU(mnt) : "Todos"], ["Granja", nuc ? nomeN(nuc) : "Todas"], ["Tipo", tipo === "PREVENTIVA" ? "Só preventivas" : tipo === "CORRETIVA" ? "Só corretivas" : "Todas"], ["Classificação", prio ? PRIO[prio].rot : "Todas"]],
    k: { abertas: L.length, concl: concl.length, pct: pct(concl.length, L.length), pend: pend.length, semInicio: semInicio.length, andamento: pend.length - semInicio.length,
      devol: devol.length, recusas: devol.filter((a) => a.resultado === "RECUSADO").length, naoRes: devol.filter((a) => a.resultado === "NAO_RESOLVIDO").length, admin: devol.filter((a) => a.resultado === "DEVOLVIDO").length,
      horas: finT.reduce((s2, a) => s2 + liq(a) + etapaAt(a.id), 0), servico: finT.reduce((s2, a) => s2 + liq(a), 0), desloc: finT.reduce((s2, a) => s2 + etapaAt(a.id, "DESLOCAMENTO"), 0), material: finT.reduce((s2, a) => s2 + etapaAt(a.id, "MATERIAL"), 0), atendidas: finT.length, medio: media(finT.map(liq)), resposta: media(iniT.map((a) => minEntre(a.iniciada_em, a.direcionada_em))),
      lead: media(concl.map((r) => r.min_lead_total)), parado },
  };
  const mntsR = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor") && (!mnt || u.id === mnt)).sort((a, b) => a.nome.localeCompare(b.nome));
  // líderes de apoio: só o intervalo em que de fato apoiaram (sem pausas) — o próprio banco impede sobreposição com a OS deles
  const { data: apRows } = await todas(sb.from("os_apoios").select("*").gte("inicio", antes).order("id"));
  const inter = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)) / 6e4, apoioMin = {};
  (apRows || []).forEach((ap) => { const a = finT.find((x) => x.id === ap.atendimento_id); if (!a) return;
    const i0 = Math.max(+new Date(a.iniciada_em), +new Date(ap.inicio)), i1 = Math.min(+new Date(a.finalizada_em), +new Date(ap.fim || a.finalizada_em)); if (i1 <= i0) return;
    const parado = rP.data.filter((p) => p.atendimento_id === a.id && p.fim && !ehEtapa(p.motivo)).reduce((s2, p) => s2 + inter(i0, i1, +new Date(p.inicio), +new Date(p.fim)), 0);
    apoioMin[ap.usuario_id] = (apoioMin[ap.usuario_id] || 0) + (i1 - i0) / 6e4 - parado; });
  R.k.horasApoio = Object.values(apoioMin).reduce((a, b) => a + b, 0);
  { const ac = {};   // ajudantes: mesmas horas dos atendimentos finalizados em que estavam
    finT.forEach((a) => (a.ajudantes || []).forEach((id) => { const x = (ac[id] ??= { n: 0, serv: 0, des: 0, mat: 0 }); x.n++; x.serv += liq(a); x.des += etapaAt(a.id, "DESLOCAMENTO"); x.mat += etapaAt(a.id, "MATERIAL"); }));
    R.porAj = Object.entries(ac).map(([id, x]) => [nomeAj(id), x.n, x.serv + x.des + x.mat, x.serv, x.des, x.mat]).sort((a, b) => b[2] - a[2]);
    R.k.horasAj = R.porAj.reduce((s2, l) => s2 + l[2], 0); R.k.horasHomem = R.k.horas + R.k.horasApoio + R.k.horasAj;
    R.k.comEquipe = finT.filter((a) => a.ajudantes?.length).length; }
  R.porMnt = mntsR.map((u) => { const f = finT.filter((a) => a.manutentor_id === u.id), dv = devol.filter((a) => a.manutentor_id === u.id), ii = iniT.filter((a) => a.manutentor_id === u.id);
    const pp = pz.filter((p) => p.manutentor_id === u.id && !ehEtapa(p.motivo)).reduce((s2, p) => s2 + ((p.fim ? new Date(p.fim) : new Date()) - new Date(p.inicio)) / 6e4, 0);
    return [u.nome, f.length, f.reduce((s2, a) => s2 + liq(a) + etapaAt(a.id), 0), media(f.map(liq)), media(ii.map((a) => minEntre(a.iniciada_em, a.direcionada_em))), dv.filter((a) => a.resultado === "RECUSADO").length, dv.filter((a) => a.resultado === "NAO_RESOLVIDO").length, pp,
      f.reduce((s2, a) => s2 + etapaAt(a.id, "DESLOCAMENTO"), 0), f.reduce((s2, a) => s2 + etapaAt(a.id, "MATERIAL"), 0), f.reduce((s2, a) => s2 + liq(a), 0), apoioMin[u.id] || 0]; });
  const gIds = [...new Set(L.map((r) => r.nucleo_id))].sort((a, b) => nomeN(a).localeCompare(nomeN(b)));
  R.porGranja = gIds.map((g) => { const l = L.filter((r) => r.nucleo_id === g), c = l.filter((r) => r.status === "CONCLUÍDA").length, f = finT.filter((a) => a.ordens_servico?.nucleo_id === g);
    return [nomeN(g), l.length, c, pct(c, l.length), l.length - c, media(f.map(liq))]; });
  R.porPrio = [...Object.keys(PRIO), null].map((k) => { const l = L.filter((r) => (r.prioridade ?? null) === k), c = l.filter((r) => r.status === "CONCLUÍDA");
    return [k ? PRIO[k].rot : "A classificar", l.length, c.length, pct(c.length, l.length), media(l.map((r) => r.min_ate_inicio)), media(c.map((r) => r.min_lead_total)), k]; }).filter((x) => x[1]);
  R.pendentes = pend.sort((a, b) => new Date(a.aberta_em) - new Date(b.aberta_em)).map((r) => { const o = osInfo[r.id] || {};
    return [osId(r.id), fmtDH(r.aberta_em), `${nomeN(r.nucleo_id)} · ${localCurto(r.galpoes)}`, o.equipamento || "—", o.descricao || "", r.prioridade ? PRIO[r.prioridade].rot : "A classificar",
      o.pausada_em ? "Pausada" : STATUS[r.status].rot, r.manutentor_id ? nomeU(r.manutentor_id) : "—", idade(r.aberta_em)]; });
  R.pendKeys = pend.map((r) => ({ id: r.id, prio: r.prioridade, status: r.status, pausa: osInfo[r.id]?.pausada_em }));
  R.canceladas = canceladas.sort((a, b) => b.id - a.id).map((r) => [osId(r.id), fmtDH(r.cancelada_em), nomeU(r.cancelada_por), MOTIVO_CANC[r.cancel_motivo] || "—", r.cancel_detalhe || "—", osInfo[r.id]?.descricao || "—"]);
  R.devolucoes = devol.sort((a, b) => new Date(b.avaliado_em) - new Date(a.avaliado_em)).map((a) => [osId(a.os_id), fmtDH(a.avaliado_em), a.resultado === "RECUSADO" ? "Recusada pelo manutentor" : a.resultado === "DEVOLVIDO" ? "Devolvida pelo administrador" : "Técnico: não resolvido",
    nomeU(a.manutentor_id), a.ordens_servico?.descricao || "", a.motivo_recusa || "—"]);
  // Etapas de cada OS concluída: quem estava com a OS e por quanto tempo (a soma das etapas = tempo total)
  const m = (a, b) => (a && b ? Math.max(0, (new Date(a) - new Date(b)) / 6e4) : 0);
  R.etapas = L.filter((r) => r.status === "CONCLUÍDA").map((r) => {
    const cic = rT.data.filter((a) => a.os_id === r.id).sort((a, b) => a.ciclo - b.ciclo), pzs = rP.data.filter((p) => p.os_id === r.id && p.fim);
    let ant = r.aberta_em, ges = 0, fila = 0, bruto = 0, tec = 0;
    cic.forEach((a) => { ges += m(a.direcionada_em, ant); fila += a.iniciada_em ? m(a.iniciada_em, a.direcionada_em) : m(a.avaliado_em, a.direcionada_em);
      if (a.iniciada_em && a.finalizada_em) { bruto += m(a.finalizada_em, a.iniciada_em); tec += m(a.avaliado_em, a.finalizada_em); } ant = a.avaliado_em || ant; });
    const pz = (f) => pzs.filter(f).reduce((s2, p) => s2 + m(p.fim, p.inicio), 0), des = pz((p) => p.motivo === "DESLOCAMENTO"), mat = pz((p) => p.motivo === "MATERIAL"), par = pz((p) => !ehEtapa(p.motivo));
    return { id: r.id, nuc: r.nucleo_id, gal: r.galpoes, ges, fila, des, mat, serv: Math.max(0, bruto - des - mat - par), par, tec, total: r.min_lead_total ?? m(r.confirmada_em, r.aberta_em), ciclos: cic.length };
  }).sort((a, b) => b.id - a.id);
  const E = R.etapas, med = (k) => (E.length ? E.reduce((s2, x) => s2 + x[k], 0) / E.length : 0), mediana2 = (k) => mediana(E.map((x) => x[k]));
  const ET = [["ges", "Encaminhar (da abertura até o direcionamento)", "Gestor"], ["fila", "Aguardando início (na fila)", "Manutentor"], ["des", "Deslocamento até o local", "Manutentor"],
    ["mat", "Busca de material", "Manutentor"], ["serv", "Execução do serviço", "Manutentor"], ["par", "Pausas (almoço, peça, fim do expediente…)", "Manutentor"], ["tec", "Confirmação (da finalização até a confirmação)", "Técnico / gestor (preventiva)"]];
  const totMed = med("total") || 1;
  R.etapasResumo = ET.map(([k, rot, quem]) => ({ k, rot, quem, media: med(k), mediana: mediana2(k), pct: Math.round((med(k) / totMed) * 100) }));
  R.etapasTotal = { media: med("total"), mediana: mediana2("total"), n: E.length };
  R.mntEtapas = mntsR.map((u) => { const f = finT.filter((a) => a.manutentor_id === u.id); if (!f.length) return null;
    const media = (fn) => f.reduce((s2, a) => s2 + fn(a), 0) / f.length;
    const des = media((a) => etapaAt(a.id, "DESLOCAMENTO")), mat = media((a) => etapaAt(a.id, "MATERIAL")), par = media((a) => pausaAt(a.id) - etapaAt(a.id));
    return { nome: u.nome, n: f.length, serv: media((a) => liq(a)), des, mat, par: Math.max(0, par) }; }).filter(Boolean);
  // tempos por responsável (OS concluídas) e com quem estão as que seguem em aberto
  const comInfo = (r) => ({ ...r, solicitante_id: r.solicitante_id ?? osInfo[r.id]?.solicitante_id, predial: osInfo[r.id]?.predial });
  R.respOS = L.filter((r) => r.status === "CONCLUÍDA").map((r) => ({ id: r.id, ...temposResp(comInfo(r), rT.data, rP.data) }));
  R.resp = agregarResp(R.respOS);
  const agoraISO = new Date().toISOString();
  R.comQuem = Object.fromEntries(L.filter((r) => ABERTOS.includes(r.status)).map((r) => { const [papel, uid, desde] = comQuem(comInfo(r), rT.data);
    return [r.id, { papel, uid, desde, min: ["EMERGENCIA", "ALTA"].includes(r.prioridade) ? (new Date() - new Date(desde)) / 6e4 : minUteis(uid, desde, agoraISO) }]; }));
  S.rel = R;
  desenharRelatorio(R);
}

function desenharRelatorio(R) {
  const k = R.k, soma = (arr, i) => arr.reduce((s2, l) => s2 + (+l[i] || 0), 0);
  const ini2 = (n) => String(n).split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const pbar = (p) => `<span class="pct"><span class="pbar"><i style="width:${p}%"></i></span>${p}%</span>`;
  const tabela = (tit, sub, cols, linhas, total, vazio = "Nada no período.") => `<section class="rel-bloco">
      <div class="rel-bh"><h3>${tit}</h3>${sub ? `<span>${sub}</span>` : ""}</div>
      ${linhas.length ? `<div class="tscroll"><table class="rt"><thead><tr>${cols.map((c) => `<th class="${c[1] || ""}">${c[0]}</th>`).join("")}</tr></thead>
        <tbody>${linhas.map((l) => `<tr>${l.map((v, i) => `<td class="${cols[i][1] || ""}">${v}</td>`).join("")}</tr>`).join("")}</tbody>
        ${total ? `<tfoot><tr>${total.map((v, i) => `<td class="${cols[i][1] || ""}">${v}</td>`).join("")}</tr></tfoot>` : ""}</table></div>` : `<div class="rel-vazio">${vazio}</div>`}
    </section>`;
  const hero = (rot, val, ctx, prog, alvo = "geral") => `<button class="rx-hero-c" data-ir="${alvo}"><small>${rot}</small><b>${val}</b><span>${ctx}</span>${prog != null ? `<div class="rx-prog"><i style="width:${Math.min(100, prog)}%"></i></div>` : ""}<em class="rx-ver">ver detalhes ›</em></button>`;
  const mini = (rot, val, hot = false, alvo = "geral") => `<button class="rx-mini${hot ? " hot" : ""}" data-ir="${alvo}"><small>${rot}</small><b>${val}</b></button>`;
  const sec = (n, tit, sub, corpo) => `<section class="rx-sec"><div class="rx-sec-h"><span class="rx-num">${n}</span><div><h3>${tit}</h3>${sub ? `<p>${sub}</p>` : ""}</div></div>${corpo}</section>`;
  const pilha = (partes, h = 12) => { const t = partes.reduce((a, p) => a + p[0], 0) || 1; return `<div class="rx-pilha" style="height:${h}px">${partes.filter((p) => p[0] > 0).map(([v, c, rot]) => `<i style="flex:${v / t};background:${c}" title="${rot || ""}"></i>`).join("")}</div>`; };
  const leg = (itens) => `<div class="rx-leg">${itens.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div>`;
  const pServ = pct(Math.round(k.servico), Math.round(k.horas) || 1);
  // 1. situação e classificação
  const SIT = [["Concluídas", k.concl, "#1E8E4E"], ["Em andamento", k.andamento, "#E39A12"], ["Sem início", k.semInicio, "#DF2331"]];
  const maxP = Math.max(1, ...R.porPrio.map((l) => l[1]));
  const s1 = `<div class="rx-2">
      <div class="rx-card"><h4>Situação das ${k.abertas} OS abertas no período</h4>${k.abertas ? pilha(SIT.map(([r, v, c]) => [v, c, r]), 18) : `<div class="rel-vazio">Nenhuma OS no período.</div>`}
        <div class="rx-lst">${SIT.map(([r, v, c]) => `<div><i style="background:${c}"></i><span>${r}</span><b>${v}</b><em>${pct(v, k.abertas || 1)}%</em></div>`).join("")}</div></div>
      <div class="rx-card"><h4>Por classificação</h4><div class="rx-rows">${R.porPrio.map((l) => `<div class="rx-row"><span class="rx-row-l">${sev(l[6])}</span>
          <div class="rx-hb"><i style="width:${(l[1] / maxP) * 100}%;background:#E9E1D8"></i><i style="width:${(l[2] / maxP) * 100}%;background:#1E8E4E"></i></div>
          <span class="rx-row-v"><b>${l[2]}/${l[1]}</b> concluídas</span><span class="rx-row-s">começa em ${fmtMin(l[4])}</span></div>`).join("") || `<div class="rel-vazio">Sem OS.</div>`}</div>
        ${leg([["#1E8E4E", "Concluídas"], ["#E9E1D8", "Abertas no período"]])}</div></div>`;
  // 2. onde o tempo foi gasto
  const maxE = Math.max(1, ...R.etapasResumo.map((e) => e.media));
  const s2 = R.etapas.length ? `<div class="rx-card">
      ${pilha(R.etapasResumo.map((e, i) => [e.media, ETAPA_COR[i], e.rot]), 22)}
      <div class="rx-pct">${R.etapasResumo.map((e, i) => e.media > 0 ? `<span style="flex:${e.media}">${e.pct >= 7 ? `<b style="color:${ETAPA_COR[i]}">${e.pct}%</b>` : ""}</span>` : "").join("")}</div>
      <div class="rx-rows rx-et">${R.etapasResumo.map((e, i) => `<div class="rx-row"><span class="rx-row-l"><i class="rx-dot" style="background:${ETAPA_COR[i]}"></i><span class="rx-lab"><b>${ETAPA_CURTO[i].replace(/ \(.+\)/, "")}</b><small>${e.quem}</small></span></span>
          <div class="rx-hb"><i style="width:${(e.media / maxE) * 100}%;background:${ETAPA_COR[i]}"></i></div><span class="rx-row-v"><b>${fmtMin(e.media)}</b></span><span class="rx-row-s">mediana ${fmtMin(e.mediana)}</span></div>`).join("")}</div>
      <p class="rx-nota">Média de <b>${fmtMin(R.etapasTotal.media)}</b> da abertura até a confirmação, em ${R.etapasTotal.n} OS concluídas. A soma das etapas é o tempo total; nada é contado duas vezes.</p></div>`
    : `<div class="rx-card"><div class="rel-vazio">Ainda não há OS <b>concluídas</b> no período. A divisão por etapa aparece quando a OS é confirmada.</div></div>`;
  // 3. equipe
  const s3 = R.porMnt.length ? `<div class="rx-equipe">${R.porMnt.map((l) => { const e = R.mntEtapas.find((x) => x.nome === l[0]);
      return `<div class="rx-mnt"><div class="rx-mnt-h"><span class="avatar">${esc(ini2(l[0]))}</span><div><b>${esc(l[0])}</b><small>${l[1]} OS atendidas</small></div></div>
        <div class="rx-mnt-n"><div><b>${fmtHoras(l[10])}</b><small>de serviço</small></div><div><b>${fmtMin(l[3])}</b><small>execução média</small></div><div><b>${fmtMin(l[4])}</b><small>resposta média</small></div></div>
        ${e ? pilha(MNT_PARTES.map(([k2, rot, c]) => [e[k2], c, rot]), 10) : ""}
        <div class="rx-mnt-f">${l[11] ? `<span class="tag ok">${fmtHoras(l[11])} em apoio</span>` : ""}${e ? `<span>Deslocamento ${fmtMin(e.des)} · material ${fmtMin(e.mat)} por OS</span>` : ""}${l[5] ? `<span class="tag bad">${l[5]} recusa(s)</span>` : ""}${l[6] ? `<span class="tag bad">${l[6]} não resolvida(s)</span>` : ""}</div></div>`; }).join("")}</div>
      ${leg(MNT_PARTES.map(([, rot, c]) => [c, rot]))}
      ${R.porAj.length ? `<div class="rx-card" style="margin-top:14px"><h4>Ajudantes (equipe de apoio) <em>${R.porAj.length}</em></h4><div class="rx-rows">${(() => { const mx = Math.max(1, ...R.porAj.map((l) => l[2]));
        return R.porAj.map((l) => `<div class="rx-row"><span class="rx-row-l"><span class="rx-lab"><b>${esc(l[0])}</b><small>${l[1]} atendimento(s)</small></span></span><div class="rx-hb"><i style="width:${(l[2] / mx) * 100}%;background:#8B6F47"></i></div><span class="rx-row-v"><b>${fmtHoras(l[2])}</b></span><span class="rx-row-s">serviço ${fmtHoras(l[3])}</span></div>`).join(""); })()}</div></div>` : ""}
      <p class="rx-nota"><b>Horas-homem: ${fmtHoras(k.horasHomem)}</b> = ${fmtHoras(k.horas)} dos responsáveis + ${fmtHoras(k.horasApoio || 0)} em apoio + ${fmtHoras(k.horasAj || 0)} dos ajudantes. Ninguém tem hora contada em dobro.</p>` : `<div class="rx-card"><div class="rel-vazio">Nenhum atendimento finalizado no período.</div></div>`;
  // 4. granjas
  const G = [...R.porGranja].sort((a, b) => b[1] - a[1]), maxG = Math.max(1, ...G.map((l) => l[1]));
  const s4 = `<div class="rx-card"><div class="rx-rows">${G.map((l) => `<div class="rx-row"><span class="rx-row-l"><b>${esc(l[0])}</b></span>
      <div class="rx-hb"><i style="width:${(l[1] / maxG) * 100}%;background:#F3C7C9"></i><i style="width:${(l[2] / maxG) * 100}%;background:#1E8E4E"></i></div>
      <span class="rx-row-v"><b>${l[2]}/${l[1]}</b> · ${l[3]}%</span><span class="rx-row-s">${l[4] ? `${l[4]} em aberto` : "tudo concluído"}</span></div>`).join("") || `<div class="rel-vazio">Sem OS no período.</div>`}</div>
    ${leg([["#1E8E4E", "Concluídas"], ["#F3C7C9", "Em aberto"]])}</div>`;
  // 5. pontos de atenção
  const P = R.pendentes.slice(0, 8), D = R.devolucoes.slice(0, 6);
  const s5 = `<div class="rx-2">
      <div class="rx-card"><h4>OS em aberto há mais tempo <em>${R.pendentes.length}</em></h4>${P.length ? `<div class="rx-lista">${P.map((l, i) => { const p = R.pendKeys[i] || {};
        return `<div class="rx-li"><div><div class="rx-li-t"><span class="mono">${l[0]}</span>${sev(p.prio)}</div><b>${esc(l[4] || l[3])}</b><small>${esc(l[2])} · ${p.pausa ? "pausada" : esc(l[6].toLowerCase())}${l[7] !== "—" ? ` · ${esc(l[7])}` : ""}</small></div><span class="rx-idade">${l[8]}</span></div>`; }).join("")}</div>
        ${R.pendentes.length > P.length ? `<p class="rx-nota">+${R.pendentes.length - P.length} no anexo.</p>` : ""}` : `<div class="rx-ok">${ic("check")}Todas as OS do período foram concluídas.</div>`}</div>
      <div class="rx-card"><h4>Devoluções <em>${R.devolucoes.length}</em></h4>${D.length ? `<div class="rx-lista">${D.map((l) => `<div class="rx-li"><div><div class="rx-li-t"><span class="mono">${l[0]}</span><span class="tag bad">${l[2]}</span></div><b>${esc(l[5] !== "—" ? l[5] : l[4])}</b><small>${esc(l[3])} · ${l[1]}</small></div></div>`).join("")}</div>
        ${R.devolucoes.length > D.length ? `<p class="rx-nota">+${R.devolucoes.length - D.length} no anexo.</p>` : ""}` : `<div class="rx-ok">${ic("check")}Nenhuma devolução no período.</div>`}</div></div>`;
  const s5b = R.canceladas.length ? `<div class="rx-card" style="margin-top:14px"><h4>Canceladas <em>${R.canceladas.length}</em> <small style="font-weight:500;color:var(--muted)">fora dos indicadores</small></h4><div class="rx-lista">${R.canceladas.slice(0, 5).map((l) => `<div class="rx-li"><div><div class="rx-li-t"><span class="mono">${l[0]}</span><span class="tag">${esc(l[3])}</span></div><b>${esc(l[5])}</b><small>Cancelada por ${esc(l[2])} · ${l[1]}${l[4] !== "—" ? ` · ${esc(l[4])}` : ""}</small></div></div>`).join("")}</div>${R.canceladas.length > 5 ? `<p class="rx-nota">+${R.canceladas.length - 5} no anexo.</p>` : ""}</div>` : "";
  const totG = [soma(R.porGranja, 1), soma(R.porGranja, 2), soma(R.porGranja, 4)];
  const anexo = `<details class="rx-anexo"><summary>${ic("list")}Anexo · tabelas detalhadas <small>(as mesmas do Excel)</small></summary>
    ${tabela("Ajudantes (equipe de apoio)", "mesmas horas dos atendimentos finalizados em que estavam com o líder", [["Ajudante"], ["Atendimentos", "n"], ["Horas", "n"], ["Serviço", "n"], ["Deslocamento", "n"], ["Material", "n"]],
      R.porAj.map((l) => [`<b>${esc(l[0])}</b>`, l[1], `<b>${fmtHoras(l[2])}</b>`, fmtHoras(l[3]), fmtMin(l[4]), fmtMin(l[5])]), null, "Nenhum atendimento com ajudantes no período.")}
    ${tabela("Por manutentor", "atendimentos finalizados no período", [["Manutentor"], ["OS atendidas", "n"], ["Horas trab.", "n"], ["Em apoio", "n"], ["Serviço", "n"], ["Deslocamento", "n"], ["Material", "n"], ["Serviço médio", "n"], ["Resposta média", "n"], ["Recusas", "n"], ["Não resolvidas", "n"], ["Tempo parado", "n"]],
      R.porMnt.map((l) => [`<b>${esc(l[0])}</b>`, l[1], fmtHoras(l[2]), fmtHoras(l[11]), `<b>${fmtHoras(l[10])}</b>`, fmtMin(l[8]), fmtMin(l[9]), fmtMin(l[3]), fmtMin(l[4]), l[5] || "—", l[6] || "—", fmtMin(l[7])]),
      R.porMnt.length > 1 ? ["Equipe", soma(R.porMnt, 1), fmtHoras(soma(R.porMnt, 2)), fmtHoras(soma(R.porMnt, 11)), fmtHoras(soma(R.porMnt, 10)), fmtMin(soma(R.porMnt, 8)), fmtMin(soma(R.porMnt, 9)), fmtMin(k.medio), fmtMin(k.resposta), soma(R.porMnt, 5), soma(R.porMnt, 6), fmtMin(soma(R.porMnt, 7))] : null)}
    ${tabela("Por granja", "OS abertas no período", [["Granja"], ["Abertas", "n"], ["Concluídas", "n"], ["Finalização", "n"], ["Não atend.", "n"], ["Tempo médio", "n"]],
      R.porGranja.map((l) => [`<b>${esc(l[0])}</b>`, l[1], l[2], pbar(l[3]), l[4] || "—", fmtMin(l[5])]), R.porGranja.length > 1 ? ["Total", totG[0], totG[1], pbar(pct(totG[1], totG[0])), totG[2], fmtMin(k.medio)] : null)}
    ${tabela("Por classificação", "tempos em média", [["Classificação"], ["Abertas", "n"], ["Concluídas", "n"], ["Finalização", "n"], ["Até começar", "n"], ["Lead médio", "n"]], R.porPrio.map((l) => [sev(l[6]), l[1], l[2], pbar(l[3]), fmtMin(l[4]), fmtMin(l[5])]))}
    ${R.etapas.length ? tabela("Tempo por etapa em cada OS", "OS concluídas no período", [["OS"], ["Onde"], ["Encaminhar", "n"], ["Fila", "n"], ["Deslocamento", "n"], ["Material", "n"], ["Serviço", "n"], ["Pausas", "n"], ["Confirmar", "n"], ["Total", "n"]],
      R.etapas.map((x) => [`<b>${osId(x.id)}</b>`, `${esc(nomeN(x.nuc))} · ${localCurto(x.gal)}`, fmtMin(x.ges), fmtMin(x.fila), fmtMin(x.des), fmtMin(x.mat), `<b>${fmtMin(x.serv)}</b>`, fmtMin(x.par), fmtMin(x.tec), `<b>${fmtMin(x.total)}</b>`])) : ""}
    ${tabela("OS não atendidas", `${R.pendentes.length} OS · da mais antiga para a mais nova`, [["OS"], ["Aberta há", "n"], ["Onde"], ["Equipamento"], ["Serviço", "wide"], ["Classificação"], ["Situação"], ["Manutentor"]],
      R.pendentes.map((l, i) => { const p = R.pendKeys[i] || {}; return [`<span class="mono">${l[0]}</span>`, l[8], esc(l[2]), esc(l[3]), esc(l[4]), sev(p.prio), p.pausa ? `<span class="st pausa">${ic("pause")}Pausada</span>` : stTag(p.status), esc(l[7])]; }), null, "Todas as OS do período foram concluídas.")}
    ${tabela("Canceladas", `${R.canceladas.length} no período · fora dos indicadores`, [["OS"], ["Quando"], ["Por"], ["Motivo"], ["Observação", "wide"], ["Serviço", "wide"]], R.canceladas.map((l) => [`<span class="mono">${l[0]}</span>`, l[1], esc(l[2]), esc(l[3]), esc(l[4]), esc(l[5])]), null, "Nenhuma OS cancelada no período.")}
    ${tabela("Devoluções", `${R.devolucoes.length} no período`, [["OS"], ["Quando"], ["Tipo"], ["Manutentor"], ["Serviço", "wide"], ["Motivo", "wide"]],
      R.devolucoes.map((l) => [`<span class="mono">${l[0]}</span>`, l[1], `<span class="tag bad">${l[2]}</span>`, esc(l[3]), esc(l[4]), esc(l[5])]), null, "Nenhuma devolução no período.")}</details>`;
  // pendências: com quem está cada OS em aberto
  const PC = { gestor: [], manut: [], tec: [] }; R.pendKeys.forEach((p) => { const c = R.comQuem[p.id]; if (c) PC[c.papel].push(c); });
  const pendHtml = `<div class="rsp-grid">${["gestor", "manut", "tec"].map((kk) => `<div class="rsp-c" style="--rc:${RESP[kk][2]}"><small>Com o ${RESP[kk][0].toLowerCase()}</small><b>${PC[kk].length} OS</b><span>${PC[kk].length ? `mais antiga há ${fmtMin(Math.max(...PC[kk].map((c) => c.min)))} úteis` : "nenhuma"}</span></div>`).join("")}</div>
    <div class="rx-card"><h4>OS em aberto <em>${R.pendentes.length}</em></h4>${R.pendentes.length ? `<div class="rx-lista">${R.pendentes.map((l, i) => { const p = R.pendKeys[i] || {}, c = R.comQuem[p.id];
      return `<div class="rx-li"><div><div class="rx-li-t"><span class="mono">${l[0]}</span>${sev(p.prio)}</div><b>${esc(l[4] || l[3])}</b><small>${esc(l[2])} · aberta ${l[1]}</small></div>
        ${c ? `<div class="cq" style="--rc:${RESP[c.papel][2]}"><small>Está com</small><b>${c.papel === "gestor" ? "Gestor" : c.uid === "PREDIAL" ? "Serviço predial" : esc(nomeU(c.uid))}</b><em>há ${fmtMin(c.min)}</em></div>` : ""}</div>`; }).join("")}</div>` : `<div class="rx-ok">${ic("check")}Todas as OS do período foram concluídas.</div>`}</div>`;
  const devHtml = `<div class="rx-card"><h4>Devoluções <em>${R.devolucoes.length}</em></h4>${R.devolucoes.length ? `<div class="rx-lista">${R.devolucoes.map((l) => `<div class="rx-li"><div><div class="rx-li-t"><span class="mono">${l[0]}</span><span class="tag bad">${l[2]}</span></div><b>${esc(l[5] !== "—" ? l[5] : l[4])}</b><small>${esc(l[3])} · ${l[1]}</small></div></div>`).join("")}</div>` : `<div class="rx-ok">${ic("check")}Nenhuma devolução no período.</div>`}</div>`;
  const TABS = [["geral", "Visão geral", "chart"], ["resp", "Tempos por responsável", "clock"], ["equipe", "Equipe", "users"], ["granjas", "Granjas", "pin"], ["pend", "Pendências", "alert"], ["canc", "Devoluções e canceladas", "undo"], ["tab", "Tabelas", "list"]];
  const A = R.resp.media, totA = A.total || 1;
  $("#rInfo").textContent = R.filtros[0][1];
  $("#relOut").innerHTML = `<div class="rel-doc rx">
    <header class="rel-cab rx-cab">
      <div><small>Relatório de manutenção das granjas</small><h2>${esc(R.rotPer)}</h2><p>${dataBR(R.ini0)} a ${dataBR(new Date(R.fim0 - 1))}</p></div>
      <div class="rel-chips">${R.filtros.slice(1).map(([a, b]) => `<span><em>${a}</em>${esc(b)}</span>`).join("")}</div>
    </header>
    <nav class="rx-tabs" id="rxTabs">${TABS.map(([p, r, i]) => `<button data-p="${p}" aria-pressed="false">${ic(i)}<span>${r}</span></button>`).join("")}</nav>
    <div class="rx-corpo">
      <div class="rx-pane" data-p="geral">
        <div class="rx-hero">
          ${hero("OS no período", k.abertas, `${k.concl} concluídas · ${k.pend} em aberto`, k.pct, "granjas")}
          ${hero("Horas de serviço", fmtHoras(k.servico), `de ${fmtHoras(k.horas)} trabalhadas (${pServ}%)`, pServ, "equipe")}
          ${hero("Execução média", fmtMin(k.medio), "por atendimento, só o serviço de fato", null, "equipe")}
          ${hero("Tempo até a conclusão", fmtMin(A.total || k.lead), "média por OS, por responsável →", null, "resp")}
        </div>
        <div class="rx-strip">
          ${mini("Concluídas", `${k.pct}%`, false, "granjas")}${mini("Sem início", k.semInicio, k.semInicio > 0, "pend")}${mini("Devolvidas", k.devol, k.devol > 0, "canc")}${mini("Canceladas", R.canceladas.length, false, "canc")}
          ${mini("Deslocamento", fmtHoras(k.desloc), false, "equipe")}${mini("Busca de material", fmtHoras(k.material), false, "equipe")}${mini("Tempo parado", fmtHoras(k.parado), false, "equipe")}${mini("Horas-homem", fmtHoras(k.horasHomem), false, "equipe")}
        </div>
        ${sec(1, "Com quem o tempo ficou", "Média por OS concluída. Toque para ver por pessoa.", R.resp.n ? `<div class="rsp-grid">${["gestor", "manut", "tec"].map((kk) => `<button class="rsp-c" data-ir="resp" style="--rc:${RESP[kk][2]}"><small>${RESP[kk][0]}</small><b>${fmtMin(A[kk])}</b><span>${RESP[kk][1]}</span><div class="rsp-bar"><i style="width:${Math.round((A[kk] / totA) * 100)}%"></i></div><em>${Math.round((A[kk] / totA) * 100)}% do tempo total</em></button>`).join("")}</div>` : `<div class="rx-card"><div class="rel-vazio">Sem OS concluídas no período.</div></div>`)}
        ${sec(2, "Situação das OS", "Como estão as OS abertas no período e como foram classificadas.", s1)}
      </div>
      <div class="rx-pane" data-p="resp" hidden>${sec(1, "Tempos por responsável", "Quanto tempo a OS ficou com o gestor, com o manutentor e com o técnico.", htmlResp(R.resp))}${sec(2, "Etapas da OS", "Da abertura até a confirmação, etapa por etapa (média por OS concluída).", s2)}</div>
      <div class="rx-pane" data-p="equipe" hidden>${sec(1, "Equipe", "Horas de serviço de fato e como o tempo de cada manutentor se divide.", s3)}</div>
      <div class="rx-pane" data-p="granjas" hidden>${sec(1, "Granjas", "OS abertas e concluídas em cada granja.", s4)}</div>
      <div class="rx-pane" data-p="pend" hidden>${sec(1, "Pendências", "OS do período que ainda não foram concluídas e com quem cada uma está agora.", pendHtml)}</div>
      <div class="rx-pane" data-p="canc" hidden>${sec(1, "Devoluções e canceladas", "O que voltou para o gestor e o que foi cancelado (canceladas ficam fora dos indicadores).", devHtml + s5b)}</div>
      <div class="rx-pane" data-p="tab" hidden>${anexo.replace('<details class="rx-anexo">', '<details class="rx-anexo" open>')}</div>
      <p class="rel-nota">Tempos por responsável em horas úteis do expediente de cada pessoa (Emergência e Alta: corrido). Horas-homem = responsáveis + líderes de apoio (só enquanto apoiaram) + ajudantes. Canceladas ficam fora dos indicadores. Horas de serviço = execução de fato.</p>
    </div>
  </div>`;
  const irAba = (p) => { S.relAba = p; $$("#rxTabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === p)); $$("#relOut .rx-pane").forEach((x) => (x.hidden = x.dataset.p !== p)); };
  $("#rxTabs").onclick = (e) => { const b = e.target.closest("[data-p]"); if (b) irAba(b.dataset.p); };
  $("#relOut").onclick = (e) => { const c = e.target.closest("[data-ir]"); if (!c || e.target.closest("#rxTabs")) return; irAba(c.dataset.ir); $("#rxTabs").scrollIntoView({ behavior: "smooth", block: "start" }); };
  irAba(S.relAba || "geral");
}

// Salvar arquivo: no iPhone/iPad (principalmente com o app instalado) abre o "Compartilhar" → Salvar em Arquivos;
// no Android e no computador, baixa direto.
async function salvarArquivo(blob, nome) {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  try {
    const f = new File([blob], nome, { type: blob.type });
    if (ios && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: nome }); return true; }
  } catch (e) { if (e?.name === "AbortError") return false; }
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast("Arquivo gerado: " + nome);
  return true;
}
async function logoDataURL() {
  if (C.LOGO.startsWith("data:")) return C.LOGO;
  const b = await (await fetch(C.LOGO)).blob();
  return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
}
const nomeArq = (ext) => `relatorio-manutencao_${S.rel.ini0.toLocaleDateString("sv-SE", { timeZone: TZ })}_${new Date(S.rel.fim0 - 1).toLocaleDateString("sv-SE", { timeZone: TZ })}.${ext}`;

const ETAPA_COR = ["#5B6470", "#A1A4A9", "#2F6BD9", "#E39A12", "#1E8E4E", "#C9A227", "#7C3AED"];
const ETAPA_CURTO = ["Encaminhar (gestor)", "Fila", "Deslocamento", "Material", "Serviço", "Pausas", "Confirmação (técnico)"];
const MNT_PARTES = [["serv", "Serviço", "#1E8E4E"], ["des", "Deslocamento", "#2F6BD9"], ["mat", "Material", "#E39A12"], ["par", "Pausas", "#C9A227"]];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
async function exportarPDF() {
  if (!S.rel) return;
  await carregarScript("jspdf.umd.min.js", () => window.jspdf);
  await carregarScript("jspdf.plugin.autotable.min.js", () => window.jspdf?.jsPDF?.API?.autoTable);
  const R = S.rel, k = R.k, { jsPDF } = window.jspdf, doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const W = 210, M = 14, CW = W - 2 * M, VERM = [223, 35, 49], TINTA = [34, 27, 23], CINZA = [124, 113, 105], VINHO = [126, 12, 22], OURO = [242, 181, 27], LINHA = [230, 224, 216], TRILHO = [242, 237, 231];
  const logo = await logoDataURL();
  let y = 0;
  const T = (txt, x, yy, o = {}) => { doc.setFont("helvetica", o.b ? "bold" : "normal"); doc.setFontSize(o.s || 8); doc.setTextColor(...(o.c || TINTA)); doc.text(txt, x, yy, o.al ? { align: o.al } : undefined); };
  const novaPag = () => { doc.addPage(); y = 18; };
  const cabe = (h) => { if (y + h > 280) novaPag(); };
  const secTit = (n, tit, sub) => { cabe(30); doc.setFillColor(...VERM); doc.circle(M + 3.2, y - 1.4, 3.2, "F"); T(String(n), M + 3.2, y - 0.1, { s: 8.5, b: true, c: [255, 255, 255], al: "center" });
    T(tit, M + 9, y, { s: 12.5, b: true }); if (sub) T(sub, M + 9, y + 4.8, { s: 7.8, c: CINZA }); y += sub ? 10.5 : 7.5; };
  const pilha = (x, yy, w, h, partes) => { const tot = partes.reduce((a, p) => a + p[0], 0); doc.setFillColor(...TRILHO); doc.rect(x, yy, w, h, "F"); if (!tot) return; let cx = x;
    partes.forEach(([v, cor]) => { const ww = (v / tot) * w; if (ww <= 0) return; doc.setFillColor(...rgb(cor)); doc.rect(cx, yy, ww, h, "F"); cx += ww; }); };
  const hb = (x, yy, w, h, partes) => { doc.setFillColor(...TRILHO); doc.roundedRect(x, yy, w, h, h / 2, h / 2, "F");
    partes.forEach(([f, cor]) => { const ww = Math.max(0, Math.min(1, f)) * w; if (ww > 0.3) { doc.setFillColor(...rgb(cor)); doc.roundedRect(x, yy, ww, h, h / 2, h / 2, "F"); } }); };
  const legenda = (x, yy, itens, passo) => { itens.forEach(([cor, txt], i) => { const cx = x + i * passo; doc.setFillColor(...rgb(cor)); doc.rect(cx, yy - 2.5, 2.8, 2.8, "F"); T(txt, cx + 4, yy, { s: 7.5 }); }); };
  const cartao = (x, yy, w, h) => { doc.setDrawColor(...LINHA); doc.setLineWidth(0.25); doc.setFillColor(255, 255, 255); doc.roundedRect(x, yy, w, h, 2.5, 2.5, "FD"); };
  const tabela = (tit, head, body, cols = {}) => {
    cabe(24); if (tit) { T(tit, M, y, { s: 10, b: true }); y += 2.5; }
    doc.autoTable({ startY: y, head: [head], body: body.length ? body : [[{ content: "Nada no período.", colSpan: head.length, styles: { halign: "center", textColor: CINZA } }]], margin: { left: M, right: M },
      styles: { font: "helvetica", fontSize: 7.8, cellPadding: 1.7, textColor: TINTA, lineColor: LINHA, lineWidth: 0.1 },
      headStyles: { fillColor: VINHO, textColor: 255, fontStyle: "bold" }, alternateRowStyles: { fillColor: [251, 248, 244] }, columnStyles: cols });
    y = doc.lastAutoTable.finalY + 8; };
  const dir = (...ix) => Object.fromEntries(ix.map((i) => [i, { halign: "right" }]));

  // ---------- cabeçalho
  doc.setFillColor(...VINHO); doc.rect(0, 0, W, 34, "F"); doc.setFillColor(...OURO); doc.rect(0, 34, W, 1.3, "F");
  doc.addImage(logo, "PNG", M, 8, 36, 18);
  T("RELATÓRIO DE MANUTENÇÃO DAS GRANJAS", 56, 12.5, { s: 8, b: true, c: [246, 210, 122] });
  T(R.rotPer, 56, 20, { s: 17, b: true, c: [255, 255, 255] });
  T(`${dataBR(R.ini0)} a ${dataBR(new Date(R.fim0 - 1))} · ${C.NOME_EMPRESA}`, 56, 26.5, { s: 9, c: [232, 214, 214] });
  T(`Gerado em ${new Date().toLocaleString("pt-BR", { timeZone: TZ })} por ${S.eu.nome}`, 56, 31, { s: 7.5, c: [205, 180, 180] });
  y = 42; T(R.filtros.slice(1).map(([a, b]) => `${a}: ${b}`).join("     "), M, y, { s: 8, c: CINZA }); y += 6;

  // ---------- destaques
  const pServ = pct(Math.round(k.servico), Math.round(k.horas) || 1);
  const HERO = [["OS NO PERÍODO", String(k.abertas), `${k.concl} concluídas · ${k.pend} em aberto`, k.pct], ["HORAS DE SERVIÇO", fmtHoras(k.servico), `de ${fmtHoras(k.horas)} trabalhadas (${pServ}%)`, pServ],
    ["EXECUÇÃO MÉDIA", fmtMin(k.medio), "por atendimento, só o serviço", null], ["TEMPO ATÉ A CONCLUSÃO", fmtMin(k.lead), "média da abertura à confirmação", null]];
  const hw = (CW - 9) / 4, hh = 30;
  HERO.forEach(([l, v, ctx, prog], i) => { const x = M + i * (hw + 3); cartao(x, y, hw, hh);
    T(l, x + 4, y + 6, { s: 6.8, b: true, c: CINZA }); T(v, x + 4, y + 16, { s: 18, b: true }); doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); T(doc.splitTextToSize(ctx, hw - 8).slice(0, prog != null ? 1 : 2), x + 4, y + 21.5, { s: 7.2, c: CINZA });
    if (prog != null) hb(x + 4, y + 24.5, hw - 8, 2, [[prog / 100, "#1E8E4E"]]); });
  y += hh + 4;
  const MINI = [["Concluídas", `${k.pct}%`], ["Sem início", String(k.semInicio), k.semInicio > 0], ["Devolvidas", String(k.devol), k.devol > 0], ["Resposta média", fmtMin(k.resposta)],
    ["Deslocamento", fmtHoras(k.desloc)], ["Material", fmtHoras(k.material)], ["Tempo parado", fmtHoras(k.parado)], ["Horas-homem", fmtHoras(k.horasHomem)]];
  const mw = CW / MINI.length; doc.setFillColor(250, 248, 245); doc.setDrawColor(...LINHA); doc.roundedRect(M, y, CW, 13, 2, 2, "FD");
  MINI.forEach(([l, v, hot], i) => { const x = M + i * mw; if (i) { doc.setDrawColor(...LINHA); doc.line(x, y + 2, x, y + 11); }
    T(l, x + 3, y + 4.8, { s: 6.6, c: CINZA }); T(v, x + 3, y + 10.3, { s: 10, b: true, c: hot ? VERM : TINTA }); });
  y += 21;

  // ---------- 1. situação
  secTit(1, "Situação das OS", "Como estão as OS abertas no período e como foram classificadas.");
  const colW = (CW - 6) / 2, y0 = y, ch = 46; cartao(M, y, colW, ch); cartao(M + colW + 6, y, colW, ch);
  T(`Situação das ${k.abertas} OS abertas`, M + 4, y + 6, { s: 8.5, b: true });
  const SIT = [["Concluídas", k.concl, "#1E8E4E"], ["Em andamento", k.andamento, "#E39A12"], ["Sem início", k.semInicio, "#DF2331"]];
  pilha(M + 4, y + 10, colW - 8, 6, SIT.map(([, v, c]) => [v, c]));
  SIT.forEach(([r, v, c], i) => { const yy = y + 24 + i * 6.5; doc.setFillColor(...rgb(c)); doc.rect(M + 4, yy - 2.6, 2.8, 2.8, "F"); T(r, M + 9, yy, { s: 8.2 });
    T(String(v), M + colW - 22, yy, { s: 8.5, b: true, al: "right" }); T(`${pct(v, k.abertas || 1)}%`, M + colW - 4, yy, { s: 8, c: CINZA, al: "right" }); });
  const xr = M + colW + 6; T("Por classificação", xr + 4, y + 6, { s: 8.5, b: true });
  const maxP = Math.max(1, ...R.porPrio.map((l) => l[1]));
  R.porPrio.slice(0, 5).forEach((l, i) => { const yy = y + 13 + i * 6.6; T(l[0], xr + 4, yy, { s: 7.8, b: true, c: l[6] === "EMERGENCIA" ? VERM : TINTA });
    hb(xr + 30, yy - 2.3, colW - 78, 2.6, [[l[1] / maxP, "#E5DCD2"], [l[2] / maxP, "#1E8E4E"]]); T(`${l[2]}/${l[1]}`, xr + colW - 31, yy, { s: 7.8, b: true, al: "right" });
    T(`início ${fmtMin(l[4])}`, xr + colW - 3.5, yy, { s: 6.4, c: CINZA, al: "right" }); });
  y = y0 + ch + 9;

  // ---------- 2. onde o tempo foi gasto
  secTit(2, "Onde o tempo foi gasto", "Da abertura até a confirmação: quanto tempo a OS passou em cada etapa (média por OS concluída).");
  if (R.etapas.length) {
    cabe(78); const yb = y; cartao(M, y, CW, 74);
    pilha(M + 4, y + 4, CW - 8, 8, R.etapasResumo.map((e, i) => [e.media, ETAPA_COR[i]]));
    let cx = M + 4; const tot = R.etapasResumo.reduce((a, e) => a + e.media, 0) || 1;
    R.etapasResumo.forEach((e) => { const w = (e.media / tot) * (CW - 8); if (w > 9) T(`${e.pct}%`, cx + w / 2, y + 9.4, { s: 7.5, b: true, c: [255, 255, 255], al: "center" }); cx += w; });
    const maxE = Math.max(1, ...R.etapasResumo.map((e) => e.media));
    R.etapasResumo.forEach((e, i) => { const yy = y + 19 + i * 7.2; doc.setFillColor(...rgb(ETAPA_COR[i])); doc.rect(M + 4, yy - 2.7, 2.8, 2.8, "F");
      T(ETAPA_CURTO[i].replace(/ \(.+\)/, ""), M + 9, yy, { s: 8, b: true }); T(e.quem, M + 9, yy + 3, { s: 6.3, c: CINZA });
      hb(M + 58, yy - 2.2, CW - 112, 2.8, [[e.media / maxE, ETAPA_COR[i]]]); T(fmtMin(e.media), M + CW - 32, yy, { s: 8, b: true, al: "right" }); T(`${e.pct}%`, M + CW - 4, yy, { s: 7.5, c: CINZA, al: "right" }); });
    y = yb + 74 + 3; T(`Média de ${fmtMin(R.etapasTotal.media)} da abertura até a confirmação, em ${R.etapasTotal.n} OS concluídas. A soma das etapas é o tempo total; nada é contado duas vezes.`, M, y + 2, { s: 7.3, c: CINZA }); y += 10;
  } else { T("Ainda não há OS concluídas no período. A divisão por etapa aparece quando a OS é confirmada.", M, y + 2, { s: 8, c: CINZA }); y += 10; }

  // ---------- 3. equipe
  novaPag();
  secTit(3, "Tempos por responsável", "Média por OS concluída, nas horas úteis de quem estava com a OS (Emergência e Alta: corrido).");
  if (R.resp.n) { const AR = R.resp, tt = AR.media.total || 1;
    cabe(30); const bw = CW - 8; cartao(M, y, CW, 22); let bx = M + 4;
    ["gestor", "manut", "tec"].forEach((kk) => { const w = (AR.media[kk] / tt) * bw; if (w > 0) { doc.setFillColor(...rgb(RESP[kk][2])); doc.rect(bx, y + 4, w, 7, "F"); if (w > 18) T(`${RESP[kk][0]} ${Math.round((AR.media[kk] / tt) * 100)}%`, bx + w / 2, y + 8.9, { s: 7.5, b: true, c: [255, 255, 255], al: "center" }); bx += w; } });
    T(`Gestor ${fmtMin(AR.media.gestor)}   ·   Manutentor ${fmtMin(AR.media.manut)}   ·   Técnico ${fmtMin(AR.media.tec)}   ·   Total ${fmtMin(AR.media.total)} por OS`, M + 4, y + 17, { s: 8, b: true }); y += 28;
    tabela("Tempo para direcionar · por gestor", ["Gestor", "OS", "Média", "Mediana"], AR.rk.gestor.map((x) => [x.nome, x.n, fmtMin(x.media), fmtMin(x.mediana)]), dir(1, 2, 3));
    tabela("Tempo para confirmar · por técnico", ["Técnico (quem abriu)", "OS", "Média", "Mediana"], AR.rk.tec.map((x) => [x.nome, x.n, fmtMin(x.media), fmtMin(x.mediana)]), dir(1, 2, 3));
    tabela("Tempo com cada manutentor (da OS chegar até finalizar)", ["Manutentor", "OS", "Média na mão", "Fila média", "Mediana"], AR.rk.manut.map((x) => [x.nome, x.n, fmtMin(x.media), fmtMin(x.fila), fmtMin(x.mediana)]), dir(1, 2, 3, 4));
  } else { T("Sem OS concluídas no período.", M, y + 2, { s: 8, c: CINZA }); y += 10; }
  novaPag();
  secTit(4, "Equipe", "Horas de serviço de fato e como o tempo de cada manutentor se divide.");
  if (R.porMnt.length) {
    R.porMnt.forEach((l) => { cabe(24); const e = R.mntEtapas.find((x) => x.nome === l[0]); cartao(M, y, CW, 21);
      T(l[0], M + 4, y + 6.5, { s: 10, b: true }); T(`${l[1]} OS atendidas${l[11] ? ` · ${fmtHoras(l[11])} em apoio` : ""}${l[5] ? ` · ${l[5]} recusa(s)` : ""}${l[6] ? ` · ${l[6]} não resolvida(s)` : ""}`, M + 4, y + 11, { s: 7.3, c: l[5] || l[6] ? VERM : CINZA });
      [["de serviço", fmtHoras(l[10]), [30, 130, 78]], ["execução média", fmtMin(l[3]), TINTA], ["resposta média", fmtMin(l[4]), TINTA]].forEach(([r, v, c], i) => { const x = M + 88 + i * 31;
        T(v, x, y + 7, { s: 11, b: true, c }); T(r, x, y + 11, { s: 6.6, c: CINZA }); });
      if (e) pilha(M + 4, y + 14.5, CW - 8, 3.2, MNT_PARTES.map(([k2, , c]) => [e[k2], c]));
      y += 24; });
    legenda(M, y, MNT_PARTES.map(([, rot, c]) => [c, rot]), 30); y += 7;
    T(`Horas-homem: ${fmtHoras(k.horasHomem)} = ${fmtHoras(k.horas)} dos responsáveis + ${fmtHoras(k.horasApoio || 0)} em apoio + ${fmtHoras(k.horasAj || 0)} dos ajudantes (sem dupla contagem).`, M, y, { s: 7.6, b: true }); y += 7;
    if (R.porAj.length) tabela("Ajudantes (equipe de apoio)", ["Ajudante", "Atendimentos", "Horas", "Serviço", "Deslocamento", "Material"], R.porAj.map((l) => [l[0], l[1], fmtHoras(l[2]), fmtHoras(l[3]), fmtMin(l[4]), fmtMin(l[5])]), dir(1, 2, 3, 4, 5));
  } else { T("Nenhum atendimento finalizado no período.", M, y + 2, { s: 8, c: CINZA }); y += 10; }

  // ---------- 4. granjas
  const G = [...R.porGranja].sort((a, b) => b[1] - a[1]), maxG = Math.max(1, ...G.map((l) => l[1]));
  secTit(5, "Granjas", "OS abertas e concluídas em cada granja.");
  cabe(10 + G.length * 6.4); cartao(M, y, CW, 6 + G.length * 6.4 + 2);
  G.forEach((l, i) => { const yy = y + 7 + i * 6.4; T(l[0], M + 4, yy, { s: 8, b: true });
    hb(M + 38, yy - 2.3, CW - 92, 2.8, [[l[1] / maxG, "#F3C7C9"], [l[2] / maxG, "#1E8E4E"]]);
    T(`${l[2]}/${l[1]} · ${l[3]}%`, M + CW - 28, yy, { s: 7.8, b: true, al: "right" }); T(l[4] ? `${l[4]} em aberto` : "concluído", M + CW - 4, yy, { s: 6.8, c: l[4] ? VERM : CINZA, al: "right" }); });
  y += 6 + G.length * 6.4 + 5; legenda(M, y, [["#1E8E4E", "Concluídas"], ["#F3C7C9", "Em aberto"]], 30); y += 9;

  // ---------- 5. pontos de atenção
  secTit(6, "Pontos de atenção", "O que ainda está em aberto e o que voltou para o gestor.");
  tabela(`OS em aberto há mais tempo (${R.pendentes.length})`, ["OS", "Há", "Onde", "Serviço", "Classif.", "Situação", "Manutentor"],
    R.pendentes.slice(0, 12).map((l) => [l[0], l[8], l[2], l[4], l[5], l[6], l[7]]), { 3: { cellWidth: 52 } });
  if (R.pendentes.length > 12) { T(`+${R.pendentes.length - 12} OS em aberto no anexo.`, M, y - 4, { s: 7, c: CINZA }); y += 2; }
  if (R.canceladas.length) tabela(`Canceladas (${R.canceladas.length}) · fora dos indicadores`, ["OS", "Quando", "Por", "Motivo", "Observação"], R.canceladas.slice(0, 10).map((l) => [l[0], l[1], l[2], l[3], l[4]]), { 4: { cellWidth: 50 } });
  tabela(`Devoluções (${R.devolucoes.length})`, ["OS", "Quando", "Tipo", "Manutentor", "Motivo"], R.devolucoes.slice(0, 10).map((l) => [l[0], l[1], l[2], l[3], l[5] !== "—" ? l[5] : l[4]]), { 4: { cellWidth: 62 } });

  // ---------- anexo
  novaPag(); doc.setFillColor(...VINHO); doc.rect(M, y - 6, 3, 9, "F"); T("Anexo · dados detalhados", M + 6, y + 0.5, { s: 14, b: true }); T("As mesmas informações do Excel, em tabelas.", M + 6, y + 5.5, { s: 8, c: CINZA }); y += 13;
  tabela("Por manutentor", ["Manutentor", "OS", "Horas trab.", "Em apoio", "Serviço", "Desloc.", "Material", "Serviço médio", "Resposta", "Recusas", "Não res.", "Parado"],
    R.porMnt.map((l) => [l[0], l[1], fmtHoras(l[2]), fmtHoras(l[11]), fmtHoras(l[10]), fmtMin(l[8]), fmtMin(l[9]), fmtMin(l[3]), fmtMin(l[4]), l[5], l[6], fmtMin(l[7])]), dir(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11));
  tabela("Por granja", ["Granja", "Abertas", "Concluídas", "% finalização", "Em aberto", "Tempo médio"], R.porGranja.map((l) => [l[0], l[1], l[2], l[3] + "%", l[4], fmtMin(l[5])]), dir(1, 2, 3, 4, 5));
  tabela("Por classificação", ["Classificação", "Abertas", "Concluídas", "% finalização", "Até começar", "Lead médio"], R.porPrio.map((l) => [l[0], l[1], l[2], l[3] + "%", fmtMin(l[4]), fmtMin(l[5])]), dir(1, 2, 3, 4, 5));
  if (R.etapas.length) {
    tabela("Etapas: média e mediana por OS", ["Etapa", "Quem está com a OS", "Média", "Mediana", "% do total"],
      [...R.etapasResumo.map((e) => [e.rot, e.quem, fmtMin(e.media), fmtMin(e.mediana), e.pct + "%"]), ["Tempo total (da abertura até a confirmação)", "", fmtMin(R.etapasTotal.media), fmtMin(R.etapasTotal.mediana), "100%"]], dir(2, 3, 4));
    tabela("Tempo por etapa em cada OS concluída", ["OS", "Onde", "Encaminhar", "Fila", "Desloc.", "Material", "Serviço", "Pausas", "Confirmar", "Total"],
      R.etapas.map((x) => [osId(x.id), `${nomeN(x.nuc)} · ${localCurto(x.gal)}`, fmtMin(x.ges), fmtMin(x.fila), fmtMin(x.des), fmtMin(x.mat), fmtMin(x.serv), fmtMin(x.par), fmtMin(x.tec), fmtMin(x.total)]), dir(2, 3, 4, 5, 6, 7, 8, 9));
  }
  if (R.pendentes.length > 12) tabela(`Todas as OS em aberto (${R.pendentes.length})`, ["OS", "Aberta em", "Onde", "Serviço", "Classif.", "Situação", "Manutentor", "Há"], R.pendentes.map((l) => [l[0], l[1], l[2], l[4], l[5], l[6], l[7], l[8]]), { 3: { cellWidth: 44 } });
  if (R.devolucoes.length > 10) tabela(`Todas as devoluções (${R.devolucoes.length})`, ["OS", "Quando", "Tipo", "Manutentor", "Serviço", "Motivo"], R.devolucoes, { 4: { cellWidth: 40 }, 5: { cellWidth: 44 } });
  cabe(14); T(doc.splitTextToSize("Horas de serviço = execução de fato (Iniciar a Finalizar, sem deslocamento, material e pausas). Horas trabalhadas = serviço + deslocamento + material. Percentuais sobre as OS abertas no período; horas e tempos sobre os atendimentos finalizados no período.", CW), M, y, { s: 7.2, c: CINZA });

  // ---------- rodapé
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setDrawColor(...LINHA); doc.setLineWidth(0.3); doc.line(M, 287, W - M, 287);
    T(`${C.NOME_EMPRESA} · Relatório de manutenção das granjas · ${R.rotPer}`, M, 291.5, { s: 7, c: CINZA }); T(`Página ${i} de ${n}`, W - M, 291.5, { s: 7, c: CINZA, al: "right" }); }
  await salvarArquivo(doc.output("blob"), nomeArq("pdf"));
}

async function exportarExcel() {
  if (!S.rel) return;
  await carregarScript("xlsx.mini.min.js", () => window.XLSX);
  const R = S.rel, k = R.k, X = window.XLSX, wb = X.utils.book_new();
  const h = (m) => (m == null ? null : Math.round((m / 60) * 100) / 100), mi = (m) => (m == null ? null : Math.round(m));
  const aba = (nome, linhas, larguras) => { const ws = X.utils.aoa_to_sheet(linhas); ws["!cols"] = larguras.map((w) => ({ wch: w })); X.utils.book_append_sheet(wb, ws, nome); };
  aba("Resumo", [["Relatório de Manutenção das Granjas"], [C.NOME_EMPRESA], [`Gerado em ${new Date().toLocaleString("pt-BR", { timeZone: TZ })} por ${S.eu.nome}`], [],
    ...R.filtros, [], ["Indicador", "Valor", "Observação"],
    ["OS abertas", k.abertas, "no período"], ["Concluídas", k.concl, ""], ["% finalização", k.pct / 100, "concluídas ÷ abertas"],
    ["Não atendidas", k.pend, `${k.semInicio} sem início · ${k.andamento} em andamento`], ["Devolvidas", k.devol, `${k.recusas} recusadas · ${k.naoRes} não resolvidas`],
    ["Horas trabalhadas (h)", h(k.horas), "Iniciar → Finalizar, menos pausas"], ["Atendimentos finalizados", k.atendidas, ""],
    ["Tempo médio de atendimento (min)", mi(k.medio), "execução líquida"], ["Resposta média (min)", mi(k.resposta), "direcionamento → início"],
    ["Lead médio (min)", mi(k.lead), "abertura → confirmação"], ["Tempo parado (h)", h(k.parado), "pausas"]], [34, 22, 44]);
  wb.Sheets.Resumo["B" + (R.filtros.length + 9)].z = "0%";
  aba("Etapas (resumo)", [["Etapa", "Quem está com a OS", "Média por OS (min)", "Mediana (min)", "% do tempo total"], ...R.etapasResumo.map((e) => [e.rot, e.quem, Math.round(e.media), Math.round(e.mediana), e.pct / 100]),
    ["Tempo total (da abertura até a confirmação)", "", Math.round(R.etapasTotal.media), Math.round(R.etapasTotal.mediana), 1]], [40, 28, 18, 14, 16]);
  aba("Etapas por OS", [["OS", "Granja", "Local", "Atendimentos", "Encaminhar (min)", "Fila (min)", "Deslocamento (min)", "Material (min)", "Serviço (min)", "Pausas (min)", "Confirmar (min)", "Total (min)"],
    ...R.etapas.map((x) => [osId(x.id), nomeN(x.nuc), localCurto(x.gal), x.ciclos, ...["ges", "fila", "des", "mat", "serv", "par", "tec", "total"].map((k) => Math.round(x[k]))])], [10, 16, 18, 13, 16, 11, 18, 14, 13, 12, 15, 11]);
  aba("Tempos por responsável", [["OS", "Gestor (min)", "Fila (min)", "Deslocamento (min)", "Material (min)", "Serviço (min)", "Pausas (min)", "Manutentor total (min)", "Técnico (min)", "Total (min)", "Corrido? (Emerg./Alta)"],
    ...R.respOS.map((x) => [osId(x.id), ...["gestor", "fila", "des", "mat", "serv", "par", "manut", "tec", "total"].map((kk) => Math.round(x[kk])), x.urg ? "sim" : "não"])], [10, 12, 10, 16, 13, 12, 12, 20, 12, 11, 20]);
  aba("Ranking de tempos", [["Papel", "Pessoa", "OS", "Média (min)", "Mediana (min)"], ...["gestor", "tec", "manut"].flatMap((pp) => R.resp.rk[pp].map((x) => [RESP[pp][0], x.nome, x.n, Math.round(x.media), Math.round(x.mediana)]))], [14, 30, 8, 14, 14]);
  aba("Ajudantes", [["Ajudante", "Atendimentos", "Horas (h)", "Serviço (h)", "Deslocamento (h)", "Material (h)"], ...R.porAj.map((l) => [l[0], l[1], ...[2, 3, 4, 5].map((i) => Math.round((l[i] / 60) * 100) / 100)])], [26, 14, 12, 12, 16, 12]);
  aba("Por manutentor", [["Manutentor", "OS atendidas", "Horas trabalhadas (h)", "Horas em apoio (h)", "Horas de serviço (h)", "Deslocamento (h)", "Material (h)", "Serviço médio (min)", "Resposta média (min)", "Recusas", "Não resolvidas", "Tempo parado (h)"],
    ...R.porMnt.map((l) => [l[0], l[1], h(l[2]), h(l[11]), h(l[10]), h(l[8]), h(l[9]), mi(l[3]), mi(l[4]), l[5], l[6], h(l[7])])], [26, 13, 20, 16, 18, 16, 13, 18, 20, 10, 14, 17]);
  aba("Por granja", [["Granja", "Abertas", "Concluídas", "% finalização", "Não atendidas", "Tempo médio (min)"], ...R.porGranja.map((l) => [l[0], l[1], l[2], l[3] / 100, l[4], mi(l[5])])], [18, 10, 12, 14, 14, 18]);
  aba("Por classificação", [["Classificação", "Abertas", "Concluídas", "% finalização", "Até começar (min)", "Lead médio (min)"], ...R.porPrio.map((l) => [l[0], l[1], l[2], l[3] / 100, mi(l[4]), mi(l[5])])], [16, 10, 12, 14, 18, 17]);
  aba("OS não atendidas", [["OS", "Aberta em", "Onde", "Equipamento", "Serviço", "Classificação", "Situação", "Manutentor", "Há"], ...R.pendentes], [10, 16, 26, 24, 40, 14, 22, 22, 10]);
  aba("Devoluções", [["OS", "Quando", "Tipo", "Manutentor", "Serviço", "Motivo"], ...R.devolucoes], [10, 16, 24, 22, 40, 40]);
  aba("Canceladas", [["OS", "Quando", "Por", "Motivo", "Observação", "Serviço"], ...R.canceladas], [10, 16, 22, 34, 34, 40]);
  ["Por granja", "Por classificação"].forEach((n) => { const ws = wb.Sheets[n]; for (let r = 2; r <= 40; r++) if (ws["D" + r]) ws["D" + r].z = "0%"; });
  await salvarArquivo(new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nomeArq("xlsx"));
}

/* ---------------- Controles (ADMIN): materiais por carro e jornada ---------------- */
const dhCompleta = (ts) => (ts ? new Date(ts).toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", "") : "");
const localMat = (g) => ((g || []).length ? local(g) : "Núcleo todo");
const PERIODOS = `<option value="hoje">Hoje</option><option value="semana">Esta semana</option><option value="semana_ant">Semana passada</option>
  <option value="mes" selected>Este mês</option><option value="mes_ant">Mês passado</option><option value="30">Últimos 30 dias</option><option value="x">Escolher datas…</option>`;
function filtroPeriodoHTML(p) {
  return `<label class="field"><span>Período</span><select class="input" id="${p}Per">${PERIODOS}</select></label>
    <label class="field" id="${p}DeL" hidden><span>De</span><input type="date" class="input" id="${p}De" value="${hojeISO(-30)}"></label>
    <label class="field" id="${p}AteL" hidden><span>Até</span><input type="date" class="input" id="${p}Ate" value="${hojeISO()}"></label>`;
}
const lerPeriodo = (p) => faixaPeriodo($(`#${p}Per`).value, $(`#${p}De`).value, $(`#${p}Ate`).value);

const abasCtl = (sel) => `<div class="seg" id="cAba">${[["mat", "Materiais dos carros"], ["baixa", "Baixa no sistema"], ["jor", "Jornada e pausas"], ["hor", "Horários"], ["sis", "Sistema"], ...(tem("admin") ? [["ava", "Avaliações"]] : [])]
  .map(([k, r]) => `<button data-a="${k}" aria-pressed="${k === sel}">${r}${k === "ava" ? `<b class="ava-n" id="avaN" hidden></b>` : ""}</button>`).join("")}</div>`;
/* ---------------- avaliações do app (admin) ---------------- */
async function viewAvaliacoes() {
  S.abaCtl = "ava"; const F = (S.avaF ||= { tipo: "", so: "" });
  $("#view").innerHTML = `<div class="content">${abasCtl("ava")}<div id="avaOut"><div class="skel"></div></div></div>`;
  $("#cAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewControles(b.dataset.a); };
  const { data, error } = await sb.from("app_avaliacoes").select("*").order("criado_em", { ascending: false }).limit(500);
  if (error) { $("#avaOut").innerHTML = `<div class="note"><b>Falta instalar a atualização do banco.</b> Rode o arquivo <b>17_aviso_e_avaliacao.sql</b> no SQL Editor do Supabase (uma vez).</div>`; return; }
  const todas = data || [], novas = todas.filter((a) => !a.lida).length, media = todas.length ? todas.reduce((t, a) => t + a.nota, 0) / todas.length : 0;
  const d30 = todas.filter((a) => Date.now() - new Date(a.criado_em) < 30 * 864e5);
  const cont = (t) => todas.filter((a) => a.tipo === t).length;
  const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const TIPO = { SUGESTAO: ["Sugestão", "s"], PROBLEMA: ["Problema", "p"], ELOGIO: ["Elogio", "e"] };
  const lst = todas.filter((a) => (!F.tipo || a.tipo === F.tipo) && (!F.so || !a.lida));
  $("#avaOut").innerHTML = `
    <div class="ctl-res">
      <div><small>Nota média</small><b>${todas.length ? media.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "—"} <span class="ava-cara">${todas.length ? CARAS[Math.round(media) - 1][0] : ""}</span></b><span>de 5 · ${todas.length} avaliação(ões)</span></div>
      <div><small>Últimos 30 dias</small><b>${d30.length}</b><span>${d30.length ? "média " + (d30.reduce((t, a) => t + a.nota, 0) / d30.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "nenhuma ainda"}</span></div>
      <div><small>Não lidas</small><b class="${novas ? "hot" : ""}">${novas}</b><span>${novas ? "marque como lida ao tratar" : "tudo em dia"}</span></div>
      <div><small>Por tipo</small><b style="font-size:15px;line-height:1.5">${pl(cont("SUGESTAO"), "sugestão", "sugestões")}<br>${pl(cont("PROBLEMA"), "problema", "problemas")} · ${pl(cont("ELOGIO"), "elogio", "elogios")}</b></div>
    </div>
    <div class="ava-bar"><div class="seg" id="avaTipo" style="margin:0">${[["", "Todas"], ["SUGESTAO", "Sugestões"], ["PROBLEMA", "Problemas"], ["ELOGIO", "Elogios"]].map(([k, r]) => `<button data-t="${k}" aria-pressed="${F.tipo === k}">${r}</button>`).join("")}</div>
      <label class="av-anon" style="margin:0"><input type="checkbox" id="avaSo" ${F.so ? "checked" : ""}><span>Só não lidas</span></label><div class="grow"></div>
      ${novas ? `<button class="btn btn-sm" id="avaTodas">${ic("check")}Marcar todas como lidas</button>` : ""}</div>
    ${lst.length ? `<div class="ava-lista">${lst.map((a) => `<article class="ava ${a.lida ? "" : "nova"}">
        <div class="ava-n5" title="${CARAS[a.nota - 1][1]}">${CARAS[a.nota - 1][0]}<small>${a.nota}/5</small></div>
        <div class="ava-c"><div class="ava-h"><span class="ava-t ${TIPO[a.tipo][1]}">${TIPO[a.tipo][0]}</span><b>${a.usuario_id ? esc(nomeU(a.usuario_id)) : "Anônimo"}</b>
          ${a.perfil ? `<small>${esc(a.perfil.split(",").map((p) => PERFIS[p]?.nome || p).join(" · "))}</small>` : ""}<small>· ${fmtDH(a.criado_em)}${a.origem === "apos_concluir" ? " · depois de concluir" : ""}${a.versao ? " · v" + esc(a.versao) : ""}</small></div>
          <p>${a.texto ? esc(a.texto) : `<span class="muted">Sem comentário, só a nota.</span>`}</p></div>
        <button class="btn btn-sm ${a.lida ? "btn-ghost" : ""}" data-lida="${a.id}" data-v="${!a.lida}">${a.lida ? "Marcar não lida" : `${ic("check")}Lida`}</button></article>`).join("")}</div>`
      : `<div class="zero">${ic("inbox")}<span>${todas.length ? "Nenhuma avaliação com esse filtro." : "Ainda não chegou nenhuma avaliação. Elas aparecem aqui quando alguém usar “Avaliar o app”."}</span></div>`}`;
  $("#avaTipo").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { F.tipo = b.dataset.t; viewAvaliacoes(); } };
  $("#avaSo").onchange = (e) => { F.so = e.target.checked ? "1" : ""; viewAvaliacoes(); };
  $("#avaTodas")?.addEventListener("click", (e) => busy(e.currentTarget, async () => { await rpc("marcar_avaliacao_lida", { p_id: null, p_lida: true }); atualizarBadges(true); viewAvaliacoes(); }));
  $$("[data-lida]").forEach((b) => (b.onclick = () => busy(b, async () => { await rpc("marcar_avaliacao_lida", { p_id: +b.dataset.lida, p_lida: b.dataset.v === "true" }); atualizarBadges(true); viewAvaliacoes(); })));
}
function viewControles(aba = S.abaCtl || "mat") {
  S.abaCtl = aba;
  if (aba === "hor") return viewHorarios();
  if (aba === "baixa") return viewBaixas();
  if (aba === "ava") return viewAvaliacoes();
  const mnts = Object.values(S.usuarios).filter((u) => u.perfis.includes("manutentor")).sort((a, b) => a.nome.localeCompare(b.nome));
  const optM = `<option value="">Todos</option>${mnts.map((u) => `<option value="${u.id}">${esc(u.nome)}${u.excluido_em ? " (excluído)" : !u.ativo ? " (bloqueado)" : ""}</option>`).join("")}`;
  $("#view").innerHTML = `<div class="content">
    ${abasCtl(aba)}
    ${aba === "sis" ? `<div id="sisOut"><div class="skel"></div></div>` : aba === "mat" ? `
    <section class="card rel-filtros"><div class="rf-grid">
      ${filtroPeriodoHTML("m")}
      <label class="field"><span>Carro (almoxarifado)</span><select class="input" id="mCar"><option value="">Todos</option>${(S.carros || []).map((c) => `<option value="${c.codigo}">${c.codigo}</option>`).join("")}<option value="sem">Sem código (lançamentos antigos)</option></select></label>
      <label class="field"><span>Manutentor</span><select class="input" id="mMnt">${optM}</select></label>
      <label class="field"><span>Núcleo</span><select class="input" id="mNuc"><option value="">Todos</option>${S.nucleos.map((n) => `<option value="${n.id}">${esc(n.nome)}</option>`).join("")}</select></label>
      <label class="field"><span>Aviário</span><input class="input" id="mAv" inputmode="numeric" placeholder="Ex.: 72"></label>
      <label class="field"><span>OS</span><input class="input" id="mOs" inputmode="numeric" placeholder="Ex.: 51"></label>
      <label class="field"><span>Material</span><input class="input" id="mTxt" placeholder="Código ou nome"></label>
    </div><div class="rel-acoes"><div class="seg" id="mVis" style="margin:0"><button data-v="cons" aria-pressed="true">Consolidado</button><button data-v="det" aria-pressed="false">Detalhado</button></div>
      <div class="grow"></div><button class="btn" id="mCsv">${ic("download")}CSV</button><button class="btn btn-primary" id="mXls">${ic("sheet")}Excel</button></div></section>
    <div id="mOut"><div class="skel"></div></div>` : `
    <section class="card rel-filtros"><div class="rf-grid">
      ${filtroPeriodoHTML("j")}
      <label class="field"><span>Manutentor</span><select class="input" id="jMnt">${optM}</select></label>
      <label class="field"><span>Mostrar</span><select class="input" id="jQual"><option value="alerta">Só fora do padrão</option><option value="todas">Todas as pausas</option></select></label>
    </div><div class="rel-acoes"><span class="muted" id="jCfgTxt"></span><div class="grow"></div><button class="btn" id="jCfg">${ic("cog")}Horário padrão</button><button class="btn btn-primary" id="jXls">${ic("sheet")}Excel</button></div></section>
    <div id="jOut"><div class="skel"></div></div>`}
  </div>`;
  $("#cAba").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) viewControles(b.dataset.a); };
  const ligar = (p, fn) => { $(`#${p}Per`).onchange = () => { const x = $(`#${p}Per`).value === "x"; $(`#${p}DeL`).hidden = $(`#${p}AteL`).hidden = !x; fn(); }; };
  if (aba === "sis") return sistemaDesenhar();
  if (aba === "mat") {
    ligar("m", materiaisBuscar);
    ["mDe", "mAte", "mCar", "mMnt", "mNuc"].forEach((i) => ($("#" + i).onchange = materiaisBuscar));
    ["mAv", "mOs", "mTxt"].forEach((i) => ($("#" + i).oninput = () => { clearTimeout(viewControles.t); viewControles.t = setTimeout(materiaisBuscar, 400); }));
    $("#mVis").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b) return; $$("#mVis button").forEach((x) => x.setAttribute("aria-pressed", x === b)); materiaisDesenhar(); };
    $("#mXls").onclick = (e) => busy(e.currentTarget, materiaisExcel);
    $("#mCsv").onclick = (e) => busy(e.currentTarget, materiaisCSV);
    materiaisBuscar();
  } else {
    ligar("j", jornadaBuscar);
    ["jDe", "jAte", "jMnt", "jQual"].forEach((i) => ($("#" + i).onchange = i === "jQual" ? jornadaDesenhar : jornadaBuscar));
    $("#jCfg").onclick = folhaJornadaConfig;
    $("#jXls").onclick = (e) => busy(e.currentTarget, jornadaExcel);
    jornadaBuscar();
  }
}

/* ---- materiais ---- */
async function materiaisBuscar() {
  const tok = S.tok, [ini0, fim0, rot] = lerPeriodo("m");
  let q = sb.from("os_materiais").select("*").gte("registrado_em", ini0.toISOString()).lt("registrado_em", fim0.toISOString());
  const car = $("#mCar").value, mnt = $("#mMnt").value, nuc = $("#mNuc").value, av2 = parseInt($("#mAv").value), os = parseInt(String($("#mOs").value).replace(/\D/g, "")), t = $("#mTxt").value.trim().replace(/[%*,()]/g, " ").trim();
  if (car === "sem") q = q.is("almoxarifado", null); else if (car) q = q.eq("almoxarifado", +car);
  if (mnt) q = q.eq("manutentor_id", mnt);
  if (nuc) q = q.eq("nucleo_id", +nuc);
  if (av2) q = q.contains("galpoes", [av2]);
  if (os) q = q.eq("os_id", os);
  if (t) q = q.or(`codigo.ilike.*${t}*,material.ilike.*${t}*`);
  const { data, error } = await todas(q.order("registrado_em", { ascending: false }).order("id", { ascending: false }));
  if (tok !== S.tok) return;
  if (error) return toast(errMsg(error), true);
  S.ctlMat = { linhas: data, rot, ini0, fim0, filtros: [["Período", `${rot} (${dataBR(ini0)} a ${dataBR(new Date(fim0 - 1))})`], ["Carro", car === "sem" ? "Sem código" : car || "Todos"],
    ["Manutentor", mnt ? nomeU(mnt) : "Todos"], ["Núcleo", nuc ? nomeN(+nuc) : "Todos"], ["Aviário", av2 || "Todos"], ["OS", os ? osId(os) : "Todas"], ["Material", t || "Todos"]] };
  materiaisDesenhar();
}
// "Aeroporto: Av. 12, 13 · Vinagre 01: núcleo todo"
const ondeTexto = (locais) => Object.entries(locais).sort((a, b) => nomeN(+a[0]).localeCompare(nomeN(+b[0])))
  .map(([n, l]) => `${nomeN(+n)}: ${[l.av.size ? `Av. ${[...l.av].sort((a, b) => a - b).join(", ")}` : "", l.todo ? "núcleo todo" : ""].filter(Boolean).join(" + ")}`).join(" · ");
function consolidarMat(linhas) {
  const g = {};
  linhas.forEach((m) => { const k = `${m.almoxarifado ?? "—"}|${String(m.codigo).toUpperCase()}|${m.unidade}`;
    (g[k] ??= { car: m.almoxarifado, codigo: m.codigo, material: m.material, unidade: m.unidade, qtd: 0, os: new Set(), n: 0, locais: {} }); g[k].qtd += Number(m.quantidade); g[k].os.add(m.os_id); g[k].n++;
    const lc = (g[k].locais[m.nucleo_id] ??= { todo: false, av: new Set() }); if (!(m.galpoes || []).length) lc.todo = true; (m.galpoes || []).forEach((x) => lc.av.add(x)); });
  Object.values(g).forEach((x) => (x.onde = ondeTexto(x.locais)));
  return Object.values(g).sort((a, b) => String(a.car).localeCompare(String(b.car)) || String(a.codigo).localeCompare(String(b.codigo)));
}
function materiaisDesenhar() {
  const D = S.ctlMat; if (!D) return;
  const det = $("#mVis [aria-pressed=true]").dataset.v === "det", L = D.linhas, porCarro = {};
  L.forEach((m) => (porCarro[m.almoxarifado ?? "—"] = (porCarro[m.almoxarifado ?? "—"] || 0) + 1));
  const qtdF = (v) => Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  const resumo = `<div class="ctl-res">${[...(S.carros || []).map((c) => c.codigo), "—"].filter((c) => porCarro[c]).map((c) => `<div><small>${c === "—" ? "Sem código" : "Carro " + c}</small><b>${porCarro[c]}</b><span>lançamento(s)</span></div>`).join("")
    || `<div><small>Período</small><b>0</b><span>lançamentos</span></div>`}</div>`;
  const tabela = det
    ? `<div class="tscroll"><table class="rt"><thead><tr><th>Data</th><th>Carro</th><th>Código</th><th class="wide">Material</th><th>Controle</th><th class="n">Qtd</th><th>Un.</th><th>OS</th><th>Granja</th><th>Onde foi usado</th><th>Manutentor</th></tr></thead><tbody>
      ${L.map((m) => `<tr><td>${fmtDH(m.registrado_em)}</td><td><b>${m.almoxarifado ?? "—"}</b></td><td class="mono">${esc(m.codigo)}</td><td class="wide">${esc(m.material)}</td><td>${esc(m.controle || "—")}</td>
        <td class="n">${qtdF(m.quantidade)}</td><td>${esc(m.unidade)}</td><td><button class="linkish mono" data-os="${m.os_id}">${osId(m.os_id)}</button></td><td>${esc(nomeN(m.nucleo_id))}</td><td>${localMat(m.galpoes)}</td><td>${esc(nomeU(m.manutentor_id))}</td></tr>`).join("")}</tbody></table></div>`
    : `<div class="tscroll"><table class="rt"><thead><tr><th>Carro</th><th>Código</th><th class="wide">Material</th><th class="n">Quantidade</th><th>Un.</th><th class="wide">Onde foi usado (granja / aviário)</th><th class="n">OS</th></tr></thead><tbody>
      ${consolidarMat(L).map((x) => `<tr><td><b>${x.car ?? "—"}</b></td><td class="mono">${esc(x.codigo)}</td><td class="wide">${esc(x.material)}</td><td class="n"><b>${qtdF(x.qtd)}</b></td><td>${esc(x.unidade)}</td><td class="wide">${esc(x.onde)}</td><td class="n">${x.os.size}</td></tr>`).join("")}</tbody></table></div>`;
  $("#mOut").innerHTML = `<div class="rel-doc"><div class="rel-bloco"><div class="rel-bh"><h3>${det ? "Lançamentos" : "Consolidado por carro e material"}</h3><span>${L.length} lançamento(s) · ${D.filtros[0][1]}</span></div>
    ${resumo}${L.length ? tabela : `<div class="rel-vazio">Nenhum material encontrado com esses filtros.</div>`}</div>
    <p class="rel-nota">Só entram materiais que o manutentor informou como retirados do carro. “Núcleo todo” = OS aberta para a granja inteira. Lançamentos antigos (antes desta versão) aparecem sem código de carro.</p></div>`;
  $("#mOut").onclick = (e) => { const b = e.target.closest("[data-os]"); if (b) abrirOS(+b.dataset.os); };
}
const linhaMatExp = (m) => [dhCompleta(m.registrado_em), m.almoxarifado ?? "", m.codigo, m.material, m.controle || "", Number(m.quantidade), m.unidade, osId(m.os_id), nomeN(m.nucleo_id), localMat(m.galpoes), (m.galpoes || []).length ? "Aviário" : "Núcleo todo", nomeU(m.manutentor_id)];
const CAB_MAT = ["Data", "Carro (almoxarifado)", "Código", "Material", "Controle", "Quantidade", "Unidade", "OS", "Granja", "Onde foi usado", "Destino", "Manutentor"];
async function materiaisExcel() {
  const D = S.ctlMat; if (!D) return;
  await carregarScript("xlsx.mini.min.js", () => window.XLSX);
  const X = window.XLSX, wb = X.utils.book_new(), aba = (n, l, w) => { const ws = X.utils.aoa_to_sheet(l); ws["!cols"] = w.map((c) => ({ wch: c })); X.utils.book_append_sheet(wb, ws, n); };
  aba("Consolidado", [["Materiais dos carros — consolidado"], ...D.filtros, [], ["Carro (almoxarifado)", "Código", "Material", "Quantidade", "Unidade", "Onde foi usado (granja / aviário)", "Nº de OS", "Lançamentos"],
    ...consolidarMat(D.linhas).map((x) => [x.car ?? "", x.codigo, x.material, Math.round(x.qtd * 1000) / 1000, x.unidade, x.onde, x.os.size, x.n])], [20, 12, 36, 12, 9, 44, 9, 12]);
  aba("Detalhado", [CAB_MAT, ...D.linhas.map(linhaMatExp)], [16, 18, 12, 36, 14, 11, 9, 10, 14, 20, 13, 24]);
  await salvarArquivo(new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nomeArqCtl("materiais-carros", D, "xlsx"));
}
async function materiaisCSV() {
  const D = S.ctlMat; if (!D) return;
  const cel = (v) => { const t = String(v ?? ""); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const linhas = [CAB_MAT, ...D.linhas.map((m) => { const l = linhaMatExp(m); l[5] = String(l[5]).replace(".", ","); return l; })].map((l) => l.map(cel).join(";")).join("\r\n");
  await salvarArquivo(new Blob(["\ufeff" + linhas], { type: "text/csv;charset=utf-8" }), nomeArqCtl("materiais-carros", D, "csv"));
}
const nomeArqCtl = (base, D, ext) => `${base}_${D.ini0.toLocaleDateString("sv-SE", { timeZone: TZ })}_${new Date(D.fim0 - 1).toLocaleDateString("sv-SE", { timeZone: TZ })}.${ext}`;

/* ---- jornada ---- */
const hhmm = (t) => String(t || "17:00").slice(0, 5);
async function jornadaBuscar() {
  const tok = S.tok, [ini0, fim0, rot] = lerPeriodo("j"), mnt = $("#jMnt").value;
  let q = sb.from("vw_pausas").select("*").gte("inicio", ini0.toISOString()).lt("inicio", fim0.toISOString());
  if (mnt) q = q.eq("manutentor_id", mnt);
  const { data, error } = await todas(q.order("inicio", { ascending: false }).order("id", { ascending: false }));
  if (tok !== S.tok) return;
  if (error) return toast(errMsg(error), true);
  S.ctlJor = { linhas: data.filter((p) => !ehEtapa(p.motivo)), rot, ini0, fim0, filtros: [["Período", `${rot} (${dataBR(ini0)} a ${dataBR(new Date(fim0 - 1))})`], ["Manutentor", mnt ? nomeU(mnt) : "Todos"]] };
  jornadaDesenhar();
}
function resumoDias(L) {
  const lim = S.jornada?.almoco_max_min || 120, d = {};
  L.forEach((p) => { const k = `${p.dia}|${p.manutentor_id}`; const x = (d[k] ??= { dia: p.dia, mnt: p.manutentor_id, almoco: 0, pausas: 0, total: 0, apos: 0, pend: 0 });
    x.pausas++; x.total += p.duracao_min; if (p.motivo === "ALMOCO") x.almoco += p.duracao_min; if (p.apos_expediente) x.apos++; });
  return Object.values(d).map((x) => ({ ...x, excesso: Math.max(0, x.almoco - lim) })).sort((a, b) => b.dia.localeCompare(a.dia) || nomeU(a.mnt).localeCompare(nomeU(b.mnt)));
}
function jornadaDesenhar() {
  const D = S.ctlJor; if (!D) return;
  const cfg = S.jornada || { fim_expediente: "17:00", almoco_max_min: 120 };
  $("#jCfgTxt").innerHTML = `Padrão: expediente até <b>${hhmm(cfg.fim_expediente)}</b> · almoço de <b>${fmtMin(cfg.almoco_max_min)}</b>`;
  const so = $("#jQual").value === "alerta", L = D.linhas, fora = (p) => p.excesso_almoco_min > 0 || p.apos_expediente;
  const lista = so ? L.filter(fora) : L, dias = resumoDias(L), diaBR = (d) => d.split("-").reverse().join("/");
  const pend = L.filter((p) => fora(p) && !p.autorizada_em).length;
  $("#jOut").innerHTML = `<div class="rel-doc">
    <div class="rel-bloco"><div class="ctl-res">
      <div><small>Pausas no período</small><b>${L.length}</b><span>${fmtMin(L.reduce((a, p) => a + p.duracao_min, 0))} no total</span></div>
      <div><small>Almoços acima do padrão</small><b class="${dias.some((x) => x.excesso) ? "hot" : ""}">${dias.filter((x) => x.excesso).length}</b><span>dias com excesso</span></div>
      <div><small>Pausas após ${hhmm(cfg.fim_expediente)}</small><b>${L.filter((p) => p.apos_expediente).length}</b><span>começaram depois do expediente</span></div>
      <div><small>Sem autorização</small><b class="${pend ? "hot" : ""}">${pend}</b><span>fora do padrão, aguardando análise</span></div></div></div>
    <div class="rel-bloco"><div class="rel-bh"><h3>Resumo por dia</h3><span>almoço somado no dia · padrão ${fmtMin(cfg.almoco_max_min)}</span></div>
      ${dias.length ? `<div class="tscroll"><table class="rt"><thead><tr><th>Dia</th><th>Manutentor</th><th class="n">Almoço</th><th class="n">Excesso</th><th class="n">Pausas</th><th class="n">Tempo pausado</th><th class="n">Após ${hhmm(cfg.fim_expediente)}</th></tr></thead><tbody>
      ${dias.map((x) => `<tr><td>${diaBR(x.dia)}</td><td><b>${esc(nomeU(x.mnt))}</b></td><td class="n">${x.almoco ? fmtMin(x.almoco) : "—"}</td><td class="n">${x.excesso ? `<span class="tag bad">+${fmtMin(x.excesso)}</span>` : "—"}</td>
        <td class="n">${x.pausas}</td><td class="n">${fmtMin(x.total)}</td><td class="n">${x.apos ? `<span class="tag">${x.apos}</span>` : "—"}</td></tr>`).join("")}</tbody></table></div>` : `<div class="rel-vazio">Nenhuma pausa no período.</div>`}</div>
    <div class="rel-bloco"><div class="rel-bh"><h3>${so ? "Pausas fora do padrão" : "Todas as pausas"}</h3><span>${lista.length} pausa(s) · horários registrados automaticamente</span></div>
      ${lista.length ? `<div class="tscroll"><table class="rt"><thead><tr><th>Manutentor</th><th>OS</th><th>Motivo</th><th>Início</th><th>Retorno</th><th class="n">Duração</th><th>Situação</th><th></th></tr></thead><tbody>
      ${lista.map((p) => `<tr><td><b>${esc(nomeU(p.manutentor_id))}</b></td><td><button class="linkish mono" data-os="${p.os_id}">${osId(p.os_id)}</button></td><td>${MOTIVOS[p.motivo].rot}${p.detalhe ? `<small class="muted" style="display:block">${esc(p.detalhe)}</small>` : ""}</td>
        <td>${fmtDH(p.inicio)}</td><td>${p.fim ? fmtDH(p.fim) : `<span class="tag">em pausa</span>`}</td><td class="n">${fmtMin(p.duracao_min)}</td>
        <td>${[p.excesso_almoco_min ? `<span class="tag bad">almoço +${fmtMin(p.excesso_almoco_min)}</span>` : "", p.apos_expediente ? `<span class="tag">após ${hhmm(cfg.fim_expediente)}</span>` : ""].join(" ") || `<span class="tag ok">no padrão</span>`}
          ${p.autorizada_em ? `<small class="muted" style="display:block">Autorizada por ${esc(nomeU(p.autorizada_por))}: ${esc(p.obs_autorizacao)}</small>` : ""}</td>
        <td>${fora(p) && !p.autorizada_em ? `<button class="btn btn-sm" data-aut="${p.id}">Autorizar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<div class="rel-vazio">${so ? "Nenhuma pausa fora do padrão no período." : "Nenhuma pausa no período."}</div>`}</div>
    <p class="rel-nota">O manutentor não digita horários: início e retorno são gravados no momento em que ele toca em Pausar e Retomar. Pausas fora do padrão ficam registradas e podem ser autorizadas pelo administrador ou gerente, com o motivo.</p></div>`;
  $("#jOut").onclick = (e) => {
    const o = e.target.closest("[data-os]"); if (o) return abrirOS(+o.dataset.os);
    const a = e.target.closest("[data-aut]"); if (!a) return;
    folhaTexto(null, { titulo: "Autorizar pausa", sub: "Fica registrado quem autorizou e por quê.", campo: "Motivo da autorização", ph: "Ex.: atendimento emergencial no fim do dia", min: 3, botao: "Autorizar",
      ok: async (t) => { await rpc("autorizar_pausa", { p_pausa: +a.dataset.aut, p_obs: t }); toast("Pausa autorizada."); jornadaBuscar(); } });
  };
}
function folhaJornadaConfig() {
  const cfg = S.jornada || { fim_expediente: "17:00", almoco_max_min: 120 };
  folha({ titulo: "Horário padrão da equipe", sub: "Vale para os alertas e relatórios a partir de agora",
    corpo: `<label class="field"><span>Fim do expediente</span><input class="input" type="time" id="cfFim" value="${hhmm(cfg.fim_expediente)}"></label>
      <label class="field"><span>Almoço padrão</span><select class="input" id="cfAlm">${[60, 90, 120, 150, 180].map((m) => `<option value="${m}" ${m === cfg.almoco_max_min ? "selected" : ""}>${fmtMin(m)}</option>`).join("")}</select></label><p class="err" id="cfE"></p>`,
    rodape: `<button class="btn" data-fechar>Cancelar</button><button class="btn btn-primary" id="cfOk">Salvar</button>`,
    aoAbrir: (el, fechar) => { $("#cfOk", el).onclick = (e) => busy(e.currentTarget, async () => {
      await rpc("salvar_jornada", { p_fim: $("#cfFim", el).value, p_almoco: +$("#cfAlm", el).value });
      const { data } = await sb.from("jornada_config").select("*").maybeSingle(); S.jornada = data; MOTIVOS.ALMOCO.lim = data.almoco_max_min; fechar(); toast("Horário padrão salvo."); jornadaBuscar(); }); } });
}
async function jornadaExcel() {
  const D = S.ctlJor; if (!D) return;
  await carregarScript("xlsx.mini.min.js", () => window.XLSX);
  const X = window.XLSX, wb = X.utils.book_new(), aba = (n, l, w) => { const ws = X.utils.aoa_to_sheet(l); ws["!cols"] = w.map((c) => ({ wch: c })); X.utils.book_append_sheet(wb, ws, n); };
  aba("Resumo por dia", [["Dia", "Manutentor", "Almoço (min)", "Excesso de almoço (min)", "Pausas", "Tempo pausado (min)", "Pausas após o expediente"],
    ...resumoDias(D.linhas).map((x) => [x.dia.split("-").reverse().join("/"), nomeU(x.mnt), x.almoco, x.excesso, x.pausas, x.total, x.apos])], [12, 26, 13, 22, 9, 19, 23]);
  aba("Pausas", [["Manutentor", "OS", "Motivo", "Detalhe", "Início", "Retorno", "Duração (min)", "Excesso almoço (min)", "Após o expediente", "Autorizada por", "Motivo da autorização"],
    ...D.linhas.map((p) => [nomeU(p.manutentor_id), osId(p.os_id), MOTIVOS[p.motivo].rot, p.detalhe || "", dhCompleta(p.inicio), p.fim ? dhCompleta(p.fim) : "em pausa", p.duracao_min, p.excesso_almoco_min, p.apos_expediente ? "Sim" : "Não",
      p.autorizada_por ? nomeU(p.autorizada_por) : "", p.obs_autorizacao || ""])], [24, 10, 24, 28, 16, 16, 13, 19, 16, 22, 30]);
  await salvarArquivo(new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nomeArqCtl("jornada-pausas", D, "xlsx"));
}

/* ---- sistema: backup e modo manutenção ---- */
// Proteção do arquivo de backup por senha, feita no próprio navegador (nada sai daqui):
// formato .osgbackup = "OSGB1" + 1 byte (1 = comprimido) + sal(16) + iv(12) + AES-GCM-256 (chave via PBKDF2-SHA256, 250 mil voltas)
const OSGB_MAGIC = [0x4f, 0x53, 0x47, 0x42, 0x31];
async function chaveDaSenha(senha, sal) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function comprimir(bytes) {
  if (!("CompressionStream" in window)) return null;
  try { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); } catch { return null; }
}
async function cifrarBackup(texto, senha) {
  const cru = new TextEncoder().encode(texto), zip = await comprimir(cru), dados = zip || cru;
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await chaveDaSenha(senha, sal), dados));
  const out = new Uint8Array(34 + ct.length); out.set(OSGB_MAGIC, 0); out[5] = zip ? 1 : 0; out.set(sal, 6); out.set(iv, 22); out.set(ct, 34);
  return out;
}
const diasDesde = (ts) => Math.floor((Date.now() - new Date(ts)) / 864e5);
function statusBackup(lst) {
  if (!lst.length) return { cls: "ruim", ic: "alert", t: "Nenhum backup baixado ainda", d: "Baixe agora e guarde no drive da empresa." };
  const u = lst[0], d = diasDesde(u.feito_em);
  const quando = d === 0 ? "hoje" : d === 1 ? "ontem" : `há ${d} dias`;
  return { cls: d < 7 ? "ok" : d < 15 ? "atencao" : "ruim", ic: d < 7 ? "checkc" : "alert", t: `Último backup: ${quando}`, d: `${fmtDH(u.feito_em)} · por ${esc(nomeU(u.feito_por))} · ${Math.max(1, Math.round(u.tamanho_bytes / 1024))} KB${u.cifrado ? " · com senha" : ""}` };
}
async function sistemaDesenhar() {
  const st = await statusSistema(); if (st.erro) return toast(errMsg(st.erro), true);
  S.status = st; const on = !!st.em_manutencao;
  const { data: regs, error: eReg } = await sb.from("backup_registro").select("*").order("feito_em", { ascending: false }).limit(8);
  const bkOk = !eReg, lst = regs || [], sb2 = statusBackup(lst);
  const cardBackup = `<section class="card bkp" style="max-width:720px;margin-bottom:14px">
    <div class="bkp-h"><span class="kpi-ic" style="--kc:#1E8E4E">${ic("box")}</span><div><h3>Backup dos dados</h3>
      <p class="muted">Baixa uma cópia de <b>tudo</b>: OS, histórico, pausas, materiais, usuários e logins. Se um dia precisar, dá para importar de volta sem perder nada.</p></div></div>
    ${bkOk ? `<div class="bkp-st ${sb2.cls}">${ic(sb2.ic)}<div><b>${sb2.t}</b><small>${sb2.d}</small></div></div>
    <label class="bkp-cif"><input type="checkbox" id="bkCif" checked><span><b>Proteger o arquivo com senha</b> (recomendado)<small>O arquivo tem dados pessoais e as senhas criptografadas dos usuários.</small></span></label>
    <div id="bkSenhas" class="bkp-senhas">
      <label class="field"><span>Senha do backup <em>(mínimo 10 caracteres)</em></span><input class="input" type="password" id="bkS1" autocomplete="new-password"></label>
      <label class="field"><span>Repita a senha</span><input class="input" type="password" id="bkS2" autocomplete="new-password"></label>
      <div class="note"><b>Guarde esta senha.</b> Sem ela o backup não abre e <b>não existe como recuperar</b>. Anote em um lugar seguro (e com uma segunda pessoa de confiança).</div>
    </div>
    <div class="acoes"><button class="btn btn-primary" id="bkBaixar">${ic("download")}Baixar backup completo</button><button class="btn" id="bkComo">Como restaurar</button></div>
    ${lst.length ? `<details class="bkp-hist"><summary>Últimos backups (${lst.length})</summary><div class="tbl"><table class="t"><thead><tr><th>Quando</th><th>Quem</th><th class="n">Tamanho</th><th>Senha</th></tr></thead><tbody>
      ${lst.map((r) => `<tr><td>${fmtDH(r.feito_em)}</td><td>${esc(nomeU(r.feito_por))}</td><td class="n">${Math.max(1, Math.round(r.tamanho_bytes / 1024))} KB</td><td>${r.cifrado ? "sim" : "não"}</td></tr>`).join("")}</tbody></table></div></details>` : ""}`
    : `<div class="note"><b>Falta instalar a atualização do banco.</b> Rode o arquivo <b>07_backup.sql</b> no SQL Editor do Supabase (uma vez) para liberar o backup.</div>`}
  </section>`;
  const cardManut = `<section class="card" style="max-width:720px">
    <h3>Aviso de manutenção</h3>
    <p class="muted" style="font-size:13px;margin:4px 0 14px">Use antes de uma atualização (banco ou site). Enquanto estiver ligado, técnicos, manutentores, gestores e gerentes veem a tela
      “Sistema em manutenção” e o app volta sozinho quando você desligar. Administradores continuam entrando normalmente para testar.</p>
    <div class="zona ${on ? "perigo" : ""}"><div><b>${on ? "Manutenção LIGADA" : "Sistema funcionando normalmente"}</b>
      <small>${on ? `Ligada em ${fmtDH(st.atualizado_em)}${st.atualizado_por ? " por " + esc(nomeU(st.atualizado_por)) : ""}` : "Todos os usuários estão acessando."}</small></div>
      <button class="btn ${on ? "btn-primary" : "btn-danger"}" id="sisBtn">${on ? "Desligar manutenção" : "Ligar manutenção"}</button></div>
    <label class="field" style="margin-top:14px"><span>Mensagem para a equipe <em>(opcional)</em></span>
      <input class="input" id="sisMsg" maxlength="300" placeholder="Ex.: atualização do sistema, voltamos às 18h" value="${esc(st.mensagem || "")}"></label>
    <p class="muted" style="font-size:12px">Versão do app: ${VERSAO}</p></section>`;
  const { data: ns, error: eNs } = await sb.rpc("status_notificacoes");
  const cardNotif = eNs ? `<section class="card" style="max-width:720px;margin-bottom:14px"><h3>Notificações no celular</h3><div class="note"><b>Falta instalar a atualização do banco.</b> Rode o arquivo <b>10_notificacoes.sql</b> no SQL Editor do Supabase.</div></section>`
    : `<section class="card" style="max-width:720px;margin-bottom:14px"><div class="bkp-h"><span class="kpi-ic" style="--kc:#2F6BD9">${ic("bell")}</span><div><h3>Notificações no celular</h3>
      <p class="muted">Avisa a equipe no celular, mesmo com o app fechado (OS nova, direcionada, emergência, finalizada, devolvida).</p></div></div>
      <div class="bkp-st ${ns.ativo ? "ok" : "ruim"}">${ic(ns.ativo ? "check" : "alert")}<div><b>${ns.ativo ? "Envio ligado" : "Envio desligado"}</b><small>${ns.pessoas} pessoa(s) com notificação ativa · ${ns.aparelhos} aparelho(s) · ${ns.enviados_7d} aviso(s) nos últimos 7 dias</small></div></div>
      <div class="acoes"><button class="btn ${ns.ativo ? "" : "btn-primary"}" id="nLigar">${ns.ativo ? "Desligar envio" : `${ic("bell")}Ligar envio de notificações`}</button></div>
      ${ns.ativo ? "" : `<p class="muted" style="font-size:12.5px">Antes de ligar, publique a função <b>notificar</b> no Supabase (Edge Functions). Depois de ligado, cada pessoa ativa no próprio celular.</p>`}</section>`;
  const temAviso = "aviso_ativo" in st, avOn = !!st.aviso_ativo;
  const cardAviso = `<section class="card" style="max-width:720px;margin-bottom:14px"><div class="bkp-h"><span class="kpi-ic" style="--kc:#2F6BD9">${ic("info")}</span><div><h3>Aviso no app</h3>
      <p class="muted">Uma faixa fina no topo do app, para todos os usuários. Não bloqueia ninguém. Ex.: “O app está passando por ajustes, mas o uso está normal.”</p></div></div>
    ${temAviso ? `<div class="bkp-st ${avOn ? "ok" : ""}">${ic(avOn ? "check" : "info")}<div><b>${avOn ? "Aviso ligado" : "Aviso desligado"}</b><small>${avOn && st.aviso_em ? "Ligado em " + fmtDH(st.aviso_em) : "Ninguém está vendo a faixa."}</small></div></div>
    <label class="field"><span>Mensagem <em>(até 200 caracteres)</em></span><textarea class="input" id="avTexto" rows="2" maxlength="200" placeholder="O app está passando por alguns ajustes, mas o uso está normal. Não se preocupe!">${esc(st.aviso_texto || "")}</textarea></label>
    <div class="seg" id="avTom" style="margin:0 0 12px">${[["info", "Informativo (cinza)"], ["atencao", "Atenção (amarelo)"]].map(([k, r]) => `<button data-t="${k}" aria-pressed="${(st.aviso_tom || "info") === k}">${r}</button>`).join("")}</div>
    <div class="acoes"><button class="btn ${avOn ? "" : "btn-primary"}" id="avLigar">${avOn ? "Desligar aviso" : "Ligar aviso"}</button>${avOn ? `<button class="btn" id="avSalvar">Salvar mensagem</button>` : ""}</div>`
    : `<div class="note"><b>Falta instalar a atualização do banco.</b> Rode o arquivo <b>17_aviso_e_avaliacao.sql</b> no SQL Editor do Supabase (uma vez).</div>`}</section>`;
  let cardPedido = "";
  if ("pedir_avaliacao" in st) { const pOn = !!st.pedir_avaliacao; const { data: rp } = await sb.rpc("resumo_pedido_avaliacao");
    cardPedido = `<section class="card" style="max-width:720px;margin-bottom:14px"><div class="bkp-h"><span class="kpi-ic" style="--kc:#C99A00">${ic("star")}</span><div><h3>Pedir avaliação do app</h3>
      <p class="muted">Ligado, quem ainda não avaliou vê um convite ao abrir o app (no máximo 1 vez por dia, até avaliar). Use depois de uma atualização para saber o que o pessoal achou.</p></div></div>
      <div class="bkp-st ${pOn ? "ok" : ""}">${ic(pOn ? "check" : "info")}<div><b>${pOn ? "Pedido ligado" : "Pedido desligado"}</b><small>${pOn && st.pedir_avaliacao_desde ? `Desde ${fmtDH(st.pedir_avaliacao_desde)} · ${rp ? `${rp.responderam} de ${rp.pessoas} pessoas já responderam` : ""}` : "Ninguém está recebendo o convite. A opção “Avaliar o app” no perfil continua sempre disponível."}</small></div></div>
      ${pOn && rp ? `<div class="pd-bar"><i style="width:${Math.round((rp.responderam / Math.max(1, rp.pessoas)) * 100)}%"></i></div>` : ""}
      <div class="acoes"><button class="btn ${pOn ? "" : "btn-primary"}" id="pdLigar">${pOn ? "Desligar pedido" : `${ic("star")}Pedir avaliação a todos`}</button><button class="btn" id="pdVer">Ver avaliações</button></div>
      ${pOn ? "" : `<p class="muted" style="font-size:12px">Ao ligar de novo, o convite volta para todos, mesmo quem já avaliou antes.</p>`}</section>`; }
  $("#sisOut").innerHTML = cardAviso + cardPedido + cardNotif + cardBackup + cardManut;
  $("#pdLigar")?.addEventListener("click", (e) => busy(e.currentTarget, async () => { const lig = !S.status.pedir_avaliacao; await rpc("definir_pedido_avaliacao", { p_ativo: lig });
    S.status = await statusSistema(); toast(lig ? "Pedido ligado. Quem ainda não avaliou vai ver o convite ao abrir o app." : "Pedido desligado."); sistemaDesenhar(); }));
  $("#pdVer")?.addEventListener("click", () => viewControles("ava"));
  if (temAviso) {
    let tom = st.aviso_tom || "info";
    $("#avTom").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; tom = b.dataset.t; $$("#avTom button").forEach((x) => x.setAttribute("aria-pressed", x === b)); };
    const gravar = (ligar) => async () => { await rpc("definir_aviso", { p_ativo: ligar, p_texto: $("#avTexto").value, p_tom: tom }); S.status = await statusSistema(); pintarAvisoApp();
      toast(ligar ? "Aviso ligado. Todos veem a faixa em até 1 minuto." : "Aviso desligado."); sistemaDesenhar(); };
    $("#avLigar").onclick = (e) => busy(e.currentTarget, gravar(!avOn));
    $("#avSalvar")?.addEventListener("click", (e) => busy(e.currentTarget, gravar(true)));
  }
  $("#nLigar")?.addEventListener("click", (e) => busy(e.currentTarget, async () => {
    if (ns.ativo) { await rpc("configurar_notificacoes", { p_url: ns.funcao_url, p_ativo: false }); toast("Envio de notificações desligado."); return sistemaDesenhar(); }
    await rpc("configurar_notificacoes", { p_url: `${C.SUPABASE_URL}/functions/v1/notificar`, p_ativo: true });
    const { data: r, error: eF } = await sb.functions.invoke("notificar", { body: { acao: "iniciar" } });
    if (eF || !r?.ok) { await rpc("configurar_notificacoes", { p_url: `${C.SUPABASE_URL}/functions/v1/notificar`, p_ativo: false }); throw new Error("A função “notificar” não respondeu. Confira se ela foi publicada no Supabase (Edge Functions) com Verify JWT desligado."); }
    toast("Envio de notificações ligado. Agora cada pessoa pode ativar no celular."); sistemaDesenhar();
  }));

  if (bkOk) {
    const cif = $("#bkCif"), caixa = $("#bkSenhas");
    cif.onchange = () => (caixa.hidden = !cif.checked);
    $("#bkComo").onclick = folhaComoRestaurar;
    $("#bkBaixar").onclick = (e) => busy(e.currentTarget, async () => {
      const protegido = cif.checked, senha = $("#bkS1").value;
      if (protegido) {
        if (senha.length < 10) return toast("A senha do backup precisa de pelo menos 10 caracteres.", true);
        if (senha !== $("#bkS2").value) return toast("As duas senhas não são iguais.", true);
        if (!crypto?.subtle) return toast("Este navegador não suporta proteger com senha. Use o Chrome ou o Safari atualizados.", true);
      }
      const sql = await rpc("gerar_backup");
      if (typeof sql !== "string" || sql.length < 300) throw new Error("O backup veio vazio. Tente de novo.");
      const carimbo = new Date().toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16).replace(" ", "_").replace(":", "");
      const blob = protegido ? new Blob([await cifrarBackup(sql, senha)], { type: "application/octet-stream" }) : new Blob([sql], { type: "text/plain;charset=utf-8" });
      const nome = `backup_os-granjas_${carimbo}.${protegido ? "osgbackup" : "sql"}`;
      if (await salvarArquivo(blob, nome)) {
        await rpc("registrar_backup", { p_tamanho: blob.size, p_cifrado: protegido });
        toast(`Backup salvo (${Math.max(1, Math.round(blob.size / 1024))} KB). Guarde no drive da empresa.`); atualizarBadges(true); sistemaDesenhar();
      }
    });
  }
  $("#sisBtn").onclick = (e) => confirmar({
    titulo: on ? "Desligar a manutenção?" : "Ligar a manutenção?", perigo: !on, botao: on ? "Desligar" : "Ligar manutenção",
    texto: on ? "Todos voltam a acessar em até 1 minuto (ou na hora, ao tocar em “Tentar agora”)." : "Quem estiver usando o app vê a tela de manutenção em até 1 minuto. Registros já feitos não se perdem.",
    ok: async () => { await rpc("definir_manutencao", { p_ativo: !on, p_mensagem: $("#sisMsg").value }); S.status = await statusSistema();
      const bm = $("#bannerManut"); if (bm) bm.hidden = !S.status.em_manutencao; toast(on ? "Manutenção desligada." : "Manutenção ligada."); sistemaDesenhar(); } });
}
function folhaComoRestaurar() {
  folha({
    titulo: "Como restaurar um backup", sub: "Sempre em um projeto NOVO e VAZIO do Supabase", tam: "lg",
    corpo: `<div class="note"><b>Antes:</b> tenha em mãos o arquivo do backup, o arquivo <b>00_instalacao_completa.sql</b> (na pasta do projeto) e, se o backup tem senha, a ferramenta <b>abrir-backup.html</b>.</div>
      <ol class="passos-bkp">
        <li><b>Backup com senha?</b> Abra o <b>abrir-backup.html</b> (duplo clique), escolha o arquivo <b>.osgbackup</b>, digite a senha e clique em <b>Abrir</b>. Ele baixa o arquivo <b>.sql</b>. Nada sai do seu computador.</li>
        <li>No Supabase, crie um <b>projeto novo</b> (região São Paulo).</li>
        <li><b>SQL Editor → nova consulta:</b> cole o conteúdo de <b>00_instalacao_completa.sql</b> e clique em <b>Run</b>. Isso instala a estrutura do sistema.</li>
        <li><b>SQL Editor → nova consulta:</b> cole o conteúdo do <b>.sql do backup</b> e clique em <b>Run</b>. Se o Supabase avisar de “operação destrutiva”, confirme.</li>
        <li>No fim aparece uma tabela: <b>todas as linhas devem mostrar OK</b>.</li>
        <li>Publique de novo a função <b>admin-usuarios</b>, desligue o cadastro aberto e troque o endereço e a chave no <b>config.js</b> do site.</li>
      </ol>
      <div class="note"><b>Segurança:</b> se o projeto de destino já tiver dados, o arquivo <b>se recusa a rodar</b> e não muda nada.</div>
      <div class="note"><b>Arquivo grande?</b> Se o backup passar de uns 5 MB, o SQL Editor pode travar ao colar. O Supabase recomenda o <b>psql</b> para restaurar arquivos grandes (sem limite de tamanho): o comando está no começo do próprio arquivo .sql. Se precisar, peça ajuda.</div>
      <div class="acoes"><button class="btn" id="bkFerr">${ic("download")}Baixar a ferramenta “Abrir backup”</button></div>`,
    rodape: `<button class="btn btn-primary" data-fechar>Entendi</button>`,
    aoAbrir: (el) => { $("#bkFerr", el).onclick = (e) => busy(e.currentTarget, async () => {
      const r = await fetch("abrir-backup.html", { cache: "no-cache" }); if (!r.ok) throw new Error("Não consegui baixar a ferramenta agora.");
      await salvarArquivo(new Blob([await r.text()], { type: "text/html;charset=utf-8" }), "abrir-backup.html"); }); },
  });
}

/* ---------------- Notificações no celular (push) ---------------- */
const NOTIF_EX = {
  manutentor: ["EMERGÊNCIA para atender", "OS-0050 · Aroeira · Av. 101 · Termômetro digital sem leitura"],
  gestor: ["Nova OS para direcionar", "OS-0053 · Aeroporto · Av. 12 · Cortina não sobe"],
  tecnico: ["Serviço finalizado: confirme", "OS-0045 · Vinagre 01 · Comedouro não desce ração"],
  gerente: ["Emergência aberta", "OS-0050 · Aroeira · Termômetro digital sem leitura"], admin: ["Emergência aberta", "OS-0050 · Aroeira · Termômetro digital sem leitura"] };
const QUANDO_NOTIF = {
  manutentor: ["Nova OS direcionada para você (Emergência em destaque)", "OS devolvida para você atender de novo"],
  gestor: ["Nova OS aberta para direcionar", "OS recusada, não resolvida ou devolvida", "Preventiva finalizada para você conferir"],
  tecnico: ["Serviço finalizado: hora de confirmar", "OS direcionada e iniciada (acompanhamento)"],
  gerente: ["Emergência aberta"], admin: ["Emergência aberta"] };
const ehIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const appInstalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function estadoNotif() {
  if (S.usuarios[S.eu.id]?.push_em && (window.DEMO || !("Notification" in window) || Notification.permission !== "denied")) return "ativa";
  if (window.DEMO) return "desligada";
  if (ehIOS() && !appInstalado()) return "instalar";
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return "sem-suporte";
  if (Notification.permission === "denied") return "bloqueada";
  return "desligada";
}
const urlB64 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...b].map((c) => c.charCodeAt(0))); };
const swPronto = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error("Não foi possível ativar neste navegador. Abra o app pelo ícone instalado e tente de novo.")), 10000))]);
async function ativarNotificacoes() {
  let inscr = null;
  if (!window.DEMO) {
    const chave = await rpc("chave_push");
    if (!chave) throw new Error("O envio de notificações ainda não foi ligado pelo administrador. Tente mais tarde.");
    const perm = await Notification.requestPermission();
    if (perm !== "granted") throw new Error(perm === "denied" ? "As notificações foram bloqueadas. Libere nas configurações do celular (veja como no seu perfil)." : "Permissão não concedida.");
    const reg = await swPronto();
    const atual = await reg.pushManager.getSubscription();
    inscr = atual || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(chave) }));
  }
  await rpc("salvar_push", { p_inscricao: inscr ? inscr.toJSON() : null, p_aparelho: navigator.userAgent.slice(0, 160) });
  await carregarUsuarios();
}
const perfilNotif = () => S.eu.perfis.find((x) => NOTIF_EX[x]) || "gestor";
const exemploNotif = () => { const [t, d] = NOTIF_EX[perfilNotif()]; return `<div class="notif-ex"><img src="${C.LOGO}" alt=""><div><small>OS GRANJAS · agora</small><b>${t}</b><span>${d}</span></div></div>`; };
function folhaNotificacoes(origem = "login") {
  const st = estadoNotif();
  if (origem === "login") try { localStorage.setItem("osg_notif_perg", String(Date.now())); } catch {}
  const quando = [...new Set(S.eu.perfis.flatMap((p) => QUANDO_NOTIF[p] || []))];
  const corpo = st === "instalar"
    ? `<p>No iPhone, as notificações só funcionam com o app <b>instalado na Tela de Início</b>.</p>
       <ol class="passos-mini"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (quadrado com seta).</li><li><b>Adicionar à Tela de Início</b> → Adicionar.</li><li>Abra o app pelo ícone e toque em <b>Ativar notificações</b>.</li></ol>`
    : st === "bloqueada"
      ? `<p>As notificações deste app estão <b>bloqueadas</b> no celular. Para liberar:</p>
       <ol class="passos-mini"><li><b>Android:</b> segure o ícone do app → Informações do app → Notificações → Permitir.</li><li><b>iPhone:</b> Ajustes → Notificações → OS Granjas → Permitir Notificações.</li><li>Depois, volte aqui e toque em <b>Ativar</b>.</li></ol>`
      : st === "ativa"
        ? `<p>As notificações estão <b>ativas</b> neste aparelho. Você recebe avisos como este, mesmo com o app fechado:</p>${exemploNotif()}
           <p class="muted" style="font-size:12.5px;margin-top:12px">Quer parar de receber? Toque em <b>Desativar neste aparelho</b>. Os avisos continuam no sino, dentro do app.</p>`
        : `<p>Receba um aviso no celular, <b>mesmo com o app fechado</b>, quando algo precisar de você. Tocando no aviso, o app abre direto na OS.</p>
       ${exemploNotif()}<div class="label" style="margin-top:14px">Você será avisado quando</div><ul class="lista-notif">${quando.map((q) => `<li>${ic("check")}${q}</li>`).join("")}</ul>`;
  folha({ titulo: st === "ativa" ? "Notificações ativas" : "Ativar notificações", sub: "Avisos no celular, como os de qualquer aplicativo", corpo,
    rodape: st === "desligada" || st === "bloqueada" ? `<button class="btn" data-fechar>Agora não</button><button class="btn btn-primary" id="nOk">${ic("bell")}Ativar notificações</button>`
      : st === "ativa" ? `<button class="btn" id="nDes">Desativar neste aparelho</button><button class="btn btn-primary" data-fechar>Fechar</button>` : `<button class="btn btn-primary" data-fechar>Entendi</button>`,
    aoAbrir: (el, fechar) => {
      $("#nOk", el)?.addEventListener("click", (e) => busy(e.currentTarget, async () => { await ativarNotificacoes(); fechar(); toast("Notificações ativadas. Você será avisado mesmo com o app fechado."); }));
      $("#nDes", el)?.addEventListener("click", (e) => busy(e.currentTarget, async () => { await desativarNotificacoes(); fechar(); toast("Notificações desativadas neste aparelho."); }));
    } });
}
async function desativarNotificacoes() {
  let endpoint = null;
  if (!window.DEMO) { const reg = await swPronto(); const s = await reg.pushManager.getSubscription(); if (s) { endpoint = s.endpoint; await s.unsubscribe().catch(() => {}); } }
  if (endpoint || window.DEMO) await rpc("remover_push", { p_endpoint: endpoint || "demo" });
  if (window.DEMO) S.usuarios[S.eu.id].push_em = null;
  await carregarUsuarios();
}
// convite automático só para quem precisa agir rápido (técnico, manutentor, gestor); gerente e admin ativam pelo perfil
function sugerirNotificacoes(tent = 0) {
  if (!S.eu || !S.eu.perfis.some((p) => ["tecnico", "manutentor", "gestor"].includes(p))) return;
  const st = estadoNotif(); if (st === "ativa" || st === "sem-suporte") return;
  let ult = 0; try { ult = +localStorage.getItem("osg_notif_perg") || 0; } catch {}
  if (Date.now() - ult < 3 * 864e5) return;
  if ($(".sheet-wrap") || $(".page") || $(".fora")) { if (tent < 40) setTimeout(() => sugerirNotificacoes(tent + 1), 3000); return; }
  folhaNotificacoes("login");
}

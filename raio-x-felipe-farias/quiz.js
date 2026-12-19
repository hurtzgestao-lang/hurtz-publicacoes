/* Pré-Análise do Felipe Farias. O contato vai para CONFIG.envio quando a pessoa pede o resultado. */
const BASE = new URL(".", document.currentScript.src).pathname.replace(/\/$/, ""); // pasta da página no domínio
const CONFIG = {
  envio: "/api/felipe-farias-lead",
  whatsapp: "5594999086403", // PROVISÓRIO: número do gestor da Hurtz. Trocar pelo do Felipe (55 + DDD, só dígitos).
  video: "" // Endereço de incorporação do vídeo do Felipe, em pé (Panda, YouTube ou Vimeo). Vazio: aparece a foto felipe.webp no lugar.
};

const app = document.getElementById("app");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const guarda = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } };

/* ---------- Ícones ---------- */
const DESENHOS = {
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  certo: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  seta: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  sino: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
  visto: '<path d="M20 6 9 17l-5-5"/>',
  alerta: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  medidor: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  cadeado: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mapa: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  regua: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  subida: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  triangulo: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  girando: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>'
};
const icone = (nome, tam, estilo = "", classe = "", traco = 2) => `<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round" class="${classe}" style="${estilo}" aria-hidden="true">${DESENHOS[nome]}</svg>`;
/* Logo provisória: letra F. Quando o Felipe mandar a logo, trocar só aqui. */
const logo = tam => `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3h13v4.6h-8v3.6h7v4.4h-7V21H6z"/></svg>`;

/* ---------- Textos e opções ---------- */
const TITULOS = {
  1: ["Descubra o que o banco vê", "quando consulta o seu CPF ou CNPJ."],
  2: ["Descubra quanto crédito seu CNPJ sustenta", "antes de levar um não."],
  3: ["Seu CPF ou CNPJ pode estar sendo negado automaticamente,", "e ninguém te avisou."],
  4: ["CNPJ sem restrição e crédito negado.", "O motivo costuma estar no SCR, no rating ou nos documentos."],
  5: ["Nome limpo e crédito negado.", "O motivo costuma estar no SCR, num acordo antigo ou na renda desatualizada no banco."]
};
const CHIPS_ABERTURA = ["Empréstimo pessoal", "Financiamento", "Cartão", "Pronampe", "BNDES", "Capital de giro"];
const CHIPS = ["Pronampe", "FGI", "FINAME/BNDES", "FNE", "Fomento estadual", "Linhas cooperativas"];
const FATURAMENTOS = ["Até R$ 10 mil/mês", "R$ 10 mil a R$ 30 mil/mês", "R$ 30 mil a R$ 80 mil/mês", "R$ 80 mil a R$ 200 mil/mês", "R$ 200 mil a R$ 400 mil/mês", "Acima de R$ 400 mil/mês"];
const FAIXAS = ["ate_10k", "10_30k", "30_80k", "80_200k", "200_400k", "acima_400k"];

const PERGUNTAS = {
  perfil: { titulo: "O crédito é para você ou para a sua empresa?", nota: "O banco analisa CPF e CNPJ de formas diferentes. As próximas perguntas mudam conforme a sua resposta.",
    opcoes: ["Para a minha empresa, no CNPJ", "Para mim, no meu CPF"] },
  objetivo_pf: { titulo: "O que você quer fazer com esse crédito?", nota: "Carro, casa e empréstimo têm juros, prazos e documentos diferentes.",
    opcoes: ["Financiar um veículo", "Financiar um imóvel", "Empréstimo pessoal", "Trocar uma dívida cara por uma mais barata", "Cartão ou aumento de limite", "Ainda estou avaliando"] },
  valor_pf: { titulo: "De quanto você precisa?", nota: "Pode ser aproximado. O banco compara esse valor com a sua renda.",
    opcoes: ["Até R$ 20 mil", "R$ 20 a 50 mil", "R$ 50 a 150 mil", "R$ 150 a 300 mil", "Acima de R$ 300 mil", "Ainda não sei"] },
  renda: { titulo: "Quanto você ganha por mês?", nota: "Some salário, benefício e o que você ganha por conta própria.",
    opcoes: ["Até R$ 2 mil", "R$ 2 a 5 mil", "R$ 5 a 10 mil", "Acima de R$ 10 mil"] },
  comprovacao: { titulo: "Se o banco pedir hoje, como você comprova essa renda?", nota: "Renda que não aparece em documento não entra na conta do banco.",
    opcoes: ["Contracheque", "Aposentadoria ou benefício", "Extrato bancário ou Imposto de Renda", "Hoje não consigo comprovar"] },
  renda_banco: { titulo: "A renda que está no cadastro do seu banco é a que você ganha hoje?", nota: "O limite do cartão e do empréstimo é calculado com a renda do cadastro. Se o cadastro tem uma renda antiga, o limite fica baixo mesmo que hoje entre mais dinheiro na sua conta.",
    opcoes: ["Sim, atualizei este ano", "Não, está menor do que ganho hoje", "Não sei o que está no cadastro"] },
  consultas: { titulo: "Quantas vezes você pediu crédito nos últimos 6 meses?", nota: "Conta cartão, empréstimo, financiamento e aumento de limite. Cada pedido fica registrado no seu CPF.",
    opcoes: ["Nenhuma", "1 ou 2 vezes", "3 ou mais vezes", "Não lembro"] },
  acordo: { titulo: "Você já quitou alguma dívida com banco ou financeira por acordo com desconto?", nota: "Quando o banco aceita receber menos do que você devia, ele registra o prejuízo. O nome fica limpo, mas esse banco pode continuar recusando crédito.",
    opcoes: ["Não", "Sim, quitei com desconto", "Sim, ainda estou pagando o acordo", "Não lembro"] },
  historico_pf: { titulo: "O que o banco respondeu no seu último pedido de crédito?", nota: "Vale banco, financeira ou cooperativa. Cartão e financiamento também contam.",
    opcoes: ["Aprovou", "Negou, há menos de 6 meses", "Negou, há mais de 6 meses", "Nunca pedi crédito"] },
  restricao_pf: { titulo: "Seu nome está negativado hoje?", nota: "Vale cartão, empréstimo, boleto ou cheque atrasado, e protesto em cartório.",
    opcoes: ["Não, meu nome está limpo", "Sim, tenho dívida em atraso", "Já esteve, mas regularizei", "Não sei"] },
  score: { titulo: "Você sabe o seu score de crédito?", nota: "Score é a nota que Serasa, SPC e outros birôs dão ao seu CPF. Nome limpo com score baixo também é negado.",
    opcoes: ["Não sei / nunca consultei", "Acima de 700", "Entre 400 e 700", "Abaixo de 400"] },
  scr_pf: { titulo: "Você já viu o que o Banco Central mostra sobre o seu CPF? (Registrato / SCR)", nota: "O SCR mostra empréstimos, financiamentos e atrasos no seu nome. É o que o banco consulta antes de aprovar.",
    opcoes: ["Nunca consultei", "Consultei e está tudo em dia", "Consultei e aparece atraso ou prejuízo", "Não sei o que é"] },
  parcelas: { titulo: "Quanto da sua renda já vai para parcelas?", nota: "Some empréstimo, financiamento e fatura parcelada. Aluguel não entra.",
    opcoes: ["Não tenho parcelas", "Até 30% da renda", "De 30% a 50% da renda", "Mais de 50% da renda", "Não sei"] },
  objetivo: { titulo: "Pra que sua empresa precisa de crédito agora?", nota: "O objetivo define quais linhas fazem sentido. Cada uma tem regra própria.",
    opcoes: ["Capital de giro (dinheiro para o dia a dia)", "Expansão (estoque, filial, contratação)", "Máquinas e equipamentos", "Trocar dívida cara por crédito barato", "Comprar imóvel ou ponto comercial", "Ainda estou avaliando"] },
  valor_buscado: { titulo: "Quanto sua empresa busca captar?", nota: "Vamos comparar o que você busca com a faixa que seu CNPJ sustenta hoje.",
    opcoes: ["Até R$ 50 mil", "R$ 50 a 150 mil", "R$ 150 a 300 mil", "R$ 300 a 500 mil", "R$ 500 mil a 1 milhão", "Acima de R$ 1 milhão", "Ainda não sei"] },
  faturamento: { titulo: "Qual o faturamento mensal médio da sua empresa? (aproximado)", nota: "Essa informação define a faixa máxima que você pode captar.", opcoes: FATURAMENTOS },
  tempo_cnpj: { titulo: "Há quanto tempo seu CNPJ está ativo?", nota: "O Pronampe, por exemplo, exige no mínimo 12 meses de CNPJ ativo.",
    opcoes: ["Menos de 1 ano", "1 a 2 anos", "2 a 5 anos", "Mais de 5 anos"], verifica: "cruzando com critérios de tempo das linhas incentivadas…" },
  historico_credito: { titulo: "Sua empresa já pegou crédito antes?", nota: "Quem já teve pedido negado precisa saber o motivo antes de pedir de novo.",
    opcoes: ["Nunca pedi crédito", "Já pedi e foi negado", "Já peguei, mas pouco ou caro", "Já capto bem, quero melhorar condições"] },
  funcionarios: { titulo: "Quantos funcionários CLT sua empresa possui atualmente?", nota: "Algumas linhas dão preferência a empresas que geram mais empregos.",
    opcoes: ["Nenhum (só sócios)", "1 a 5", "6 a 10", "11 a 20", "21 a 50", "Mais de 50"] },
  segmento: { titulo: "Qual o segmento da sua empresa?", nota: "Algumas linhas são exclusivas de certos setores, como turismo, agro e indústria.",
    opcoes: ["Comércio/varejo", "Indústria", "Serviços", "Alimentação (bares/restaurantes)", "Construção civil", "Saúde", "Transporte/logística", "Agronegócio", "Tecnologia", "Outro"] },
  garantias: { titulo: "Sua empresa possui algum desses?", nota: "Com garantia, algumas linhas cobram taxa menor. Garantia não é obrigatória.", varias: true,
    opcoes: ["Ponto físico (loja, escritório, galpão)", "Imóvel próprio (residencial, comercial ou terreno)", "Veículo quitado", "Nenhum desses"], verifica: "verificando requisitos de garantia (FGI / CGI)…" },
  banco: { titulo: "Onde entra o dinheiro das vendas da sua empresa?", nota: "O banco só considera o faturamento que passa pela conta da empresa.",
    opcoes: ["Conta PJ em banco com agência", "Conta PJ só em banco digital", "Parte na conta PJ, parte na minha conta pessoal", "Na minha conta pessoal"] },
  scr: { titulo: "Você sabe qual é o seu SCR? (Sistema de Informações de Crédito do Banco Central)", nota: "O SCR registra todas as suas operações de crédito. É a primeira coisa que o banco consulta.",
    opcoes: ["Sim, conheço meu SCR e está limpo", "Sim, conheço e tenho algumas restrições", "Já ouvi falar mas nunca consultei", "Não sei o que é SCR"] },
  ecf: { titulo: "Sua empresa entrega ECF (Escrituração Contábil Fiscal) ao Governo?", nota: "ECF atrasada ou incorreta trava a análise na maioria das linhas governamentais. Se não souber, pergunte ao seu contador.",
    opcoes: ["Sim, entregamos em dia", "Sim, mas com atrasos", "Não sei se entregamos", "Não sei o que é ECF"] },
  documentos: { titulo: "Como está a contabilidade da empresa?", nota: "Documento faltando, balanço desatualizado ou certidão vencida reprovam o pedido mesmo com faturamento bom.",
    opcoes: ["Balanço, DRE e certidões em dia", "Tenho contador, mas não sei se está tudo em dia", "Balanço atrasado ou certidão vencida", "Não tenho contador"] },
  rating: { titulo: "Você sabe o rating bancário da sua empresa? (score de crédito empresarial)", nota: "Rating é a nota que o banco dá ao CNPJ. Cada pedido negado fica registrado e pesa no próximo.",
    opcoes: ["Não sei / nunca consultei", "Sim, é A ou B (excelente)", "Sim, é C (médio)", "Sim, é D, E ou F (ruim)"] },
  protestos: { titulo: "Sua empresa tem protestos ou dívidas ativas registradas?", nota: "Boa parte das pendências pode ser negociada ou removida, quando se sabe que existem.",
    opcoes: ["Não sei / nunca consultei", "Não, cadastro limpo", "Sim, tenho protestos/dívidas", "Tive no passado mas já regularizei"] }
};
const [PONTO, IMOVEL, VEICULO, NENHUM] = PERGUNTAS.garantias.opcoes;
const ROTA_PJ = ["perfil", "objetivo", "valor_buscado", "faturamento", "tempo_cnpj", "historico_credito", "funcionarios", "segmento", "garantias", "banco", "@pausa", "scr", "ecf", "documentos", "rating", "protestos", "@cnpj", "@contato", "@gerando", "@resultado"];
const ROTA_PF = ["perfil", "objetivo_pf", "valor_pf", "renda", "comprovacao", "renda_banco", "@pausa", "historico_pf", "consultas", "restricao_pf", "acordo", "score", "scr_pf", "parcelas", "@contato", "@resultado"];
let ROTA = ROTA_PJ;
const pf = () => estado.r.perfil === PERGUNTAS.perfil.opcoes[1];

/* ---------- Estado ---------- */
const novoEstado = () => ({ r: {}, cnpj: "", empresa: null, semCnpj: false, lido: "preenchimento", nome: "", telefone: "", email: "", desenquadrou: false, uf: "", avisar: false, tocou: false });
let estado = novoEstado(), passo = 0, verificacoes = [], vistos = new Set(), ocupado = false;
let id = guarda("pa_id");
const protocolo = () => id ? id.slice(0, 8).toUpperCase() : "————————";
const faixa = () => FAIXAS[FATURAMENTOS.indexOf(estado.r.faturamento)] ?? null;
const mei = () => estado.empresa?.mei === true;

/* ---------- Abertura ---------- */
function abertura() {
  const h = new URLSearchParams(location.search).get("h");
  const [t1, t2] = TITULOS[h] || TITULOS[1];
  const botao = (cls = "") => `<button data-iniciar class="fx-botao ${cls}">INICIAR MINHA PRÉ-ANÁLISE GRATUITA${icone("seta", 20)}</button>`;
  const video = CONFIG.video ? `<div class="fx-video"><iframe src="${esc(CONFIG.video)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Vídeo do especialista"></iframe></div>` : "";
  const PARA = [
    ["Pessoa física", "Quer empréstimo, financiamento, cartão ou aumento de limite, com nome limpo ou não."],
    ["Empresa com CNPJ ativo", "Precisa de capital de giro, expansão, máquinas ou trocar uma dívida cara. Empresa enquadrada como MEI não entra nesta análise."],
    ["Já teve crédito negado", "Sem saber o motivo, o próximo pedido tende a parar no mesmo ponto."],
    ["Vai pedir crédito nos próximos meses", "Para chegar ao banco com o pedido pronto e não somar mais um pedido negado."]
  ];
  const DESCOBRE = [
    ["Como o banco lê o seu perfil", "No CPF: renda, renda no cadastro do banco e parcelas. No CNPJ: situação, abertura e porte no registro público."],
    ["O que pode travar a aprovação", "No CPF: score, SCR, nome negativado e acordos antigos. No CNPJ: rating, documentos e protestos."],
    ["Quais linhas combinam com a sua empresa", "No CNPJ: Pronampe, FGI, BNDES, FNE e linhas do seu estado, cruzadas com as suas respostas."],
    ["O que resolver antes do pedido", "Para escolher o crédito certo e o banco certo antes de pedir."]
  ];
  app.innerHTML = `<div class="fx">
    <header class="fx-topo"><div class="fx-marca"><span class="fx-logo">${logo(18)}</span><span>Felipe Farias<small>Análise de crédito para CPF e CNPJ</small></span></div></header>
    <section class="fx-hero">
      <div class="fx-selo"><span class="fx-ponto"></span>PRÉ-ANÁLISE GRATUITA · CPF E CNPJ</div>
      <div class="fx-chips">${CHIPS_ABERTURA.map(c => `<span>${c}</span>`).join("")}</div>
      <h1 class="fx-titulo${(t1 + t2).length > 80 ? " fx-longo" : ""}">${t1} <em>${t2}</em></h1>
      <p class="fx-sub">Antes de aprovar, o banco consulta o seu histórico no Banco Central (SCR), o score do CPF ou o rating da empresa, e os documentos. Em 2 minutos você vê o que pode travar o seu pedido.</p>
      ${video}
      ${botao()}
      <div class="fx-garantias"><span>${icone("relogio", 16)} Leva 2 minutos</span><span>${icone("certo", 16)} Resultado na hora</span><span>${icone("cadeado", 16)} Sem custo</span></div>
      <div class="fx-numeros"><div><b>2 min</b><span>para responder</span></div><div><b>CPF</b><span>ou CNPJ</span></div><div><b>R$ 0</b><span>sem custo</span></div></div>
    </section>
    <section class="fx-faixa"><div class="fx-bloco">
      <div class="fx-rotulo">Para quem é</div>
      <h2 class="fx-h2">A pré-análise é para você se:</h2>
      <div class="fx-grade">${PARA.map(([a, b]) => `<div class="fx-cartao"><span class="fx-check">${icone("certo", 16)}</span><div><b>${a}</b><p>${b}</p></div></div>`).join("")}</div>
    </div></section>
    <section class="fx-bloco">
      <div class="fx-rotulo">O que você vai descobrir</div>
      <h2 class="fx-h2">A pré-análise mostra o que o banco vê antes de você chegar lá.</h2>
      <ol class="fx-passos">${DESCOBRE.map(([a, b], i) => `<li><span class="fx-num">0${i + 1}</span><div><b>${a}</b><p>${b}</p></div></li>`).join("")}</ol>
      ${botao("fx-botao-meio")}
    </section>
    <section class="fx-final"><div class="fx-bloco">
      <div class="fx-rotulo fx-rotulo-claro">Próximo passo</div>
      <h2 class="fx-h2">Faça a pré-análise antes de pedir crédito.</h2>
      <p>Quem chega ao banco sabendo o que está no SCR, no score e no rating escolhe o crédito certo e corrige o que trava antes de pedir.</p>
      ${botao("fx-botao-branco")}
    </div></section>
    <footer class="fx-rodape">Felipe Farias · Análise de crédito para CPF e CNPJ<br>Pré-análise informativa. Não garante aprovação de crédito. Sem vínculo com Banco Central, SPC ou Serasa.<br><a href="${BASE}/privacidade">Política de privacidade</a></footer>
  </div>`;
  app.querySelectorAll("[data-iniciar]").forEach(b => b.onclick = () => { guarda("pa_iniciada", "1"); navegar("/pre-analise"); });
}

function privacidade() {
  app.innerHTML = `<div class="min-h-screen bg-background"><main class="max-w-2xl mx-auto px-4 py-10 space-y-4">
    <div class="label-caps">Felipe Farias</div><h1 class="text-2xl font-semibold text-foreground">Política de Privacidade</h1>
    <p class="text-[15px] text-muted-foreground leading-relaxed">Coletamos apenas os dados necessários para gerar sua Pré-Análise de Aprovação gratuita: respostas do questionário, CNPJ (só no caminho de empresa), nome, WhatsApp e e-mail. No caminho de pessoa física não pedimos CPF. O CNPJ é consultado em bases públicas do registro público do CNPJ exclusivamente para leitura cadastral. Não compartilhamos dados com terceiros e você pode solicitar a exclusão a qualquer momento.</p>
    <p class="text-[13px] text-muted-foreground">Contato: <a class="underline underline-offset-2" href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p></main></div>`;
}

/* ---------- Painel do documento ---------- */
const CURTO = {
  historico_credito: ["Nunca captou", "Negativa anterior", "Captou abaixo do potencial", "Capta ativamente"],
  scr: ["declarado limpo", "restrições declaradas", "não consultado", "desconhece"],
  ecf: ["em dia", "com atrasos", "a verificar", "a verificar"],
  rating: ["não consultado", "A-B", "C", "D-F"],
  protestos: ["a verificar", "sem registro declarado", "declarados", "declarados (regularizados)"],
  banco: ["conta PJ com agência", "conta PJ digital", "parte fora da conta PJ", "fora da conta PJ"],
  documentos: ["em dia (declarado)", "a verificar", "pendências declaradas", "sem contador"]
};
function campos() {
  if (!estado.r.perfil) return [];
  if (pf()) {
    const r = estado.r;
    return [
      ["p0", "Perfil: pessoa física (CPF)"],
      r.objetivo_pf && ["p1", `Finalidade: ${r.objetivo_pf}`],
      r.valor_pf && ["p2", `Crédito pretendido: ${r.valor_pf}`],
      r.renda && ["p3", `Renda declarada: ${r.renda}/mês`],
      r.comprovacao && ["p4", `Comprovação: ${r.comprovacao}`],
      r.renda_banco && ["p5", `Renda no cadastro do banco: ${r.renda_banco}`],
      r.historico_pf && ["p6", `Último pedido: ${r.historico_pf}`],
      r.consultas && ["p7", `Pedidos em 6 meses: ${r.consultas}`],
      r.restricao_pf && ["p8", `Nome: ${r.restricao_pf}`],
      r.acordo && ["p9", `Acordo com desconto: ${r.acordo}`],
      r.score && ["p10", `Score: ${r.score} (não auditado)`, true],
      r.scr_pf && ["p11", `SCR: ${r.scr_pf}`, true],
      r.parcelas && ["p12", `Renda em parcelas: ${r.parcelas}`]
    ].filter(Boolean);
  }
  const r = estado.r, curto = k => CURTO[k][PERGUNTAS[k].opcoes.indexOf(r[k])];
  const bens = [[PONTO, "ponto físico"], [IMOVEL, "imóvel próprio"], [VEICULO, "veículo quitado"]].filter(b => r.garantias?.includes(b[0])).map(b => b[1]);
  return [
    r.objetivo && ["t1", `Finalidade: ${r.objetivo}`],
    r.valor_buscado && ["t2", `Crédito pretendido: ${r.valor_buscado}`],
    r.faturamento && ["t3", `Faturamento declarado: ${r.faturamento}`],
    r.tempo_cnpj && ["t4", `Tempo de atividade: ${r.tempo_cnpj} (a confirmar no registro público do CNPJ)`],
    r.historico_credito && ["t5", `Histórico de crédito: ${curto("historico_credito")}`],
    r.funcionarios && ["t6", `Quadro CLT: ${r.funcionarios}`],
    ["t7", `Estrutura e garantias: ${bens.length ? bens.join(", ") : "não informadas"}`],
    r.banco && ["t8", `Faturamento: ${curto("banco")}`],
    r.scr && ["t9", `SCR: ${curto("scr")} (leitura oficial pendente)`, true],
    r.ecf && ["t10", `ECF: ${curto("ecf")}`],
    r.documentos && ["t13", `Balanço e certidões: ${curto("documentos")}`],
    r.rating && ["t11", `Rating: ${curto("rating")} (não auditado)`, true],
    r.protestos && ["t12", `Apontamentos: ${curto("protestos")}`]
  ].filter(Boolean);
}

function painel() {
  const alvo = app.querySelector("[data-painel]");
  if (!alvo) return;
  const lista = campos(), n = estado.lido, processando = !pf() && (ROTA[passo] === "segmento" || ROTA.indexOf("@cnpj") <= passo) && !estado.empresa && !estado.semCnpj;
  const selo = { autenticado: ["DOCUMENTO AUTENTICADO", "var(--sem-green)", "white"], congelado: ["DOCUMENTO SALVO", "var(--muted)", "var(--foreground)"] }[n] || ["EM PREENCHIMENTO", "var(--sem-yellow)", "var(--navy-deep)"];
  const empresa = n === "congelado" ? "Documento salvo. Retome pelo link no seu WhatsApp" : n === "autenticado" && estado.empresa?.razao ? estado.empresa.razao : processando ? "leitura oficial em processamento" : "aguardando leitura do CNPJ";
  const titular = !estado.r.perfil ? "Perfil: a definir" : pf() ? "Titular: pessoa física (não pedimos CPF)" : `Empresa: ${empresa}`;
  const novo = chave => { const n = !vistos.has(chave); vistos.add(chave); return n; };
  const primeira = !vistos.size;
  const linha = (chave, dentro, extra = "") => `<div class="flex items-center gap-1.5 text-[11.5px] ${extra} ${novo(chave) && !primeira ? "entra-lado" : ""}" style="font-variant-caps:small-caps;letter-spacing:.2px">${dentro}</div>`;
  const visto = icone("visto", 11, "color:var(--sem-green)", "flex-none");
  const chips = ROTA[passo] === "@pausa" && !pf();
  alvo.innerHTML = `<div class="relative overflow-hidden rounded-b-xl shadow-md" style="background:var(--navy-deep);color:white;max-height:34dvh">
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06] select-none" style="font-size:44px;font-weight:800;letter-spacing:2px;transform:rotate(-14deg)">PRÉ-ANÁLISE</div>
    <div class="relative p-3.5 md:p-4">
      <div class="flex items-start justify-between gap-2"><div class="min-w-0">
        <div class="tabular-nums" style="font-size:10px;letter-spacing:1.6px;opacity:.75;text-transform:uppercase">Pré-Análise Nº ${protocolo()}</div>
        <div class="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold leading-tight truncate ${novo("e:" + empresa) ? "autentica" : ""}">${icone("escudo", 13, "opacity:.85")}<span class="truncate">${esc(titular)}</span>${n === "autenticado" ? icone("visto", 13, "color:var(--sem-green)") : ""}</div>
        ${n === "autenticado" && estado.empresa?.situacao ? `<div class="text-[10.5px] opacity-80 mt-0.5">Situação ${esc(estado.empresa.situacao)} · Fonte: dados públicos do CNPJ · base de atualização mensal</div>` : ""}
      </div><span class="flex-none tabular-nums" style="background:${selo[1]};color:${selo[2]};font-size:9.5px;letter-spacing:1.4px;padding:3px 7px;border-radius:4px;font-weight:700;text-transform:uppercase">${selo[0]}</span></div>
      <div data-lista class="mt-2.5 space-y-1 overflow-y-auto pr-1" style="max-height:16dvh">
        ${lista.map(([chave, texto, cad]) => linha(chave, `${visto}<span class="truncate opacity-95">${esc(texto)}</span>${cad ? icone("cadeado", 10, "", "flex-none opacity-75") : ""}`, "tabular-nums")).join("")}
        ${verificacoes.map(v => linha("v-" + v.id, `${v.pronto ? visto : icone("girando", 11, "", "animate-spin flex-none opacity-80")}<span class="truncate opacity-90">${v.pronto ? "registrado" : v.texto}</span>`)).join("")}
      </div>
      ${chips ? `<div class="mt-2 ${novo("chips") ? "abre-faixa" : ""}"><div class="text-[10.5px] opacity-80 mb-1">As próximas respostas são usadas para verificar estes critérios:</div><div class="flex flex-wrap gap-1">${CHIPS.map(c => `<span class="text-[10px] px-1.5 py-0.5 rounded" style="background:rgba(255,255,255,0.08)">${c}</span>`).join("")}</div></div>` : ""}
      <div class="mt-2 flex items-center justify-between text-[10px] opacity-80 tabular-nums"><span>${lista.length} de 13 campos registrados</span>${n === "autenticando" ? `<span class="flex items-center gap-1">${icone("girando", 10, "", "animate-spin")} autenticando…</span>` : ""}</div>
    </div></div>`;
  const rola = alvo.querySelector("[data-lista]");
  rola.scrollTop = rola.scrollHeight;
}

async function verificar(idv, texto, ms = 450) {
  const v = { id: idv, texto, pronto: false };
  verificacoes = verificacoes.filter(x => x.id !== idv).concat(v);
  painel(); await espera(ms);
  v.pronto = true; painel(); await espera(200);
}

/* ---------- Telas ---------- */
function ir(n) {
  passo = n;
  desenhar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function desenhar() {
  const tela = ROTA[passo], comPainel = tela !== "@resultado";
  if (!app.querySelector("[data-tela]") || !!app.querySelector("[data-painel]") !== comPainel)
    app.innerHTML = `<div class="min-h-screen bg-background flex flex-col">${comPainel ? `<div class="sticky top-0 z-40 pt-[env(safe-area-inset-top)]"><div class="max-w-2xl mx-auto px-4" data-painel></div></div>` : ""}<main class="flex-1 max-w-2xl w-full mx-auto px-4 py-6" data-tela></main></div>`;
  painel();
  const main = app.querySelector("[data-tela]");
  ({ "@pausa": pausa, "@cnpj": telaCnpj, "@contato": telaContato, "@gerando": gerando, "@resultado": resultado }[tela] || (m => pergunta(m, tela)))(main);
}

function pergunta(main, chave) {
  const p = PERGUNTAS[chave], escolhas = [].concat(estado.r[chave] ?? []);
  const opcao = (o, i) => {
    const sim = escolhas.includes(o);
    return `<button type="button" data-op="${i}" aria-pressed="${sim}" class="w-full text-left rounded-lg border px-4 py-3.5 md:py-4 transition-all flex items-center gap-3 bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sim ? "border-navy shadow-[0_1px_0_var(--navy)] ring-1 ring-navy" : "border-hairline hover:border-navy/50 hover:bg-navy-soft/30"}" style="${sim ? "border-color:var(--navy)" : ""}"><span class="flex-none w-5 h-5 rounded border flex items-center justify-center transition-colors ${sim ? "text-primary-foreground border-transparent" : "border-input"}" style="${sim ? "background:var(--navy)" : ""}">${sim ? icone("visto", 14, "", "", 3) : ""}</span><span class="text-[15px] leading-snug text-foreground">${esc(o)}</span></button>`;
  };
  main.innerHTML = `<div class="space-y-4"><h1 class="text-xl md:text-2xl font-semibold text-foreground leading-snug">${p.titulo}</h1><div class="space-y-2.5">${p.opcoes.map(opcao).join("")}</div><p class="text-[13px] text-muted-foreground leading-relaxed pt-1">${p.nota}</p>${p.varias ? `<button type="button" data-continuar ${escolhas.length ? "" : "disabled"} class="w-full mt-2 py-3.5 rounded-lg font-semibold text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed transition" style="background:var(--navy)">Continuar</button>` : ""}</div>`;
  const avancar = async () => {
    ocupado = true;
    if (!id) { id = uuid(); guarda("pa_id", id); }
    painel(); await espera(280);
    ocupado = false;
    if (p.verifica) verificar(chave, p.verifica);
    ir(passo + 1);
  };
  main.querySelectorAll("[data-op]").forEach(b => b.onclick = () => {
    if (ocupado) return;
    const o = p.opcoes[b.dataset.op];
    if (p.varias) {
      const tem = escolhas.includes(o);
      estado.r[chave] = o === NENHUM ? (tem ? [] : [o]) : tem ? escolhas.filter(x => x !== o) : escolhas.filter(x => x !== NENHUM).concat(o);
    } else if (chave === "perfil") {
      if (estado.r.perfil !== o) estado.r = { perfil: o };
      ROTA = o === PERGUNTAS.perfil.opcoes[1] ? ROTA_PF : ROTA_PJ;
    } else estado.r[chave] = o;
    pergunta(main, chave); painel();
    main.querySelector(`[data-op="${b.dataset.op}"]`).focus({ preventScroll: true });
    if (!p.varias) avancar();
  });
  if (p.varias) main.querySelector("[data-continuar]").onclick = () => { if (!ocupado && escolhas.length) avancar(); };
}

function pausa(main) {
  if (pf()) {
    main.innerHTML = `<div class="space-y-5"><div class="rounded-xl border border-hairline bg-card p-5 md:p-6 space-y-4"><div class="flex items-start gap-2">${icone("triangulo", 20, "color:var(--sem-yellow)")}<h1 class="text-lg md:text-xl font-semibold text-foreground">As próximas 7 perguntas são sobre o que o banco consulta no seu CPF.</h1></div><p class="text-[15px] text-foreground leading-relaxed">Antes de aprovar, o banco consulta o seu histórico no Banco Central (SCR), o score dos birôs, os pedidos de crédito recentes e quanto da sua renda já está em parcelas. Com o nome limpo, o pedido ainda pode ser negado por score baixo, acordo antigo ou renda comprometida.</p><p class="text-[15px] text-foreground leading-relaxed">Se não souber alguma resposta, marque "não sei": isso também entra na análise.</p><button data-continuar class="w-full py-3.5 rounded-lg font-semibold text-primary-foreground" style="background:var(--navy)">Continuar</button></div></div>`;
    main.querySelector("[data-continuar]").onclick = () => ir(passo + 1);
    return;
  }
  main.innerHTML = `<div class="space-y-5"><div class="rounded-xl border border-hairline bg-card p-5 md:p-6 space-y-4"><div class="flex items-start gap-2">${icone("triangulo", 20, "color:var(--sem-yellow)")}<h1 class="text-lg md:text-xl font-semibold text-foreground">As próximas 5 perguntas são mais técnicas.</h1></div><p class="text-[15px] text-foreground leading-relaxed">Antes de olhar o faturamento, o banco consulta o SCR da empresa (o histórico de crédito no Banco Central), o rating bancário (a nota que o banco dá ao CNPJ) e os documentos: balanço, ECF e certidões. Um problema em qualquer um desses pontos reprova o pedido, mesmo com faturamento bom.</p><p class="text-[15px] text-foreground leading-relaxed">As próximas perguntas verificam esses pontos no seu caso. Se não souber alguma resposta, marque "não sei": isso também entra na análise.</p><button data-continuar class="w-full py-3.5 rounded-lg font-semibold text-primary-foreground" style="background:var(--navy)">Continuar</button></div></div>`;
  main.querySelector("[data-continuar]").onclick = () => ir(passo + 1);
}

/* ---------- CNPJ ---------- */
const digitos = v => String(v || "").replace(/\D+/g, "");
const mascaraCnpj = v => digitos(v).slice(0, 14).replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2");
function cnpjValido(c) {
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  const dv = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += c[i] * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === +c[12] && dv(13) === +c[13];
}
const BOTAO = "w-full py-4 rounded-lg font-semibold text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2";
/* Mantém o cursor no lugar quando a máscara muda o texto. */
function aplicarMascara(campo, f) {
  const antes = digitos(campo.value.slice(0, campo.selectionStart)).length;
  campo.value = f(campo.value);
  let i = 0, n = 0;
  while (i < campo.value.length && n < antes) if (/\d/.test(campo.value[i++])) n++;
  if (document.activeElement === campo) campo.setSelectionRange(i, i);
}

function telaCnpj(main) {
  main.innerHTML = `<div class="space-y-5"><div><h1 class="text-xl md:text-2xl font-semibold text-foreground leading-snug">Agora digite o CNPJ da empresa.</h1><p class="mt-2 text-[15px] text-muted-foreground">Consultamos na hora os dados públicos do CNPJ: situação, data de abertura e porte. O banco começa a análise por esses dados.</p></div>
    <div><label for="cnpj" class="label-caps mb-1.5 block">CNPJ</label><input id="cnpj" inputmode="numeric" autocomplete="off" placeholder="00.000.000/0000-00" value="${mascaraCnpj(estado.cnpj)}" class="w-full text-lg tabular-nums px-4 py-3.5 rounded-lg border bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input"><p data-erro hidden class="mt-1.5 text-[13px] text-destructive">CNPJ inválido. Confira os números.</p></div>
    <label class="flex items-start gap-3 cursor-pointer"><input type="checkbox" id="aceite" class="mt-1 w-4 h-4 accent-primary flex-none"><span class="text-[13px] text-foreground leading-relaxed">Autorizo a consulta dos dados cadastrais públicos do CNPJ informado para geração da minha Pré-Análise, conforme a <a href="/privacidade" target="_blank" class="underline underline-offset-2" style="color:var(--navy)">Política de Privacidade</a>.</span></label>
    <button type="button" data-ler disabled class="${BOTAO}" style="background:var(--navy)">LER MEU CNPJ AGORA${icone("seta", 18)}</button>
    <button type="button" data-sem class="w-full text-center text-[14px] underline underline-offset-2 text-muted-foreground py-2">Não tenho o CNPJ aqui agora</button>
    <div class="flex items-center gap-2 text-[12px] text-muted-foreground pt-1">${icone("cadeado", 12)}Consulta a dados públicos do registro público do CNPJ. Sem custo.</div></div>`;
  const campo = main.querySelector("#cnpj"), aceite = main.querySelector("#aceite"), ler = main.querySelector("[data-ler]"), erro = main.querySelector("[data-erro]");
  const confere = () => {
    const c = digitos(campo.value), ruim = c.length === 14 && !cnpjValido(c);
    ler.disabled = !(cnpjValido(c) && aceite.checked);
    erro.hidden = !ruim;
    campo.classList.toggle("border-destructive", ruim); campo.classList.toggle("border-input", !ruim);
  };
  campo.oninput = () => { aplicarMascara(campo, mascaraCnpj); confere(); };
  aceite.onchange = confere;
  ler.onclick = async () => {
    estado.cnpj = digitos(campo.value); estado.semCnpj = false;
    campo.readOnly = aceite.disabled = ler.disabled = main.querySelector("[data-sem]").disabled = true;
    ler.textContent = "Consultando…";
    estado.lido = "autenticando"; painel();
    estado.empresa = await consultar(estado.cnpj);
    estado.lido = estado.empresa ? "autenticado" : "preenchimento";
    ir(passo + 1);
  };
  main.querySelector("[data-sem]").onclick = () => { Object.assign(estado, { semCnpj: true, lido: "congelado", cnpj: "", empresa: null }); ir(passo + 1); };
}

/* Consulta pública (BrasilAPI, dados da Receita). Sem resposta em 9 segundos, segue sem a leitura. */
async function consultar(c) {
  const corta = new AbortController(), limite = setTimeout(() => corta.abort(), 9000);
  try {
    const resp = await fetch("https://brasilapi.com.br/api/cnpj/v1/" + c, { signal: corta.signal });
    if (!resp.ok) return null;
    const d = await resp.json();
    return { razao: d.razao_social || "", uf: d.uf || "", municipio: d.municipio || "", situacao: d.descricao_situacao_cadastral || "", abertura: d.data_inicio_atividade || "", mei: d.opcao_pelo_mei === true };
  } catch (e) { return null; } finally { clearTimeout(limite); }
}

/* ---------- Contato ---------- */
const soFone = v => digitos(v).slice(0, 13);
function mascaraFone(v) {
  const t = soFone(v), n = t.slice(2);
  if (t.length <= 2) return "+" + t;
  if (n.length <= 2) return `+${t.slice(0, 2)} (${n}`;
  if (n.length <= 7) return `+${t.slice(0, 2)} (${n.slice(0, 2)}) ${n.slice(2)}`;
  const corte = 2 + (n.length >= 11 ? 5 : 4);
  return `+${t.slice(0, 2)} (${n.slice(0, 2)}) ${n.slice(2, corte)}${n.slice(corte) ? "-" + n.slice(corte) : ""}`;
}

function telaContato(main) {
  const campo = (idc, rotulo, extra) => `<div><label for="${idc}" class="label-caps mb-1.5 block">${rotulo}</label><input id="${idc}" ${extra} class="w-full px-4 py-3 rounded-lg border bg-card text-[15px] ${idc === "fone" ? "tabular-nums " : ""}focus:outline-none focus-visible:ring-2 focus-visible:ring-ring border-input"></div>`;
  const botao = estado.semCnpj ? "RECEBER MEU LINK NO WHATSAPP" : "VER MEU RESULTADO";
  main.innerHTML = `<div class="space-y-5"><div><h1 class="text-xl md:text-2xl font-semibold text-foreground leading-snug">Sua Pré-Análise está sendo gerada.</h1><p class="mt-2 text-[15px] text-muted-foreground">${pf() ? "Diga pra quem enviamos o resultado:" : "Enquanto lemos seu CNPJ, diga pra quem enviamos o resultado:"}</p></div>
    <div class="space-y-4">${campo("nome", "Nome", `autocomplete="name" maxlength="60" placeholder="Seu nome" value="${esc(estado.nome)}"`)}${campo("fone", "WhatsApp (com DDD)", `type="tel" inputmode="tel" autocomplete="tel" placeholder="+55 (11) 90000-0000" value="${esc(mascaraFone(estado.telefone || "55"))}"`)}${campo("email", "E-mail", `type="email" inputmode="email" autocomplete="email" maxlength="80" placeholder="voce@email.com" value="${esc(estado.email)}"`)}</div>
    <button type="button" data-enviar disabled class="${BOTAO}" style="background:var(--navy)">${botao}${icone("seta", 18)}</button></div>`;
  const [nome, fone, email] = ["nome", "fone", "email"].map(i => main.querySelector("#" + i)), enviar = main.querySelector("[data-enviar]");
  const regras = [[nome, () => nome.value.trim().length >= 2], [fone, () => /^55[1-9]{2}9?\d{8}$/.test(soFone(fone.value))], [email, () => /^\S+@\S+\.\S+$/.test(email.value.trim())]];
  let saiu = false;
  const confere = () => {
    regras.forEach(([c, ok]) => { const ruim = saiu && !ok(); c.classList.toggle("border-destructive", ruim); c.classList.toggle("border-input", !ruim); });
    enviar.disabled = !regras.every(r => r[1]());
  };
  // Preenchimento automático costuma trazer o número sem o 55.
  fone.oninput = () => { const d = digitos(fone.value); if (/^[1-9]{2}9\d{8}$/.test(d) && !/^\+?55/.test(fone.value)) fone.value = "55" + d; aplicarMascara(fone, mascaraFone); confere(); };
  // O campo já vem com +55: sem isto, o cursor pode cair antes dele e embaralhar o número.
  fone.onfocus = () => setTimeout(() => { if (soFone(fone.value) === "55") fone.setSelectionRange(3, 3); });
  nome.oninput = email.oninput = confere;
  [nome, fone, email].forEach(c => c.onblur = () => { saiu = true; confere(); });
  confere();
  enviar.onclick = () => {
    Object.assign(estado, { nome: nome.value.trim(), telefone: soFone(fone.value), email: email.value.trim() });
    enviarContato();
    ir(ROTA.indexOf(pf() || estado.semCnpj ? "@resultado" : "@gerando"));
  };
}

async function gerando(main) {
  main.innerHTML = `<div class="min-h-[40vh] flex items-center justify-center label-caps text-muted-foreground" role="status">Gerando sua pré-análise…</div>`;
  await verificar("p1", "consultando os dados públicos do CNPJ…", 1200);
  await verificar("p2", "cruzando suas respostas com os dados oficiais…", 1200);
  await verificar("p3", "calculando sua rota de crédito preliminar…", 1400);
  if (main.isConnected && ROTA[passo] === "@gerando") ir(passo + 1);
}

/* Manda o contato para a planilha. O resultado aparece mesmo se o envio falhar; tenta 3 vezes. */
const origem = ["utm_source", "utm_campaign", "utm_content"].map(k => new URLSearchParams(location.search).get(k)).filter(Boolean).join(" / ");
if (origem) guarda("pa_origem", origem);
async function enviarContato() {
  const r = estado.r, e = estado.empresa;
  if (pf()) {
    const pts = avaliarPF(), extraPF = [["E-mail", estado.email], ["Renda no banco", r.renda_banco], ["Pedidos 6m", r.consultas], ["Acordo", r.acordo], ["Score", r.score], ["SCR", r.scr_pf], ["Parcelas", r.parcelas]].filter(x => x[1]).map(x => x.join(": ")).join(" | ");
    return postar(JSON.stringify({
      id, nome: estado.nome, telefone: estado.telefone.slice(2), tocou: estado.tocou, origem: ["Página ficha", guarda("pa_origem")].filter(Boolean).join(" / "),
      perfil: "Pessoa física", objetivo: r.objetivo_pf, valor: r.valor_pf, renda: r.renda, base: r.comprovacao, historico: r.historico_pf, restricoes: r.restricao_pf,
      organizacao: extraPF, empresa: "", cnpj: "", pendentes: `CPF; nível ${nivel()}; ${pts.filter(p => p.s !== "ok").length} pontos de trava`
    }));
  }
  // A planilha não tem coluna para estas respostas: vão juntas em "organizacao".
  const extra = [["E-mail", estado.email], ["SCR", r.scr], ["ECF", r.ecf], ["Contabilidade", r.documentos], ["Conta", r.banco], ["Rating", r.rating], ["Funcionários", r.funcionarios], ["Segmento", r.segmento], ["Garantias", (r.garantias || []).join("; ")], ["Pediu aviso futuro", estado.avisar ? "Sim" : ""], ["Pediu o link", estado.semCnpj ? "Sim, sem CNPJ na hora" : ""]].filter(x => x[1]).map(x => x.join(": ")).join(" | ");
  const corpo = JSON.stringify({
    id, nome: estado.nome, telefone: estado.telefone.slice(2), tocou: estado.tocou, origem: ["Página ficha", guarda("pa_origem")].filter(Boolean).join(" / "),
    perfil: "Empresa", objetivo: r.objetivo, valor: r.valor_buscado, renda: r.faturamento, base: r.tempo_cnpj, historico: r.historico_credito, restricoes: r.protestos,
    organizacao: extra, empresa: e?.razao || "", cnpj: mascaraCnpj(estado.cnpj), pendentes: faixa() === "ate_10k" ? "Faturamento até R$ 10 mil" : mei() ? "MEI" : `Nível ${nivel()}; ${travas().length} pontos de trava`
  });
  return postar(corpo);
}
async function postar(corpo) {
  for (let i = 0; i < 3; i++) {
    try {
      const resp = await fetch(CONFIG.envio, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo, keepalive: true });
      if (resp.ok || resp.status < 500) return;
    } catch (err) {}
    await espera(1500 * (i + 1));
  }
}

/* ---------- Regras das linhas (as mesmas do original) ---------- */
const TODAS = "todas";
const LINHAS = [
  { id: "pronampe", nome: "Linha Governamental Incentivada", ufs: TODAS, anos: 1 },
  { id: "fomento_go", nome: "Linha de Fomento Estadual (GO)", ufs: ["GO"], anos: 1 },
  { id: "fomento_mg", nome: "Linha de Fomento Estadual (MG)", ufs: ["MG"], anos: 1 },
  { id: "fomento_rs", nome: "Linha de Fomento Estadual (RS)", ufs: ["RS"], anos: 1 },
  { id: "brde_sul", nome: "Linha de Desenvolvimento Regional Sul", ufs: ["RS", "SC", "PR"], anos: 2 },
  { id: "fgi", nome: "Linha com Garantia FGI", ufs: TODAS, anos: 3 },
  { id: "cgi_imovel", nome: "Linha com Garantia de Imóvel", ufs: TODAS, imovel: true },
  { id: "finame_bndes", nome: "Linha para Máquinas e Expansão", ufs: TODAS, anos: 2, objetivos: ["Expansão (estoque, filial, contratação)", "Máquinas e equipamentos"] },
  { id: "fne_nordeste", nome: "Linha do Nordeste (FNE)", ufs: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"] },
  { id: "cooperativa", nome: "Linha Cooperativa", ufs: TODAS }
];
const ANOS = { "Menos de 1 ano": .5, "1 a 2 anos": 1.5, "2 a 5 anos": 3.5, "Mais de 5 anos": 7 };
const idade = data => { const t = data ? new Date(data).getTime() : NaN; return Number.isNaN(t) ? null : (Date.now() - t) / 31557600000; };

function calcular() {
  const r = estado.r, uf = estado.empresa?.uf || estado.uf || null, anos = idade(estado.empresa?.abertura) ?? ANOS[r.tempo_cnpj] ?? null;
  const ok = [], travadas = [];
  for (const l of LINHAS) {
    if (l.ufs !== TODAS && !l.ufs.includes(uf)) continue;
    if (l.objetivos && !l.objetivos.includes(r.objetivo)) continue;
    const motivo = l.anos && faixa() !== "ate_10k" && (anos == null || anos < l.anos) ? `exige ${l.anos === 1 ? "1 ano" : l.anos + " anos"}+ de CNPJ` : l.imovel && !r.garantias?.includes(IMOVEL) ? "exige imóvel em garantia" : "";
    motivo ? travadas.push({ ...l, motivo }) : ok.push(l);
  }
  return { ok, travadas };
}
function nivel() {
  if (pf()) {
    const pts = avaliarPF(), ruim = pts.filter(p => p.s === "resolver").length, atencao = pts.filter(p => p.s === "atencao").length;
    return ruim >= 2 ? "inicial" : ruim || atencao >= 2 ? "em construção" : "estruturado";
  }
  const r = estado.r;
  const naoSabe = [r.scr === "Não sei o que é SCR", /^Não sei/.test(r.ecf), r.documentos === "Tenho contador, mas não sei se está tudo em dia", r.rating === "Não sei / nunca consultei", r.protestos === "Não sei / nunca consultei"].filter(Boolean).length;
  if (naoSabe >= 2) return "inicial";
  return r.scr === "Sim, conheço meu SCR e está limpo" && r.ecf === "Sim, entregamos em dia" && r.documentos === "Balanço, DRE e certidões em dia" && r.rating === "Sim, é A ou B (excelente)" ? "estruturado" : "em construção";
}

/* ---------- Resultado ---------- */
const CARTAO = "rounded-xl border border-hairline bg-card p-5";
const titulo = (ic, t, margem = "mb-2") => `<div class="flex items-center gap-2 ${margem}">${icone(ic, 16, "color:var(--navy)")}<h2 class="text-[15px] font-semibold text-foreground">${t}</h2></div>`;
const hoje = () => new Date().toLocaleDateString("pt-BR");

function cabecalho(nome, detalhe) {
  return `<div class="rounded-xl overflow-hidden text-primary-foreground" style="background:var(--navy-deep)"><div class="px-5 pt-5 pb-4"><div class="label-caps opacity-80" style="color:var(--navy-ink)">Pré-Análise de Aprovação</div><h1 class="mt-1 text-xl font-semibold leading-tight">${esc(nome)}</h1>${detalhe ? `<div class="text-[13px] opacity-90 mt-0.5">${detalhe}</div>` : ""}<div class="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[12px]"><span class="opacity-80">Emitido em ${hoje()}</span>${id ? `<span class="tabular-nums opacity-90">Protocolo ${protocolo()}</span>` : ""}</div></div></div>`;
}
const faixaAviso = t => `<div class="rounded-lg border border-hairline p-3 text-[12px] flex items-start gap-2" style="background:var(--muted)">${icone("info", 14, "color:var(--sem-yellow)", "mt-0.5")}<span class="text-muted-foreground">${t}</span></div>`;

function blocoLeitura({ ok, travadas }) {
  const n = ok.length, um = n === 1;
  const selo = (ic, cor, q, t) => `<span class="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-hairline bg-card">${icone(ic, 12, `color:var(${cor})`)}<span class="tabular-nums">${q}</span> ${t}</span>`;
  return `<section class="rounded-xl border p-5" style="border-color:var(--navy-soft);background:var(--navy-soft)"><div class="flex items-center gap-2 mb-2">${icone("escudo", 16, "color:var(--navy)")}<h2 class="label-caps" style="color:var(--navy-ink)">Leitura preliminar da sua rota</h2></div><h3 class="text-[17px] md:text-[18px] font-semibold leading-snug" style="color:var(--navy-ink)"><span style="color:var(--sem-green)">✔</span> Identificamos <span class="tabular-nums">${n}</span> ${um ? "linha" : "linhas"} de crédito ${um ? "compatível" : "compatíveis"} com o seu perfil declarado</h3><p class="mt-2 text-[13px] text-foreground/80">Os pontos marcados abaixo precisam ser confirmados na leitura completa antes de qualquer pedido.</p>${n || travadas.length ? `<div class="mt-3 flex flex-wrap gap-2 text-[12px]">${n ? selo("info", "--sem-yellow", n, "a confirmar em birô") : ""}${travadas.length ? selo("alerta", "--navy", travadas.length, "destravável(is) no seu perfil") : ""}</div>` : ""}</section>`;
}

function blocoNivel() {
  const n = nivel(), [cor, q] = { estruturado: ["var(--sem-green)", .9], "em construção": ["var(--sem-yellow)", .6], inicial: ["var(--navy)", .3] }[n];
  const volta = Math.PI * 70, ang = -Math.PI + q * Math.PI, letra = "font-size:9px;letter-spacing:1px;fill:var(--muted-foreground)";
  return `<section class="${CARTAO}">${titulo("medidor", pf() ? "Prontidão do CPF" : "Prontidão do CNPJ")}<div class="fx-nivel flex items-center gap-5"><svg viewBox="0 0 180 110" width="160" height="100" aria-hidden="true"><path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="var(--hairline)" stroke-width="14" stroke-linecap="round"/><path d="M 20 90 A 70 70 0 0 1 160 90" fill="none" stroke="${cor}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${q * volta} ${volta}"/><line x1="90" y1="90" x2="${90 + Math.cos(ang) * 66}" y2="${90 + Math.sin(ang) * 66}" stroke="var(--foreground)" stroke-width="2.5" stroke-linecap="round"/><circle cx="90" cy="90" r="4" fill="var(--foreground)"/><text x="24" y="112" text-anchor="start" style="${letra}">INICIAL</text><text x="90" y="112" text-anchor="middle" style="${letra}">EM CONSTRUÇÃO</text><text x="156" y="112" text-anchor="end" style="${letra}">ESTRUTURADO</text></svg><div class="flex-1 min-w-0"><div class="label-caps">Nível</div><div class="text-[15px] font-semibold capitalize" style="color:${cor}">${n}</div><p class="mt-2 text-[12px] text-muted-foreground">${pf() ? "Nível derivado das suas respostas (nome, score, SCR, renda, acordos e parcelas). Não é o seu score e não substitui a consulta oficial." : "Nível derivado das suas respostas técnicas (SCR, ECF, contabilidade, rating, protestos). Não é score de crédito e não substitui a leitura oficial de birô."}</p></div></div></section>`;
}

function blocoPorte() {
  const n = FATURAMENTOS.indexOf(estado.r.faturamento), v = estado.r.valor_buscado;
  const curto = f => f.replace("R$ ", "").replace("/mês", "").replace("Acima de ", "> ").replace("Até ", "≤ ");
  return `<section class="${CARTAO}">${titulo("regua", "Régua de porte", "mb-3")}<div class="relative h-3 rounded-full overflow-hidden" style="background:linear-gradient(90deg, var(--sem-red), var(--sem-yellow) 50%, var(--sem-green))"></div><div class="relative h-6"><div class="absolute -top-1 -translate-x-1/2 flex flex-col items-center" style="left:${(n + .5) / 6 * 100}%"><div class="w-0.5 h-3" style="background:var(--navy-deep)"></div><div class="mt-0.5 label-caps tabular-nums" style="color:var(--navy-ink)">você</div></div></div><div class="grid grid-cols-6 gap-1 text-[10px] text-muted-foreground">${FATURAMENTOS.map((f, i) => `<div class="text-center leading-tight tabular-nums" style="font-weight:${i === n ? "600;color:var(--navy-ink)" : "400"}">${curto(f)}</div>`).join("")}</div>${v && v !== "Ainda não sei" ? `<div class="mt-4 rounded-md border border-hairline p-3 flex items-start gap-2" style="background:var(--navy-soft)">${icone("info", 14, "color:var(--navy)", "mt-0.5")}<div class="text-[12px] text-foreground">Valor buscado: <span class="font-semibold tabular-nums">${v}</span>. A leitura completa confirma se a faixa buscada é compatível com o porte lido do CNPJ.</div></div>` : ""}</section>`;
}

/* Pontos que podem travar a aprovação, tirados das respostas. */
function travas() {
  const r = estado.r, t = [];
  if (r.tempo_cnpj === "Menos de 1 ano") t.push("CNPJ com menos de 12 meses: fica fora do Pronampe e da maior parte das linhas incentivadas.");
  if (r.historico_credito === "Já pedi e foi negado") t.push("Pedido negado antes: sem saber o motivo, o próximo pedido tende a parar no mesmo ponto.");
  if (r.banco && r.banco !== PERGUNTAS.banco.opcoes[0] && r.banco !== PERGUNTAS.banco.opcoes[1]) t.push("Faturamento fora da conta PJ: o banco não considera o que entra na sua conta pessoal.");
  if (r.scr === "Sim, conheço e tenho algumas restrições") t.push("SCR com restrições: precisam ser lidas antes de qualquer pedido.");
  else if (r.scr && r.scr !== "Sim, conheço meu SCR e está limpo") t.push("SCR nunca consultado: é o primeiro dado que o banco vê, e você ainda não sabe o que está lá.");
  if (r.ecf === "Sim, mas com atrasos") t.push("ECF com atraso: trava a análise na maioria das linhas governamentais.");
  else if (/^Não sei/.test(r.ecf || "")) t.push("ECF não confirmada: precisa ser conferida com o contador.");
  if (r.documentos === "Balanço atrasado ou certidão vencida") t.push("Balanço atrasado ou certidão vencida: o pedido para na fase de documentos.");
  else if (r.documentos === "Não tenho contador") t.push("Sem contador: o banco pede faturamento e balanço assinados por contador.");
  else if (r.documentos === "Tenho contador, mas não sei se está tudo em dia") t.push("Documentos não conferidos: balanço, DRE e certidões precisam estar em dia antes do pedido.");
  if (r.rating === "Não sei / nunca consultei") t.push("Rating bancário desconhecido: cada pedido negado piora a nota seguinte.");
  else if (r.rating === "Sim, é D, E ou F (ruim)") t.push("Rating D, E ou F: precisa subir antes do pedido.");
  if (r.protestos === "Sim, tenho protestos/dívidas") t.push("Protestos ou dívidas ativas: barram a aprovação até serem negociados.");
  else if (r.protestos === "Não sei / nunca consultei") t.push("Protestos não consultados: precisam ser verificados no cartório e nos birôs.");
  return t;
}
function blocoTravas() {
  const t = travas();
  return `<section class="${CARTAO}">${titulo("alerta", t.length ? `${t.length} ${t.length === 1 ? "ponto pode" : "pontos podem"} travar sua aprovação hoje` : "Nenhum ponto de trava nas suas respostas")}${t.length ? `<ul class="mt-1 space-y-2 text-[15px] text-foreground">${t.map(x => `<li class="flex items-start gap-2">${icone("triangulo", 14, "color:var(--sem-yellow)", "mt-0.5 flex-none")}<span>${x}</span></li>`).join("")}</ul><p class="mt-3 text-[12px] text-muted-foreground">Baseado no que você declarou. A leitura completa confirma cada ponto antes do pedido.</p>` : `<p class="text-[13px] text-muted-foreground">A leitura completa confirma SCR, rating e protestos antes do pedido.</p>`}</section>`;
}
const blocoProximo = () => `<section class="${CARTAO}">${titulo("seta", "Próximo passo: a leitura completa com o Felipe")}<ol class="fx-lista-num mt-1 space-y-1.5 text-[15px] text-foreground"><li>Consulta do SCR, do rating e dos protestos da empresa.</li><li>As linhas bloqueadas do mapa, com valor e condição de cada uma.</li><li>O que resolver antes do pedido e em que banco pedir.</li></ol><p class="mt-3 text-[12px] text-muted-foreground">A pré-análise é informativa e não garante aprovação de crédito. Sem vínculo com Banco Central, SPC ou Serasa.</p></section>`;

const blocoParcial = () => `<section class="${CARTAO}">${titulo("subida", "Sua Rota de Crédito (parcial)", "mb-1")}<p class="text-[13px] text-muted-foreground">Uma linha compatível foi liberada abaixo, no Mapa. As demais camadas ficam bloqueadas até a leitura completa do CNPJ com birô oficial.</p></section>`;

function blocoMapa({ ok, travadas }) {
  const camada = (cor, t, n) => `<div class="flex items-center gap-2 mb-2"><span class="w-2 h-2 rounded-full" style="background:var(${cor})"></span><div class="label-caps">${t} <span class="tabular-nums">(${n})</span></div></div>`;
  const cifrada = `<div class="relative rounded-lg border border-hairline p-4 overflow-hidden bg-card"><div class="pointer-events-none blur-[6px] select-none" aria-hidden="true"><div class="text-[15px] font-semibold text-foreground">██████████ ██████████</div><div class="text-[13px] text-muted-foreground mt-1 tabular-nums">R$ ███.███ – R$ █.███.███ · ██,██% a.a. · ██ meses</div></div><div class="absolute inset-0 flex items-center justify-end pr-4">${icone("cadeado", 14, "color:var(--navy)")}</div></div>`;
  const revelada = l => `<article class="rounded-lg border p-4" style="background:var(--navy-soft);border-color:var(--navy-soft)"><div class="flex items-start justify-between gap-3"><div><div class="text-[15px] font-semibold text-foreground">${l.nome}</div><div class="mt-1"><span class="inline-flex items-center gap-1 label-caps" style="color:var(--sem-green)">${icone("certo", 12)} compatível (declarado)</span></div></div>${icone("escudo", 18, "color:var(--navy)")}</div><dl class="mt-3 grid grid-cols-2 gap-y-1.5 gap-x-4 text-[13px]"></dl><p class="mt-3 text-[12px] text-muted-foreground">Ressalva: valores de referência sujeitos à confirmação na leitura completa do birô.</p></article>`;
  return `<section class="${CARTAO}">${titulo("mapa", "Mapa de linhas em camadas", "mb-1")}<p class="text-[12px] text-muted-foreground mb-4">Uma linha revelada. As demais ficam bloqueadas até a leitura oficial.</p>
    <div class="mb-4">${camada("--sem-green", "Camada 1 · Compatíveis", ok.length)}${ok.length ? revelada(ok[0]) : `<div class="text-[13px] text-muted-foreground rounded-lg border border-hairline p-3 bg-card">Nenhuma linha classificada como compatível pelas suas declarações. A leitura oficial pode reclassificar as condicionais.</div>`}${ok.length > 1 ? `<div class="mt-2 space-y-2">${cifrada.repeat(ok.length - 1)}</div>` : ""}</div>
    <div class="mb-4">${camada("--sem-yellow", "Camada 2 · A confirmar em birô", ok.length)}${ok.length ? `<p class="text-[12px] text-muted-foreground mb-2">As linhas acima passam por checagem oficial de SCR, protestos e pendências antes do pedido. Muitos empresários acham que têm restrição quando não têm, ou o contrário.</p><div class="space-y-2">${cifrada.repeat(ok.length)}</div>` : `<div class="text-[13px] text-muted-foreground">Nenhuma linha aguardando confirmação de birô.</div>`}</div>
    <div>${camada("--navy", "Camada 3 · Destraváveis no seu perfil", travadas.length)}${travadas.length ? `<ul class="text-[13px] text-foreground space-y-1.5">${travadas.map(l => `<li><button type="button" class="w-full text-left flex flex-col items-start gap-1 rounded-md px-2 py-2 border border-hairline bg-card hover:bg-muted/40 focus:outline-none focus:ring-2" style="--tw-ring-color:var(--navy-ink)"><span class="flex items-start gap-2 min-w-0">${icone("cadeado", 14, "color:var(--navy)", "mt-0.5 flex-none")}<span class="text-foreground">${l.nome}</span></span><span class="label-caps text-muted-foreground flex-none">requisito: ${l.motivo}</span></button></li>`).join("")}</ul>` : `<div class="text-[13px] text-muted-foreground">Nenhum ponto a destravar no seu perfil declarado.</div>`}</div></section>`;
}

const ESTADOS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const blocoEstado = () => `<section class="${CARTAO}">${titulo("mapa", "Em qual estado fica sua empresa?")}<p class="text-[13px] text-muted-foreground mb-3">O registro público não trouxe a UF do seu CNPJ. Informe abaixo para o mapa considerar linhas regionais quando fizerem sentido.</p><select data-uf aria-label="Estado da empresa" class="w-full text-[15px] px-4 py-3 rounded-lg border border-input bg-card focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value="" disabled selected>Selecione o estado</option>${ESTADOS.map(u => `<option>${u}</option>`).join("")}</select></section>`;

function linkWhats() {
  const e = estado.empresa;
  const linhas = [`Olá, Felipe. Fiz a Pré-Análise e quero liberar a leitura completa da minha Rota.`, `Nome: ${estado.nome}`, e?.razao && `Empresa: ${e.razao}`, estado.cnpj && `CNPJ: ${mascaraCnpj(estado.cnpj)}`, `Objetivo: ${estado.r.objetivo}`, `Valor: ${estado.r.valor_buscado}`, travas().length ? `Pontos de trava: ${travas().length}` : "", `Protocolo: ${protocolo()}`];
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(linhas.filter(Boolean).join("\n"))}`;
}

/* Pontos do CPF tirados das respostas. s: resolver, atencao ou ok. */
function avaliarPF() {
  const r = estado.r, pts = [], add = (s, txt) => pts.push({ s, txt });
  ({ "Sim, tenho dívida em atraso": () => add("resolver", "Nome negativado: a maioria dos bancos recusa o pedido até a dívida ser negociada."),
     "Não sei": () => add("atencao", "Situação do nome não confirmada: consulte no Serasa e no SPC antes de pedir."),
     "Já esteve, mas regularizei": () => add("atencao", "Nome regularizado: confira se a baixa já aparece no Serasa, no SPC e no SCR."),
     "Não, meu nome está limpo": () => add("ok", "Nome limpo, pelo que você declarou.") })[r.restricao_pf]?.();
  ({ "Não sei / nunca consultei": () => add("atencao", "Score nunca consultado: é a primeira nota que o banco vê no seu CPF."),
     "Abaixo de 400": () => add("resolver", "Score abaixo de 400: nessa faixa o pedido costuma ser negado na análise automática."),
     "Entre 400 e 700": () => add("atencao", "Score entre 400 e 700: taxa e limite variam muito de banco para banco. A análise completa mostra o que está baixando a nota."),
     "Acima de 700": () => add("ok", "Score acima de 700, pelo que você declarou.") })[r.score]?.();
  ({ "Consultei e aparece atraso ou prejuízo": () => add("resolver", "SCR com atraso ou prejuízo: aparece para qualquer banco que consultar e precisa ser resolvido antes do pedido."),
     "Consultei e está tudo em dia": () => add("ok", "SCR em dia, pelo que você declarou.") })[r.scr_pf]?.() ?? (r.scr_pf && add("atencao", "SCR nunca consultado: o banco vê o seu histórico no Banco Central e você ainda não sabe o que está lá. A consulta é grátis no Registrato."));
  ({ "Mais de 50% da renda": () => add("resolver", "Mais de 50% da renda em parcelas: a maioria dos bancos limita as parcelas a cerca de 30% da renda."),
     "De 30% a 50% da renda": () => add("atencao", "Entre 30% e 50% da renda em parcelas: acima do limite de cerca de 30% que a maioria dos bancos usa."),
     "Não sei": () => add("atencao", "Parcelas não somadas: antes de aprovar, o banco calcula quanto da sua renda já está comprometida.") })[r.parcelas]?.() ?? (r.parcelas && add("ok", "Parcelas dentro de 30% da renda."));
  ({ "Hoje não consigo comprovar": () => add("resolver", "Renda sem comprovação: o banco só considera a renda que consegue ler em documento."),
     "Extrato bancário ou Imposto de Renda": () => add("atencao", "Renda por extrato ou Imposto de Renda: separe os últimos extratos e a declaração antes do pedido.") })[r.comprovacao]?.() ?? (r.comprovacao && add("ok", `Renda comprovada por ${r.comprovacao.toLowerCase()}.`));
  ({ "Negou, há menos de 6 meses": () => add("resolver", "Pedido negado há menos de 6 meses: um pedido novo agora tende a parar no mesmo ponto. Descubra o motivo antes."),
     "Negou, há mais de 6 meses": () => add("atencao", "Pedido negado antes: sem saber o motivo, o próximo pedido tende a parar no mesmo ponto.") })[r.historico_pf]?.();
  ({ "Não, está menor do que ganho hoje": () => add("atencao", "Renda desatualizada no cadastro do banco: o limite é calculado com a renda antiga. Atualizar o cadastro com comprovante é o primeiro ajuste."),
     "Não sei o que está no cadastro": () => add("atencao", "Renda do cadastro não conferida: veja no app do banco ou na agência qual renda está registrada. O limite é calculado com ela."),
     "Sim, atualizei este ano": () => add("ok", "Renda atualizada no cadastro do banco.") })[r.renda_banco]?.();
  ({ "3 ou mais vezes": () => add("atencao", "3 ou mais pedidos em 6 meses: cada pedido fica registrado no CPF, e muitos pedidos em pouco tempo pesam contra a aprovação.") })[r.consultas]?.();
  ({ "Sim, quitei com desconto": () => add("atencao", "Acordo com desconto: o banco que deu o desconto registrou prejuízo e pode recusar crédito novo, mesmo com o seu nome limpo."),
     "Sim, ainda estou pagando o acordo": () => add("atencao", "Acordo em andamento: aparece no seu histórico até a quitação, e as parcelas entram na conta da renda comprometida.") })[r.acordo]?.();
  const ordem = { resolver: 0, atencao: 1, ok: 2 };
  return pts.sort((a, b) => ordem[a.s] - ordem[b.s]);
}
function linkWhatsPF() {
  const r = estado.r, n = avaliarPF().filter(p => p.s !== "ok").length;
  const linhas = ["Olá, Felipe. Fiz a Pré-Análise do meu CPF e quero a análise completa.", `Nome: ${estado.nome}`, `Objetivo: ${r.objetivo_pf}`, `Valor: ${r.valor_pf}`, n ? `Pontos de trava: ${n}` : "", `Protocolo: ${protocolo()}`];
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(linhas.filter(Boolean).join("\n"))}`;
}
function resultadoPF(main) {
  const pts = avaliarPF(), trava = pts.filter(p => p.s !== "ok"), ok = pts.filter(p => p.s === "ok");
  const item = p => `<li class="flex items-start gap-2">${p.s === "ok" ? icone("certo", 14, "color:var(--sem-green)", "mt-0.5 flex-none") : icone("triangulo", 14, p.s === "resolver" ? "color:var(--sem-red)" : "color:var(--sem-yellow)", "mt-0.5 flex-none")}<span>${p.txt}</span></li>`;
  const blocoTrava = `<section class="${CARTAO}">${titulo("alerta", trava.length ? `${trava.length} ${trava.length === 1 ? "ponto pode" : "pontos podem"} travar o seu crédito hoje` : "Nenhum ponto de trava nas suas respostas")}${trava.length ? `<ul class="mt-1 space-y-2 text-[15px] text-foreground">${trava.map(item).join("")}</ul><p class="mt-3 text-[12px] text-muted-foreground">Baseado no que você declarou. A análise completa confirma cada ponto antes do pedido.</p>` : `<p class="text-[13px] text-muted-foreground">A análise completa confirma score, SCR e restrições antes do pedido.</p>`}</section>`;
  const blocoOk = ok.length ? `<section class="${CARTAO}">${titulo("certo", "O que está a seu favor")}<ul class="mt-1 space-y-2 text-[15px] text-foreground">${ok.map(item).join("")}</ul></section>` : "";
  const proximo = `<section class="${CARTAO}">${titulo("seta", "Próximo passo: a análise completa do seu CPF com o Felipe")}<ol class="fx-lista-num mt-1 space-y-1.5 text-[15px] text-foreground"><li>Consulta do SCR, do score e das restrições do seu CPF.</li><li>Quais créditos fazem sentido para a sua renda e qual parcela cabe no mês.</li><li>O que resolver antes do pedido e em que banco pedir.</li></ol><p class="mt-3 text-[12px] text-muted-foreground">A pré-análise é informativa e não garante aprovação de crédito. Sem vínculo com Banco Central, SPC ou Serasa.</p></section>`;
  main.innerHTML = `<div class="max-w-2xl mx-auto pb-32 space-y-4">
    ${cabecalho(estado.nome ? `CPF de ${estado.nome.split(" ")[0]}` : "Seu CPF", "Pessoa física · baseado nas suas respostas")}
    <template data-blocos></template>
    <div class="fixed bottom-0 left-0 right-0 z-40 border-t border-hairline bg-card/95 backdrop-blur"><div class="max-w-2xl mx-auto p-3"><a data-whats href="${linkWhatsPF()}" target="_blank" rel="noopener" class="flex items-center justify-center gap-2 w-full py-3.5 rounded-lg font-semibold text-primary-foreground" style="background:var(--gold)">Quero a análise completa do meu CPF${icone("seta", 16)}</a></div></div></div>`;
  main.querySelector("[data-whats]").onclick = () => { estado.tocou = true; enviarContato(); };
  revelar(main.querySelector("[data-blocos]"), [blocoTrava, blocoNivel(), blocoOk, proximo].filter(Boolean));
}

function resultado(main) {
  if (pf()) return resultadoPF(main);
  if (faixa() === "ate_10k" || mei() && !estado.desenquadrou) return alternativa(main);
  const e = estado.empresa, pede = e && !e.uf && !estado.uf, conta = calcular();
  main.innerHTML = `<div class="max-w-2xl mx-auto pb-32 space-y-4">
    ${cabecalho(e?.razao || (estado.cnpj ? `CNPJ ${mascaraCnpj(estado.cnpj)}` : "Sua empresa"), e?.municipio && e?.uf ? `${esc(e.municipio)}/${esc(e.uf)} · situação ${esc(e.situacao || "—")}` : "")}
    ${e ? "" : faixaAviso("A leitura oficial ainda está em processamento. Os blocos abaixo já refletem o cálculo com base nas suas respostas.")}
    ${pede ? blocoEstado() : `<template data-blocos></template>`}
    <div class="fixed bottom-0 left-0 right-0 z-40 border-t border-hairline bg-card/95 backdrop-blur"><div class="max-w-2xl mx-auto p-3"><a data-whats href="${linkWhats()}" target="_blank" rel="noopener" class="flex items-center justify-center gap-2 w-full py-3.5 rounded-lg font-semibold text-primary-foreground" style="background:var(--gold)">Liberar leitura completa da minha Rota${icone("seta", 16)}</a>${e ? `<div class="text-center label-caps mt-2 text-muted-foreground">Dados públicos do CNPJ · atualização mensal</div>` : ""}</div></div>
    ${estado.semCnpj ? `<p class="text-[12px] text-muted-foreground">A leitura oficial do seu CNPJ será enviada no seu WhatsApp.</p>` : ""}</div>`;
  main.querySelector("[data-whats]").onclick = () => { estado.tocou = true; enviarContato(); };
  const uf = main.querySelector("[data-uf]");
  if (uf) uf.onchange = () => { estado.uf = uf.value; resultado(main); };
  else revelar(main.querySelector("[data-blocos]"), [blocoLeitura(conta), blocoTravas(), blocoNivel(), blocoPorte(), blocoParcial(), blocoMapa(conta), blocoProximo()]);
}

/* Mostra um bloco a cada 0,6 s. Se a pessoa rolar ou tocar, mostra tudo de uma vez. */
function revelar(marca, blocos) {
  const chave = "revelacao:" + id, tudo = guarda(chave) === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, relogio;
  const poe = anima => { marca.insertAdjacentHTML("beforebegin", `<div class="${anima ? "entra-baixo" : ""}">${blocos[i++]}</div>`); if (i >= blocos.length) fim(); };
  const resto = () => { while (i < blocos.length) poe(true); };
  const eventos = ["touchstart", "wheel", "keydown"];
  const fim = () => { clearInterval(relogio); eventos.forEach(ev => removeEventListener(ev, resto)); guarda(chave, "1"); marca.remove(); };
  if (tudo) { while (i < blocos.length) poe(false); return; }
  relogio = setInterval(() => marca.isConnected ? poe(true) : clearInterval(relogio), 600);
  eventos.forEach(ev => addEventListener(ev, resto, { passive: true }));
  poe(true);
}

const DICAS = ["Mantenha o CNPJ ativo e as declarações em dia. As linhas incentivadas pedem tempo mínimo de CNPJ ativo, como os 12 meses do Pronampe.", "Formalize seu faturamento: receita que não passa pela empresa não conta para o banco.", "Não peça crédito antes de saber o que trava. Cada pedido negado fica registrado no CNPJ."];
function alternativa(main) {
  const e = estado.empresa, r = estado.r, soMei = mei() && faixa() !== "ate_10k", a = idade(e?.abertura);
  const tempo = a == null ? "" : a < 1 ? `${Math.max(1, Math.round(a * 12))} meses` : Math.floor(a) === 1 ? "1 ano" : `${Math.floor(a)} anos`;
  const contorno = "border-color:var(--navy);color:var(--navy);background:transparent";
  main.innerHTML = `<div class="max-w-2xl mx-auto pb-16 space-y-4">
    ${e?.razao ? cabecalho(e.razao, `${e.municipio && e.uf ? `${esc(e.municipio)}/${esc(e.uf)}` : esc(e.uf || "—")} · situação ${esc(e.situacao || "—")}${tempo ? ` · CNPJ ativo há ${tempo}` : ""}${e.mei ? " · MEI" : ""}`) : ""}
    ${e ? "" : faixaAviso("A leitura oficial ainda está em processamento.")}
    ${soMei ? `<section class="${CARTAO}"><h2 class="text-lg font-semibold text-foreground leading-snug">Nossa consultoria não atende empresas enquadradas como MEI.</h2><p class="mt-2 text-[14px] text-foreground leading-relaxed">Na leitura oficial do registro público, seu CNPJ consta como optante pelo MEI. As linhas que acompanhamos hoje não atendem esse enquadramento.</p><p class="mt-3 text-[14px] text-foreground leading-relaxed">Se você já se desenquadrou do MEI, a base pública pode estar desatualizada. Confirme abaixo para seguir com a Pré-Análise.</p><button type="button" data-desenquadrei class="mt-4 w-full py-3.5 rounded-lg font-semibold border-2 transition-colors" style="${contorno}">NÃO SOU MAIS MEI, JÁ ME DESENQUADREI</button></section>`
    : `<section class="${CARTAO}"><h2 class="text-lg font-semibold text-foreground leading-snug">Sua empresa ainda não está no perfil das linhas que trabalhamos.</h2><p class="mt-2 text-[14px] text-foreground leading-relaxed">Você indicou faturamento de ${r.faturamento} e CNPJ com ${r.tempo_cnpj}. Esse perfil ainda não atende as linhas que acompanhamos hoje. Estes ajustes já ajudam no próximo pedido:</p></section>`}
    <section class="${CARTAO}"><div class="label-caps mb-3">O que fazer agora</div><ul class="space-y-3">${DICAS.map((d, i) => `<li class="flex items-start gap-3 text-[14px] text-foreground"><span class="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-full text-primary-foreground tabular-nums text-[12px] font-semibold shrink-0" style="background:var(--navy)">${i + 1}</span><span class="leading-relaxed">${d}</span></li>`).join("")}</ul></section>
    <section class="${CARTAO}">${estado.avisar ? `<div class="flex items-start gap-3 rounded-lg p-3" style="background:var(--navy-soft)"><div class="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0" style="background:var(--sem-green)">${icone("visto", 14, "", "text-primary-foreground")}</div><p class="text-[14px] text-foreground leading-relaxed">Combinado. Quando sua empresa atingir o perfil, é só refazer a Pré-Análise. Guardamos seu contato.</p></div>` : `<button type="button" data-avisar class="w-full py-3.5 rounded-lg font-semibold border-2 flex items-center justify-center gap-2 transition-colors disabled:opacity-60" style="${contorno}">${icone("sino", 16)}QUERO SER AVISADO QUANDO MINHA EMPRESA ESTIVER PRONTA</button>`}</section>
    <p class="text-[12px] text-muted-foreground text-center px-2">Sua Pré-Análise fica salva. Refaça quando seu faturamento ou tempo de CNPJ mudar.</p></div>`;
  const b = main.querySelector("[data-desenquadrei]"), av = main.querySelector("[data-avisar]");
  if (b) b.onclick = () => { estado.desenquadrou = true; resultado(main); window.scrollTo({ top: 0, behavior: "smooth" }); };
  if (av) av.onclick = () => { estado.avisar = true; enviarContato(); alternativa(main); };
}

/* ---------- Endereços ---------- */
function navegar(caminho, troca = false) {
  history[troca ? "replaceState" : "pushState"]({}, "", BASE + caminho + location.search);
  rotear();
}
function rotear() {
  const caminho = location.pathname.slice(BASE.length).replace(/\/$/, "");
  window.scrollTo(0, 0);
  if (caminho === "/pre-analise") {
    if (guarda("pa_iniciada") !== "1") return navegar("/", true);
    estado = novoEstado(); ROTA = ROTA_PJ; passo = 0; verificacoes = []; vistos = new Set(); ocupado = false;
    document.title = "Pré-Análise · Felipe Farias";
    app.innerHTML = ""; desenhar();
  } else if (caminho === "/privacidade") { document.title = "Política de Privacidade · Felipe Farias"; privacidade(); }
  else { document.title = "Pré-Análise de Crédito CPF e CNPJ · Felipe Farias"; abertura(); }
}
addEventListener("popstate", rotear);
rotear();

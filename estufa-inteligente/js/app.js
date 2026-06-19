const elHud = document.getElementById("hud");
const elModos = document.getElementById("seletor-modos");
const elAbas = document.getElementById("abas-zonas");
const elGrade = document.getElementById("grade-dispositivos");
const elHistorico = document.getElementById("historico");
const elConsole = document.getElementById("console-log");
const elSelo = document.getElementById("selo-modo");
const elCortina = document.getElementById("cortina");
const btnSimular = document.getElementById("btn-simular");
const btnDesfazer = document.getElementById("btn-desfazer");
const btnRefazer = document.getElementById("btn-refazer");

const container = new ContainerDI();
container.registrar("logger", () => new Logger());
container.registrar("notificador", (c) => new Notificador(c.resolver("logger")));
container.registrar("repositorio", () => new RepositorioDispositivos());

const logger = container.resolver("logger");
const notificador = container.resolver("notificador");
const repositorio = container.resolver("repositorio");

const central = CentralEstufa.obterInstancia({ logger, repositorio, notificador });
const gerenciador = new GerenciadorComandos(logger);
const fachada = new EstufaFacade(central, gerenciador);

let simulando = true;

const METRICAS = [
  { chave: "temperatura", rotulo: "Temperatura", unidade: "°C", escala: 45 },
  { chave: "umidadeAr", rotulo: "Umidade do ar", unidade: "%", escala: 100 },
  { chave: "luminosidade", rotulo: "Luminosidade", unidade: "%", escala: 100 },
  { chave: "umidadeSolo", rotulo: "Umidade do solo", unidade: "%", escala: 100 }
];

const GLIFOS = {
  luz: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/></svg>',
  calor: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3c1.5 3 4 4.5 4 8a4 4 0 0 1-8 0c0-1.2.4-2 1-2.8C9.7 9.5 11 8 12 3z"/></svg>',
  neblina: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h10M6 8c0-2 1.8-3.4 4-3.4S14 6 14 8M4 12h16M6 16h12"/></svg>',
  gota: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z"/></svg>',
  vento: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 9h10a2.5 2.5 0 1 0-2.5-2.5M3 14h13a3 3 0 1 1-3 3"/></svg>'
};

function rotuloTipo(tipo) {
  const modelo = FabricaDispositivos.modelos().find((m) => m.tipo === tipo);
  return modelo ? modelo.rotulo : tipo;
}

function rotuloRecurso(chave) {
  const recurso = RECURSOS_DISPONIVEIS.find((r) => r.chave === chave);
  return recurso ? recurso.rotulo : chave;
}

function statusMetrica(valor, faixa) {
  const minimo = faixa[0];
  const maximo = faixa[1];
  if (valor >= minimo && valor <= maximo) return "ideal";
  const margem = (maximo - minimo) * 0.3 + 1.5;
  if (valor >= minimo - margem && valor <= maximo + margem) return "atencao";
  return "critico";
}

function acharDispositivo(id) {
  return central.zonaAtiva().dispositivos.find((d) => d.idRaiz() === id);
}

function montarAmbiente() {
  const zonaA = new Zona("Zona A · Folhagens");
  const iluminacao = new MonitorEnergia(FabricaDispositivos.criar("iluminacao"));
  const aquecedor = FabricaDispositivos.criar("aquecimento");
  const umidificador = FabricaDispositivos.criar("umidificacao");
  const irrigador = new RegistroAtividade(FabricaDispositivos.criar("irrigacao"), logger);
  const exaustor = FabricaDispositivos.criar("ventilacao");
  [iluminacao, aquecedor, umidificador, irrigador, exaustor].forEach((d) => zonaA.adicionar(d));

  const zonaB = new Zona("Zona B · Mudas");
  zonaB.ambiente = { temperatura: 19, umidadeAr: 48, luminosidade: 22, umidadeSolo: 52 };
  zonaB.externo = { temperatura: 14, umidadeAr: 38, luminosidade: 8, umidadeSolo: 0 };
  const iluminacaoB = FabricaDispositivos.criar("iluminacao");
  const umidificadorB = new MonitorEnergia(FabricaDispositivos.criar("umidificacao"));
  const irrigadorB = FabricaDispositivos.criar("irrigacao");
  [iluminacaoB, umidificadorB, irrigadorB].forEach((d) => zonaB.adicionar(d));

  central.adicionarZona(zonaA);
  central.adicionarZona(zonaB);
  logger.info("Central da estufa on-line · 2 zonas conectadas");

  const inicial = new ModoCrescimento();
  central.definirEstrategia(inicial);
  inicial.configurarDispositivos(central.todosDispositivos());
}

function renderHud() {
  const zona = central.zonaAtiva();
  const estrategia = central.obterEstrategia();
  const alvos = estrategia ? estrategia.alvos() : null;
  const circ = 2 * Math.PI * 30;
  elHud.innerHTML = METRICAS.map((m) => {
    const valor = zona.ambiente[m.chave];
    const faixa = alvos ? alvos[m.chave] : null;
    const status = faixa ? statusMetrica(valor, faixa) : "ideal";
    const preenchido = limitar((valor / m.escala) * 100, 0, 100);
    const offset = circ * (1 - preenchido / 100);
    const mostrado = m.unidade === "°C" ? valor.toFixed(1) : Math.round(valor);
    const faixaTxt = faixa ? `alvo ${faixa[0]}–${faixa[1]}${m.unidade}` : "—";
    const statusTxt = status === "ideal" ? "No alvo" : status === "atencao" ? "Atenção" : "Crítico";
    return `<div class="tile status-${status}">
      <div class="tile-anel">
        <svg viewBox="0 0 72 72" width="72" height="72">
          <circle class="trilho" cx="36" cy="36" r="30" fill="none" stroke-width="6"></circle>
          <circle class="arco" cx="36" cy="36" r="30" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <span class="anel-valor">${mostrado}${m.unidade}</span>
      </div>
      <div class="tile-info">
        <span class="tile-rotulo">${m.rotulo}</span>
        <span class="tile-faixa">${faixaTxt}</span>
        <span class="tile-status">${statusTxt}</span>
      </div>
    </div>`;
  }).join("");
}

function renderModos() {
  const estrategia = central.obterEstrategia();
  const atual = estrategia ? estrategia.obterNome() : "";
  elModos.innerHTML = MODOS_DISPONIVEIS.map((m) => {
    const inst = m.criar();
    const ativo = inst.obterNome() === atual ? " ativo" : "";
    return `<button class="botao-modo${ativo}" data-modo="${m.chave}">
      <span class="modo-nome">${inst.obterNome()}</span>
      <span class="modo-desc">${inst.obterDescricao()}</span>
    </button>`;
  }).join("");
}

function renderAbas() {
  elAbas.innerHTML = central.zonas.map((z) => {
    const ativa = z.id === central.zonaAtivaId ? " ativa" : "";
    return `<button class="aba${ativa}" data-zona="${z.id}">${z.nome}</button>`;
  }).join("");
}

function cartaoDispositivo(d) {
  const ligado = d.estaLigado();
  const id = d.idRaiz();
  const intensidade = d.obterIntensidade();
  const recursos = d.obterRecursos();
  const etiquetas = recursos.map((r) => {
    if (r === "Energia") {
      const watts = ligado ? Math.round((POTENCIA_BASE[d.obterTipo()] || 100) * (intensidade / 100)) : 0;
      return `<span class="etiqueta energia">Energia · ${watts} W</span>`;
    }
    return `<span class="etiqueta">${r}</span>`;
  }).join("");
  const glifo = GLIFOS[d.icone] || GLIFOS.luz;
  return `<div class="card-disp${ligado ? " ligado" : ""}" data-id="${id}">
    <div class="card-cabecalho">
      <div class="card-icone">${glifo}</div>
      <div class="card-titulo">
        <h4>${d.obterNome()}</h4>
        <span>${rotuloTipo(d.obterTipo())}</span>
      </div>
      <button class="interruptor${ligado ? " on" : ""}" data-id="${id}" aria-label="Ligar ou desligar ${d.obterNome()}"></button>
    </div>
    <div class="card-intensidade">
      <div class="intensidade-rotulo"><span>Intensidade</span><b data-valor="${id}">${intensidade}%</b></div>
      <input type="range" min="0" max="100" value="${intensidade}" data-id="${id}" />
    </div>
    <div class="card-recursos">
      ${etiquetas || '<span class="etiqueta" style="opacity:.45">sem recursos</span>'}
      <select class="seletor-recurso" data-id="${id}">
        <option value="">+ recurso</option>
        ${RECURSOS_DISPONIVEIS.map((r) => `<option value="${r.chave}">${r.rotulo}</option>`).join("")}
      </select>
    </div>
  </div>`;
}

function renderCards() {
  const zona = central.zonaAtiva();
  elGrade.innerHTML = zona.dispositivos.map((d) => cartaoDispositivo(d)).join("");
}

function renderHistorico() {
  if (!gerenciador.historico.length) {
    elHistorico.innerHTML = '<li class="vazio">Nenhum comando ainda.</li>';
    return;
  }
  elHistorico.innerHTML = gerenciador.historico.map((h) =>
    `<li class="${h.tipo}"><span class="hora">${h.hora}</span><span>${h.texto}</span></li>`
  ).join("");
}

function linhaConsole(l) {
  const linha = document.createElement("div");
  linha.className = "linha";
  const nivel = l.nivel === "ALERTA" ? "nivel-alerta" : "nivel-info";
  linha.innerHTML = `<span class="marca-tempo">${l.hora}</span><span class="${nivel}">${l.nivel}</span><span class="msg">${l.mensagem}</span>`;
  return linha;
}

function renderConsoleInicial() {
  elConsole.innerHTML = "";
  logger.linhas.forEach((l) => elConsole.appendChild(linhaConsole(l)));
  elConsole.scrollTop = elConsole.scrollHeight;
}

function appendConsole(l) {
  elConsole.appendChild(linhaConsole(l));
  elConsole.scrollTop = elConsole.scrollHeight;
}

function renderSelo() {
  const estrategia = central.obterEstrategia();
  elSelo.textContent = estrategia ? estrategia.obterNome() : "—";
}

function renderBotoes() {
  btnDesfazer.disabled = !gerenciador.podeDesfazer();
  btnRefazer.disabled = !gerenciador.podeRefazer();
}

function renderTudo() {
  renderHud();
  renderModos();
  renderAbas();
  renderCards();
  renderHistorico();
  renderSelo();
  renderBotoes();
}

elGrade.addEventListener("click", (e) => {
  const botao = e.target.closest(".interruptor");
  if (!botao) return;
  const d = acharDispositivo(botao.dataset.id);
  if (!d) return;
  gerenciador.executar(d.estaLigado() ? new ComandoDesligar(d) : new ComandoLigar(d));
});

elGrade.addEventListener("input", (e) => {
  if (e.target.type !== "range") return;
  const rotulo = elGrade.querySelector(`b[data-valor="${e.target.dataset.id}"]`);
  if (rotulo) rotulo.textContent = `${e.target.value}%`;
});

elGrade.addEventListener("change", (e) => {
  if (e.target.matches('input[type="range"]')) {
    const d = acharDispositivo(e.target.dataset.id);
    if (!d) return;
    gerenciador.executar(new ComandoDefinirIntensidade(d, Number(e.target.value)));
    return;
  }
  if (e.target.matches(".seletor-recurso")) {
    const chave = e.target.value;
    if (!chave) return;
    const zona = central.zonaAtiva();
    const d = acharDispositivo(e.target.dataset.id);
    if (!d) return;
    const decorado = aplicarRecurso(d, chave, logger);
    zona.substituir(d.idRaiz(), decorado);
    repositorio.salvar(decorado);
    logger.info(`Recurso ${rotuloRecurso(chave)} aplicado em ${d.obterNome()}`);
    renderCards();
    renderHud();
  }
});

elModos.addEventListener("click", (e) => {
  const botao = e.target.closest(".botao-modo");
  if (!botao) return;
  const def = MODOS_DISPONIVEIS.find((m) => m.chave === botao.dataset.modo);
  if (!def) return;
  gerenciador.executar(new ComandoTrocarModo(central, def.criar()));
});

elAbas.addEventListener("click", (e) => {
  const botao = e.target.closest(".aba");
  if (!botao) return;
  central.definirZonaAtiva(botao.dataset.zona);
  renderAbas();
  renderCards();
  renderHud();
});

document.getElementById("btn-dia").addEventListener("click", () => fachada.cicloDia());
document.getElementById("btn-noite").addEventListener("click", () => fachada.cicloNoite());
document.getElementById("btn-emergencia").addEventListener("click", () => fachada.emergenciaCalor());

document.getElementById("btn-duplicar").addEventListener("click", () => {
  const copia = central.zonaAtiva().clonar();
  central.adicionarZona(copia);
  central.definirZonaAtiva(copia.id);
  logger.info(`Zona duplicada: ${copia.nome}`);
  renderAbas();
  renderCards();
  renderHud();
});

btnDesfazer.addEventListener("click", () => gerenciador.desfazer());
btnRefazer.addEventListener("click", () => gerenciador.refazer());

btnSimular.addEventListener("click", () => {
  simulando = !simulando;
  btnSimular.textContent = simulando ? "Pausar" : "Retomar";
});

const btnPadroes = document.getElementById("btn-padroes");
const btnFecharModal = document.getElementById("btn-fechar-modal");
btnPadroes.addEventListener("click", () => { elCortina.hidden = false; });
btnFecharModal.addEventListener("click", () => { elCortina.hidden = true; });
elCortina.addEventListener("click", (e) => { if (e.target === elCortina) elCortina.hidden = true; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") elCortina.hidden = true; });

function iniciar() {
  montarAmbiente();
  renderConsoleInicial();
  renderTudo();
  logger.aoRegistrar((l) => appendConsole(l));
  gerenciador.aoMudar(() => {
    renderCards();
    renderHistorico();
    renderHud();
    renderModos();
    renderSelo();
    renderBotoes();
  });
  setInterval(() => {
    if (!simulando) return;
    central.avancarSimulacao();
    renderHud();
  }, 1200);
}

iniciar();

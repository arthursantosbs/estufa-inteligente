class CentralEstufa {
  static instancia = null;

  static obterInstancia(dependencias) {
    if (!CentralEstufa.instancia) {
      CentralEstufa.instancia = new CentralEstufa(dependencias);
    }
    return CentralEstufa.instancia;
  }

  constructor({ logger, repositorio, notificador }) {
    if (CentralEstufa.instancia) {
      return CentralEstufa.instancia;
    }
    this.logger = logger;
    this.repositorio = repositorio;
    this.notificador = notificador;
    this.zonas = [];
    this.zonaAtivaId = null;
    this.estrategia = null;
    this.alertasAtivos = {};
  }

  adicionarZona(zona) {
    this.zonas.push(zona);
    zona.dispositivos.forEach((d) => this.repositorio.salvar(d));
    if (!this.zonaAtivaId) {
      this.zonaAtivaId = zona.id;
    }
    return zona;
  }

  definirZonaAtiva(id) {
    this.zonaAtivaId = id;
  }

  zonaAtiva() {
    return this.zonas.find((z) => z.id === this.zonaAtivaId) || this.zonas[0];
  }

  todosDispositivos() {
    return this.zonas.flatMap((z) => z.dispositivos);
  }

  definirEstrategia(estrategia) {
    this.estrategia = estrategia;
    this.logger.info(`Estratégia ativa: ${estrategia.obterNome()}`);
  }

  obterEstrategia() {
    return this.estrategia;
  }

  avancarSimulacao() {
    this.zonas.forEach((zona) => this._atualizarZona(zona));
    this._verificarAlertas();
  }

  _atualizarZona(zona) {
    const acumulado = { temperatura: 0, umidadeAr: 0, luminosidade: 0, umidadeSolo: 0 };
    zona.dispositivos.forEach((d) => {
      const efeito = d.efeitoAmbiental();
      acumulado.temperatura += efeito.temperatura;
      acumulado.umidadeAr += efeito.umidadeAr;
      acumulado.luminosidade += efeito.luminosidade;
      acumulado.umidadeSolo += efeito.umidadeSolo;
    });

    const arrastar = (chave, taxa) => {
      const externo = zona.externo[chave];
      const atual = zona.ambiente[chave];
      zona.ambiente[chave] = atual + (externo - atual) * taxa + acumulado[chave];
    };

    arrastar("temperatura", 0.05);
    arrastar("umidadeAr", 0.05);
    arrastar("luminosidade", 0.08);
    zona.ambiente.umidadeSolo += -0.8 + acumulado.umidadeSolo;

    zona.ambiente.temperatura = limitar(zona.ambiente.temperatura, 5, 45);
    zona.ambiente.umidadeAr = limitar(zona.ambiente.umidadeAr, 0, 100);
    zona.ambiente.luminosidade = limitar(zona.ambiente.luminosidade, 0, 100);
    zona.ambiente.umidadeSolo = limitar(zona.ambiente.umidadeSolo, 0, 100);
  }

  _verificarAlertas() {
    if (!this.estrategia) return;
    const zona = this.zonaAtiva();
    if (!zona) return;
    const alvos = this.estrategia.alvos();
    this._avaliarAlerta(
      `calor-${zona.id}`,
      zona.ambiente.temperatura > alvos.temperatura[1] + 6,
      "Temperatura crítica",
      `${zona.nome} acima do ideal`
    );
    this._avaliarAlerta(
      `solo-${zona.id}`,
      zona.ambiente.umidadeSolo < 15,
      "Solo seco",
      `${zona.nome} precisa de irrigação`
    );
  }

  _avaliarAlerta(chave, condicao, titulo, corpo) {
    const estavaAtivo = this.alertasAtivos[chave] === true;
    if (condicao && !estavaAtivo) {
      this.notificador.enviar(titulo, corpo);
    }
    this.alertasAtivos[chave] = condicao;
  }
}

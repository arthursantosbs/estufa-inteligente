class DispositivoDecorator extends Dispositivo {
  constructor(dispositivo) {
    super(dispositivo.obterNome(), dispositivo.obterTipo());
    this.interno = dispositivo;
  }

  get icone() {
    return this.interno.icone;
  }

  ligar() {
    this.interno.ligar();
  }

  desligar() {
    this.interno.desligar();
  }

  alternar() {
    this.interno.alternar();
  }

  definirIntensidade(valor) {
    this.interno.definirIntensidade(valor);
  }

  estaLigado() {
    return this.interno.estaLigado();
  }

  obterIntensidade() {
    return this.interno.obterIntensidade();
  }

  obterNome() {
    return this.interno.obterNome();
  }

  idRaiz() {
    return this.interno.idRaiz();
  }

  obterTipo() {
    return this.interno.obterTipo();
  }

  efeitoAmbiental() {
    return this.interno.efeitoAmbiental();
  }

  obterRecursos() {
    return this.interno.obterRecursos();
  }
}

const POTENCIA_BASE = {
  iluminacao: 150,
  aquecimento: 800,
  umidificacao: 60,
  irrigacao: 90,
  ventilacao: 120
};

class RegistroAtividade extends DispositivoDecorator {
  constructor(dispositivo, logger) {
    super(dispositivo);
    this.logger = logger;
  }

  ligar() {
    super.ligar();
    this.logger.info(`[Registro] ${this.obterNome()} ligado`);
  }

  desligar() {
    super.desligar();
    this.logger.info(`[Registro] ${this.obterNome()} desligado`);
  }

  definirIntensidade(valor) {
    super.definirIntensidade(valor);
    this.logger.info(`[Registro] ${this.obterNome()} em ${this.obterIntensidade()}%`);
  }

  obterRecursos() {
    return [...super.obterRecursos(), "Registro"];
  }

  clonar() {
    return new RegistroAtividade(this.interno.clonar(), this.logger);
  }
}

class MonitorEnergia extends DispositivoDecorator {
  consumoEstimado() {
    if (!this.estaLigado()) return 0;
    const base = POTENCIA_BASE[this.obterTipo()] || 100;
    return Math.round(base * (this.obterIntensidade() / 100));
  }

  obterRecursos() {
    return [...super.obterRecursos(), "Energia"];
  }

  clonar() {
    return new MonitorEnergia(this.interno.clonar());
  }
}

class LimitadorSeguranca extends DispositivoDecorator {
  constructor(dispositivo, limite = 70) {
    super(dispositivo);
    this.limite = limite;
    if (this.obterIntensidade() > limite) {
      this.interno.definirIntensidade(limite);
    }
  }

  definirIntensidade(valor) {
    this.interno.definirIntensidade(Math.min(valor, this.limite));
  }

  obterRecursos() {
    return [...super.obterRecursos(), `Segurança ${this.limite}%`];
  }

  clonar() {
    return new LimitadorSeguranca(this.interno.clonar(), this.limite);
  }
}

const RECURSOS_DISPONIVEIS = [
  { chave: "registro", rotulo: "Registro de atividade" },
  { chave: "energia", rotulo: "Monitor de energia" },
  { chave: "seguranca", rotulo: "Limitador de segurança" }
];

function aplicarRecurso(dispositivo, chave, logger) {
  switch (chave) {
    case "registro":
      return new RegistroAtividade(dispositivo, logger);
    case "energia":
      return new MonitorEnergia(dispositivo);
    case "seguranca":
      return new LimitadorSeguranca(dispositivo, 70);
    default:
      return dispositivo;
  }
}

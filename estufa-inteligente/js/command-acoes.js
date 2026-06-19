class Comando {
  executar() {}
  desfazer() {}
  descricao() {
    return "";
  }
}

class ComandoLigar extends Comando {
  constructor(dispositivo) {
    super();
    this.dispositivo = dispositivo;
    this.estavaLigado = false;
  }

  executar() {
    this.estavaLigado = this.dispositivo.estaLigado();
    this.dispositivo.ligar();
  }

  desfazer() {
    if (!this.estavaLigado) {
      this.dispositivo.desligar();
    }
  }

  descricao() {
    return `Ligar ${this.dispositivo.obterNome()}`;
  }
}

class ComandoDesligar extends Comando {
  constructor(dispositivo) {
    super();
    this.dispositivo = dispositivo;
    this.estavaLigado = false;
  }

  executar() {
    this.estavaLigado = this.dispositivo.estaLigado();
    this.dispositivo.desligar();
  }

  desfazer() {
    if (this.estavaLigado) {
      this.dispositivo.ligar();
    }
  }

  descricao() {
    return `Desligar ${this.dispositivo.obterNome()}`;
  }
}

class ComandoDefinirIntensidade extends Comando {
  constructor(dispositivo, valor) {
    super();
    this.dispositivo = dispositivo;
    this.valor = valor;
    this.anterior = 0;
  }

  executar() {
    this.anterior = this.dispositivo.obterIntensidade();
    this.dispositivo.definirIntensidade(this.valor);
  }

  desfazer() {
    this.dispositivo.definirIntensidade(this.anterior);
  }

  descricao() {
    return `${this.dispositivo.obterNome()} → ${this.dispositivo.obterIntensidade()}%`;
  }
}

class ComandoTrocarModo extends Comando {
  constructor(central, estrategia) {
    super();
    this.central = central;
    this.estrategia = estrategia;
    this.estrategiaAnterior = null;
    this.instantaneo = [];
  }

  executar() {
    this.estrategiaAnterior = this.central.obterEstrategia();
    const dispositivos = this.central.todosDispositivos();
    this.instantaneo = dispositivos.map((d) => ({
      dispositivo: d,
      ligado: d.estaLigado(),
      intensidade: d.obterIntensidade()
    }));
    this.central.definirEstrategia(this.estrategia);
    this.estrategia.configurarDispositivos(dispositivos);
  }

  desfazer() {
    this.central.definirEstrategia(this.estrategiaAnterior);
    this.instantaneo.forEach((estado) => {
      if (estado.ligado) {
        estado.dispositivo.ligar();
      } else {
        estado.dispositivo.desligar();
      }
      estado.dispositivo.definirIntensidade(estado.intensidade);
    });
  }

  descricao() {
    return `Modo: ${this.estrategia.obterNome()}`;
  }
}

class MacroComando extends Comando {
  constructor(nome, comandos) {
    super();
    this.nome = nome;
    this.comandos = comandos;
  }

  executar() {
    this.comandos.forEach((c) => c.executar());
  }

  desfazer() {
    [...this.comandos].reverse().forEach((c) => c.desfazer());
  }

  descricao() {
    return this.nome;
  }
}

class GerenciadorComandos {
  constructor(logger) {
    this.logger = logger;
    this.pilhaDesfazer = [];
    this.pilhaRefazer = [];
    this.historico = [];
    this.ouvintes = [];
  }

  executar(comando) {
    comando.executar();
    this.pilhaDesfazer.push(comando);
    this.pilhaRefazer = [];
    this._registrar(comando.descricao(), "exec");
    this.logger.info(`Comando: ${comando.descricao()}`);
    this._notificar();
  }

  desfazer() {
    const comando = this.pilhaDesfazer.pop();
    if (!comando) return;
    comando.desfazer();
    this.pilhaRefazer.push(comando);
    this._registrar(comando.descricao(), "undo");
    this.logger.info(`Desfez: ${comando.descricao()}`);
    this._notificar();
  }

  refazer() {
    const comando = this.pilhaRefazer.pop();
    if (!comando) return;
    comando.executar();
    this.pilhaDesfazer.push(comando);
    this._registrar(comando.descricao(), "redo");
    this.logger.info(`Refez: ${comando.descricao()}`);
    this._notificar();
  }

  podeDesfazer() {
    return this.pilhaDesfazer.length > 0;
  }

  podeRefazer() {
    return this.pilhaRefazer.length > 0;
  }

  _registrar(texto, tipo) {
    this.historico.unshift({ texto, tipo, hora: Tempo.agora() });
    if (this.historico.length > 40) {
      this.historico.pop();
    }
  }

  aoMudar(fn) {
    this.ouvintes.push(fn);
  }

  _notificar() {
    this.ouvintes.forEach((fn) => fn());
  }
}

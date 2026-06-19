class Logger {
  constructor() {
    this.linhas = [];
    this.ouvintes = [];
  }

  info(mensagem) {
    this._registrar("INFO", mensagem);
  }

  alerta(mensagem) {
    this._registrar("ALERTA", mensagem);
  }

  _registrar(nivel, mensagem) {
    const linha = { nivel, mensagem, hora: Tempo.agora() };
    this.linhas.push(linha);
    if (this.linhas.length > 60) {
      this.linhas.shift();
    }
    this.ouvintes.forEach((fn) => fn(linha));
  }

  aoRegistrar(fn) {
    this.ouvintes.push(fn);
  }
}

class Notificador {
  constructor(logger) {
    this.logger = logger;
    this.ouvintes = [];
  }

  enviar(titulo, corpo) {
    this.logger.alerta(`${titulo} — ${corpo}`);
    this.ouvintes.forEach((fn) => fn({ titulo, corpo }));
  }

  aoNotificar(fn) {
    this.ouvintes.push(fn);
  }
}

class RepositorioDispositivos {
  constructor() {
    this.itens = new Map();
  }

  salvar(dispositivo) {
    this.itens.set(dispositivo.id, dispositivo);
  }

  remover(id) {
    this.itens.delete(id);
  }

  todos() {
    return Array.from(this.itens.values());
  }

  total() {
    return this.itens.size;
  }
}

class ContainerDI {
  constructor() {
    this.fabricas = new Map();
    this.instancias = new Map();
  }

  registrar(chave, fabrica) {
    this.fabricas.set(chave, fabrica);
  }

  resolver(chave) {
    if (this.instancias.has(chave)) {
      return this.instancias.get(chave);
    }
    const fabrica = this.fabricas.get(chave);
    if (!fabrica) {
      throw new Error(`Dependência não registrada: ${chave}`);
    }
    const instancia = fabrica(this);
    this.instancias.set(chave, instancia);
    return instancia;
  }
}

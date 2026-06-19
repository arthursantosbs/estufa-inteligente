const Tempo = {
  agora() {
    const d = new Date();
    const dois = (n) => String(n).padStart(2, "0");
    return `${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`;
  }
};

let CONTADOR_ID = 0;
function gerarId(prefixo) {
  CONTADOR_ID += 1;
  return `${prefixo}-${CONTADOR_ID}`;
}

function limitar(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

const TELEMETRIA_VAZIA = { temperatura: 0, umidadeAr: 0, luminosidade: 0, umidadeSolo: 0 };

class Dispositivo {
  constructor(nome, tipo) {
    this.id = gerarId("disp");
    this.nome = nome;
    this.tipo = tipo;
    this.ligado = false;
    this.intensidade = 50;
  }

  ligar() {
    this.ligado = true;
  }

  desligar() {
    this.ligado = false;
  }

  alternar() {
    if (this.ligado) {
      this.desligar();
    } else {
      this.ligar();
    }
  }

  definirIntensidade(valor) {
    this.intensidade = limitar(Math.round(valor), 0, 100);
  }

  estaLigado() {
    return this.ligado;
  }

  obterIntensidade() {
    return this.intensidade;
  }

  obterNome() {
    return this.nome;
  }

  idRaiz() {
    return this.id;
  }

  obterTipo() {
    return this.tipo;
  }

  obterRecursos() {
    return [];
  }

  efeitoAmbiental() {
    return { ...TELEMETRIA_VAZIA };
  }

  clonar() {
    const copia = new this.constructor(this.nome);
    copia.ligado = this.ligado;
    copia.intensidade = this.intensidade;
    return copia;
  }
}

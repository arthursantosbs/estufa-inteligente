class LampadaCultivo extends Dispositivo {
  constructor(nome = "Iluminação de cultivo") {
    super(nome, "iluminacao");
    this.icone = "luz";
  }

  efeitoAmbiental() {
    if (!this.ligado) return { ...TELEMETRIA_VAZIA };
    const fator = this.intensidade / 100;
    return { temperatura: 0.6 * fator, umidadeAr: 0, luminosidade: 5.5 * fator, umidadeSolo: 0 };
  }
}

class Aquecedor extends Dispositivo {
  constructor(nome = "Aquecedor") {
    super(nome, "aquecimento");
    this.icone = "calor";
  }

  efeitoAmbiental() {
    if (!this.ligado) return { ...TELEMETRIA_VAZIA };
    const fator = this.intensidade / 100;
    return { temperatura: 1.7 * fator, umidadeAr: -0.4 * fator, luminosidade: 0, umidadeSolo: 0 };
  }
}

class Umidificador extends Dispositivo {
  constructor(nome = "Umidificador") {
    super(nome, "umidificacao");
    this.icone = "neblina";
  }

  efeitoAmbiental() {
    if (!this.ligado) return { ...TELEMETRIA_VAZIA };
    const fator = this.intensidade / 100;
    return { temperatura: -0.2 * fator, umidadeAr: 3.6 * fator, luminosidade: 0, umidadeSolo: 0 };
  }
}

class Irrigador extends Dispositivo {
  constructor(nome = "Irrigador") {
    super(nome, "irrigacao");
    this.icone = "gota";
  }

  efeitoAmbiental() {
    if (!this.ligado) return { ...TELEMETRIA_VAZIA };
    const fator = this.intensidade / 100;
    return { temperatura: 0, umidadeAr: 0.8 * fator, luminosidade: 0, umidadeSolo: 6 * fator };
  }
}

class Exaustor extends Dispositivo {
  constructor(nome = "Exaustor") {
    super(nome, "ventilacao");
    this.icone = "vento";
  }

  efeitoAmbiental() {
    if (!this.ligado) return { ...TELEMETRIA_VAZIA };
    const fator = this.intensidade / 100;
    return { temperatura: -1.5 * fator, umidadeAr: -2.3 * fator, luminosidade: 0, umidadeSolo: 0 };
  }
}

class FabricaDispositivos {
  static modelos() {
    return [
      { tipo: "iluminacao", rotulo: "Iluminação de cultivo" },
      { tipo: "aquecimento", rotulo: "Aquecedor" },
      { tipo: "umidificacao", rotulo: "Umidificador" },
      { tipo: "irrigacao", rotulo: "Irrigador" },
      { tipo: "ventilacao", rotulo: "Exaustor" }
    ];
  }

  static criar(tipo, nome) {
    switch (tipo) {
      case "iluminacao":
        return new LampadaCultivo(nome);
      case "aquecimento":
        return new Aquecedor(nome);
      case "umidificacao":
        return new Umidificador(nome);
      case "irrigacao":
        return new Irrigador(nome);
      case "ventilacao":
        return new Exaustor(nome);
      default:
        throw new Error(`Tipo de dispositivo desconhecido: ${tipo}`);
    }
  }
}

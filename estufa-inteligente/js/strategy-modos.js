class EstrategiaClima {
  obterNome() {
    return "";
  }

  obterDescricao() {
    return "";
  }

  alvos() {
    return {
      temperatura: [18, 28],
      umidadeAr: [40, 75],
      luminosidade: [20, 80],
      umidadeSolo: [40, 80]
    };
  }

  configurarDispositivos() {}

  _ajustar(dispositivos, plano) {
    dispositivos.forEach((d) => {
      const config = plano[d.obterTipo()];
      if (!config) return;
      d.definirIntensidade(config.intensidade);
      if (config.ligado) {
        d.ligar();
      } else {
        d.desligar();
      }
    });
  }
}

class ModoGerminacao extends EstrategiaClima {
  obterNome() {
    return "Germinação";
  }

  obterDescricao() {
    return "Quente e úmido, com pouca luz para brotação.";
  }

  alvos() {
    return {
      temperatura: [24, 28],
      umidadeAr: [70, 85],
      luminosidade: [20, 40],
      umidadeSolo: [60, 80]
    };
  }

  configurarDispositivos(dispositivos) {
    this._ajustar(dispositivos, {
      aquecimento: { ligado: true, intensidade: 70 },
      umidificacao: { ligado: true, intensidade: 75 },
      iluminacao: { ligado: true, intensidade: 35 },
      irrigacao: { ligado: true, intensidade: 55 },
      ventilacao: { ligado: false, intensidade: 0 }
    });
  }
}

class ModoCrescimento extends EstrategiaClima {
  obterNome() {
    return "Crescimento";
  }

  obterDescricao() {
    return "Muita luz e temperatura moderada para desenvolvimento.";
  }

  alvos() {
    return {
      temperatura: [21, 26],
      umidadeAr: [55, 70],
      luminosidade: [60, 85],
      umidadeSolo: [50, 70]
    };
  }

  configurarDispositivos(dispositivos) {
    this._ajustar(dispositivos, {
      iluminacao: { ligado: true, intensidade: 85 },
      aquecimento: { ligado: true, intensidade: 40 },
      umidificacao: { ligado: true, intensidade: 50 },
      irrigacao: { ligado: true, intensidade: 55 },
      ventilacao: { ligado: true, intensidade: 25 }
    });
  }
}

class ModoFloracao extends EstrategiaClima {
  obterNome() {
    return "Floração";
  }

  obterDescricao() {
    return "Luz intensa e ar mais seco para a fase de flores.";
  }

  alvos() {
    return {
      temperatura: [22, 27],
      umidadeAr: [45, 60],
      luminosidade: [70, 95],
      umidadeSolo: [45, 65]
    };
  }

  configurarDispositivos(dispositivos) {
    this._ajustar(dispositivos, {
      iluminacao: { ligado: true, intensidade: 95 },
      aquecimento: { ligado: true, intensidade: 45 },
      umidificacao: { ligado: true, intensidade: 30 },
      irrigacao: { ligado: true, intensidade: 45 },
      ventilacao: { ligado: true, intensidade: 40 }
    });
  }
}

class ModoEconomia extends EstrategiaClima {
  obterNome() {
    return "Economia";
  }

  obterDescricao() {
    return "Faixas amplas e baixo consumo para manutenção.";
  }

  alvos() {
    return {
      temperatura: [18, 28],
      umidadeAr: [40, 75],
      luminosidade: [25, 70],
      umidadeSolo: [40, 75]
    };
  }

  configurarDispositivos(dispositivos) {
    this._ajustar(dispositivos, {
      iluminacao: { ligado: true, intensidade: 40 },
      aquecimento: { ligado: false, intensidade: 0 },
      umidificacao: { ligado: true, intensidade: 30 },
      irrigacao: { ligado: true, intensidade: 35 },
      ventilacao: { ligado: false, intensidade: 0 }
    });
  }
}

const MODOS_DISPONIVEIS = [
  { chave: "germinacao", criar: () => new ModoGerminacao() },
  { chave: "crescimento", criar: () => new ModoCrescimento() },
  { chave: "floracao", criar: () => new ModoFloracao() },
  { chave: "economia", criar: () => new ModoEconomia() }
];

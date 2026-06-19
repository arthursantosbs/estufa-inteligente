class EstufaFacade {
  constructor(central, gerenciador) {
    this.central = central;
    this.gerenciador = gerenciador;
  }

  _comandosParaPlano(zona, plano) {
    const comandos = [];
    Object.keys(plano).forEach((tipo) => {
      const dispositivo = zona.porTipo(tipo);
      if (!dispositivo) return;
      const config = plano[tipo];
      comandos.push(new ComandoDefinirIntensidade(dispositivo, config.intensidade));
      if (config.ligado) {
        comandos.push(new ComandoLigar(dispositivo));
      } else {
        comandos.push(new ComandoDesligar(dispositivo));
      }
    });
    return comandos;
  }

  _executarRotina(nome, plano) {
    const zona = this.central.zonaAtiva();
    if (!zona) return;
    const comandos = this._comandosParaPlano(zona, plano);
    this.gerenciador.executar(new MacroComando(nome, comandos));
  }

  cicloDia() {
    this._executarRotina("Rotina: Ciclo Dia", {
      iluminacao: { ligado: true, intensidade: 85 },
      aquecimento: { ligado: true, intensidade: 35 },
      umidificacao: { ligado: true, intensidade: 45 },
      irrigacao: { ligado: true, intensidade: 50 },
      ventilacao: { ligado: true, intensidade: 30 }
    });
  }

  cicloNoite() {
    this._executarRotina("Rotina: Ciclo Noite", {
      iluminacao: { ligado: false, intensidade: 0 },
      aquecimento: { ligado: true, intensidade: 55 },
      umidificacao: { ligado: true, intensidade: 40 },
      irrigacao: { ligado: false, intensidade: 0 },
      ventilacao: { ligado: false, intensidade: 0 }
    });
  }

  emergenciaCalor() {
    this._executarRotina("Rotina: Emergência de calor", {
      ventilacao: { ligado: true, intensidade: 100 },
      aquecimento: { ligado: false, intensidade: 0 },
      iluminacao: { ligado: true, intensidade: 30 },
      umidificacao: { ligado: true, intensidade: 60 },
      irrigacao: { ligado: true, intensidade: 50 }
    });
    this.central.notificador.enviar("Emergência acionada", "Resfriamento forçado da estufa");
  }
}

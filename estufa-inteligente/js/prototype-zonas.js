class Zona {
  constructor(nome) {
    this.id = gerarId("zona");
    this.nome = nome;
    this.dispositivos = [];
    this.ambiente = { temperatura: 22, umidadeAr: 55, luminosidade: 35, umidadeSolo: 60 };
    this.externo = { temperatura: 16, umidadeAr: 42, luminosidade: 12, umidadeSolo: 0 };
  }

  adicionar(dispositivo) {
    this.dispositivos.push(dispositivo);
  }

  substituir(idRaiz, novoDispositivo) {
    const indice = this.dispositivos.findIndex((d) => d.idRaiz() === idRaiz);
    if (indice >= 0) {
      this.dispositivos[indice] = novoDispositivo;
    }
  }

  porTipo(tipo) {
    return this.dispositivos.find((d) => d.obterTipo() === tipo);
  }

  clonar() {
    const copia = new Zona(`${this.nome} (cópia)`);
    copia.dispositivos = this.dispositivos.map((d) => d.clonar());
    copia.ambiente = { ...this.ambiente };
    copia.externo = { ...this.externo };
    return copia;
  }
}

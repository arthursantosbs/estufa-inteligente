# Estufa Inteligente — Central de Automação de Cultivo

Painel web que simula a central de automação de uma estufa: cada zona tem
sensores (temperatura, umidade do ar, luminosidade e umidade do solo) e
atuadores (iluminação, aquecimento, umidificação, irrigação e ventilação). O
ambiente evolui em tempo real conforme os dispositivos ligados e o modo de
cultivo selecionado.

O projeto foi feito em **HTML + CSS + JavaScript puro**, sem framework e sem
build. Cada um dos oito padrões de projeto pedidos está isolado em um arquivo
próprio dentro de `js/`.

## Como rodar

Não precisa de servidor nem de instalação. Basta abrir o arquivo
**`index.html`** no navegador (duplo clique já funciona). Os scripts são
carregados como scripts clássicos, então o `file://` abre normalmente.

## O que dá para fazer no painel

- Ligar/desligar cada atuador e ajustar a intensidade pelo controle deslizante.
- Trocar o modo de cultivo (Germinação, Crescimento, Floração, Economia) — cada
  modo redefine as faixas ideais e reconfigura os atuadores.
- Disparar rotinas completas em um clique: Ciclo Dia, Ciclo Noite e Emergência
  de calor.
- Adicionar recursos a um dispositivo em tempo real (registro de atividade,
  monitor de energia, limitador de segurança), que se empilham.
- Duplicar uma zona inteira, com todos os dispositivos e recursos.
- Desfazer e refazer qualquer comando, com histórico.
- Acompanhar o console do sistema (log) e a telemetria ao vivo no topo.

O botão **"Padrões de projeto"** abre um modal explicando onde cada padrão
está, direto na interface.

## Onde está cada padrão

| Padrão | Arquivo | Núcleo |
|---|---|---|
| **Singleton** | `js/singleton-central.js` | `CentralEstufa.obterInstancia()` — uma única central coordena zonas, estratégia e simulação. |
| **Factory** | `js/factory-dispositivos.js` | `FabricaDispositivos.criar(tipo)` instancia o atuador concreto sem expor as classes. |
| **Prototype** | `js/prototype-zonas.js` | `Zona.clonar()` faz cópia profunda da zona, incluindo dispositivos decorados. |
| **Command** | `js/command-acoes.js` | Cada ação vira objeto (`ComandoLigar`, `ComandoDefinirIntensidade`, `ComandoTrocarModo`); `GerenciadorComandos` mantém desfazer/refazer e `MacroComando` agrupa rotinas. |
| **Decorator** | `js/decorator-recursos.js` | `DispositivoDecorator` envolve um dispositivo e soma recursos: `RegistroAtividade`, `MonitorEnergia`, `LimitadorSeguranca`. |
| **Strategy** | `js/strategy-modos.js` | `EstrategiaClima` define o contrato e os modos (`ModoGerminacao`, `ModoCrescimento`, `ModoFloracao`, `ModoEconomia`) trocam o comportamento em runtime. |
| **Facade** | `js/facade-estufa.js` | `EstufaFacade` expõe rotinas simples (`cicloDia`, `cicloNoite`, `emergenciaCalor`) que orquestram comandos e dispositivos. |
| **Dependency Injection** | `js/di-container.js` | `ContainerDI` registra e resolve `Logger`, `Notificador` e `RepositorioDispositivos`, injetados via construtor na central, no gerenciador e na fachada. |

O arquivo `js/nucleo.js` guarda a classe base `Dispositivo` e utilitários
compartilhados, e `js/app.js` faz a montagem (injeção das dependências, criação
das zonas, renderização e laço de simulação).

## Estrutura

```
estufa-inteligente/
├── index.html
├── css/
│   └── estilo.css
└── js/
    ├── nucleo.js
    ├── di-container.js          (Dependency Injection)
    ├── factory-dispositivos.js  (Factory)
    ├── decorator-recursos.js    (Decorator)
    ├── prototype-zonas.js       (Prototype)
    ├── command-acoes.js         (Command)
    ├── strategy-modos.js        (Strategy)
    ├── singleton-central.js     (Singleton)
    ├── facade-estufa.js         (Facade)
    └── app.js                   (montagem e interface)
```

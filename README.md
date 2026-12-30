# VIDA DUPLA OS

> **S.H.I.E.L.D. Civ-Ops** — Central operacional de logística civil, auditoria anti-contradição de álibis, contenção biométrica gama e adaptação cultural para os Vingadores.

Desenvolvido para o **Hackathon: Ajude os Vingadores** ([enunciado](docs/hackathon.md)), o **VIDA DUPLA OS** é uma aplicação web full-stack **100% determinística** (sem dependência de IA ou APIs externas em runtime), respaldada por banco relacional **SQLite nativo do Node 24** e projetada com interface operacional limpa.

---

## O Problema

Salvar Nova York de invasões alienígenas é a parte simples. O verdadeiro caos cotidiano dos Vingadores acontece fora das batalhas:

- Uma crise explode às **14h50**, mas **Peter Parker** tem prova de Física às **15h00** e jantar com a Tia May às **19h00**;
- **Scott Lang** precisa responder a uma emergência sem violar o perímetro da tornozeleira eletrônica monitorada pelo FBI;
- Mentiras repetidas ou conflitantes entre pessoas do mesmo grupo de WhatsApp ameaçam vazar identidades secretas para a primeira página do **Clarim Diário**;
- Engarrafamentos, CAPTCHAs infinitos e reuniões que poderiam ser um e-mail colocam **Bruce Banner** a segundos de destruir o drywall do escritório;
- **Steve Rogers** ainda precisa traduzir jargões corporativos de 2026 (*deploy na sexta, ghosting, PIX, burnout*) para a lógica de 1943.

Para a descrição completa das regras de negócio sem jargão técnico, consulte [docs/resumo.md](docs/resumo.md).

---

## Módulos do Sistema

| Módulo | O que resolve | Principais mecânicas determinísticas |
|---|---|---|
| **Central de Operações Civis** | Visão consolidada do dia da equipe | Índice operacional dinâmico (`S+` até `CAOS TOTAL`), monitoramento de exposição dos 8 agentes, Operação Limpeza S.H.I.E.L.D. (`-45%` exposição) e linha do tempo operacional em tempo real. |
| **Logística & Conflitos** | Choque entre crises e agenda civil | Matriz horária (`12:00–21:00`), detecção de colisão direta e janela de troca de traje (`15 min`), simulação de **6 modais** (*Teia, Mark 85, Quinjet, Metrô NY, Van do Luis +14 min, Portal do Dr. Estranho com Paciência do Wong*), **Troca de Plantão** e matriz de **Dublê Civil** (ex.: Hulk na fila do banco, Thor na prova de Física). |
| **Fábrica de Álibis** | Coerência de desculpas e sigilo | Auditoria em tempo real com 4 regras (**Saturação**, **Colisão de Fofoca por Círculo Social**, **Tornozeleira Eletrônica** e **Reuso de Metadados de Comprovantes**). Atingir `100%` de exposição imprime automaticamente uma **Edição Extra de O Clarim Diário**. |
| **Monitor do Bruce Banner** | Contenção preventiva de estresse | Osciloscópio ECG animado em SVG sincronizado ao BPM, gatilhos cotidianos prontos e **imprevistos personalizados** avaliados por palavras-chave/pontuação/caixa alta, ativação global do **Protocolo Código Verde (`≥ 200 BPM`)** com registro de prejuízo estrutural e descompressão com retorno decrescente se repetida. |
| **Arquivo 1943 (Steve Rogers)** | Adaptação cultural ao século XXI | Decodificador léxico `2026 → 1943` com mais de 30 expressões modernas/tech, índice de confusão, carimbo moral *"Olha a língua, soldado!"* e **Caderninho Oficial** filtrável por categoria. |

### Integração Entre Módulos
Os módulos compartilham estado no banco SQLite: emergências que atingem o Bruce elevam automaticamente seus batimentos; dublês desastrosos somam na fatura estrutural de danos; atrasos, rotas arriscadas e furos de álibi alimentam o mesmo medidor de exposição que dispara o *Clarim Diário*.

---

## Arquitetura & Stack

```mermaid
flowchart LR
    UI["Frontend SPA<br/>React 19 + TypeScript + Tailwind v4"] -->|HTTP REST /api/*| API["Backend API<br/>Express 5 + Validação Zod"]
    API --> Engines["Motores Determinísticos<br/>conflict · alibi · banner · steve"]
    Engines --> DB[("SQLite Nativo<br/>node:sqlite · data/vida-dupla.db")]
```

| Camada | Tecnologia |
|---|---|
| **Frontend** | React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, Lucide Icons, emblemas SVG autorais e sintetizador de áudio offline via Web Audio API |
| **Backend** | Node.js 24, Express 5, Zod (validação de contratos), `tsx` |
| **Banco de Dados** | SQLite nativo (`node:sqlite` · `DatabaseSync` em modo WAL, zero compilação C++) |
| **Testes** | Vitest + Supertest (testes unitários dos motores + integração REST com SQLite em memória) |

---

## Estrutura do Repositório

```text
.
├── client/                  # Frontend SPA (React + Vite + Tailwind v4)
│   ├── index.html
│   ├── vite.config.ts
│   └── src/
│       ├── api/             # Cliente HTTP tipado
│       ├── components/      # Shell, TopHudBar, SidebarNav, HeroEmblem (SVG), modais
│       ├── utils/           # Formatação e sintetizador Web Audio API
│       └── views/           # 5 telas operacionais principais
├── server/                  # Backend Express + SQLite
│   ├── app.ts               # Factory Express (API + static serving + error handler)
│   ├── index.ts             # Entrypoint com graceful shutdown (SIGTERM/SIGINT)
│   ├── db/                  # Schema SQLite (11 tabelas) e seed de demonstração
│   ├── engines/             # 4 motores puros determinísticos
│   ├── routes/              # Rotas REST validadas com Zod
│   └── __tests__/           # Suíte unitária e de integração
├── shared/
│   └── types.ts             # Contratos TypeScript compartilhados frontend/backend
└── docs/
    ├── hackathon.md         # Documento de divulgação do hackathon
    └── resumo.md            # Resumo funcional das regras de negócio
```

---

## Como Executar

### Pré-requisitos
- **Node.js 24+** *(ou 22.5+ com suporte ao módulo nativo `node:sqlite`)*
- **npm**

### 1. Instalar dependências
```bash
npm install
```

### 2. Executar em modo produção (recomendado — URL única)
Compila o frontend e sobe o servidor Express entregando API + interface integrados na mesma porta:

```bash
npm run build
npm start
```
Acesse **http://localhost:3001**.

### 3. Executar em modo desenvolvimento (hot-reload)
Sobe API (`:3001`) e Vite (`:5173` com proxy automático para `/api`) simultaneamente:

```bash
npm run dev
```
Acesse **http://localhost:5173**.

---

## Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Executa API (`tsx watch`) e frontend (`vite`) em paralelo |
| `npm run build` | Valida tipos (`tsc --noEmit`) e gera o bundle de produção em `dist/client` |
| `npm start` | Inicia o servidor em modo produção na porta `3001` (configurável via `PORT`) |
| `npm run typecheck` | Executa checagem estrita de tipos em `shared/`, `server/` e `client/` |
| `npm test` | Roda toda a suíte Vitest (`18` testes: `12` unitários + `6` de integração) |

---

## Principais Endpoints da API

| Método | Rota | Finalidade |
|---|---|---|
| `GET` | `/api/health` | Status da API |
| `GET` | `/api/dashboard` | Snapshot consolidado (heróis, conflitos, álibis, biometria, caderninho e feed) |
| `POST` | `/api/reset` | Restaura o banco SQLite ao cenário inicial limpo |
| `POST` | `/api/commitments` | Cadastra novo compromisso civil |
| `POST` | `/api/emergencies/trigger` | Dispara emergência (preset pronto ou customizada) |
| `POST` | `/api/conflicts/simulate` | Simula rota, substitutos ou dublê civil sem alterar estado |
| `POST` | `/api/conflicts/resolve` | Aplica e persiste a decisão escolhida |
| `POST` | `/api/alibis/preview` | Avalia credibilidade e contradições antes do envio |
| `POST` | `/api/alibis` | Registra álibi, atualiza exposição e imprime *Clarim Diário* em `100%` |
| `POST` | `/api/alibis/clear-exposure/:heroId` | Executa Operação Limpeza S.H.I.E.L.D. (`-45%`) |
| `POST` | `/api/banner/stressor` | Injeta gatilho pronto ou texto livre customizado no BPM do Bruce |
| `POST` | `/api/banner/calm` | Aplica protocolo de descompressão com verificação de repetição |
| `POST` | `/api/steve/translate` | Traduz frase moderna para o linguajar de 1943 |
| `POST` / `PATCH` | `/api/steve/notebook` | Adiciona ou alterna itens no Caderninho do Capitão |

---

## Roteiro Rápido de Demonstração (2 minutos)

1. **Central de Operações**: apresente o placar do dia, a tabela dos 8 agentes e o conflito já ativo na abertura.
2. **Logística & Conflitos**: abra a colisão do Peter (*Assalto do Abutre × Prova de Física*), simule enviar o **Thor** como *Dublê Civil* ou dispare o cenário do **Scott Lang** para demonstrar o bloqueio da tornozeleira eletrônica.
3. **Fábrica de Álibis**: use os atalhos **3ª Repetição (May)** e **Fofoca (MJ)** para provocar contradições em cadeia até abrir a **Edição Extra de O Clarim Diário**, depois acione a limpeza da S.H.I.E.L.D.
4. **Monitor do Bruce**: digite um imprevisto ao vivo (ex.: `DEPLOY EM PRODUÇÃO NA SEXTA!!!`) até cruzar `200 BPM`, observe a transição global para **Código Verde** e recupere o controle variando protocolos calmantes.
5. **Arquivo 1943**: traduza uma frase moderna no decodificador do Capitão, marque um item do Caderninho e clique em **Resetar** no topo para restaurar o cenário limpo em 1 segundo.

---

## Qualidade & Verificação

O projeto conta com verificação automatizada cobrindo regras de negócio e persistência:

- **12 testes unitários** ([engines.test.ts](server/__tests__/engines.test.ts)): colisões, penalidade da Van do Luis, bloqueio do Portal/Wong, tornozeleira eletrônica, dublês civis, saturação/fofoca de álibis, ativação/recuperação de Código Verde, retorno decrescente de calmantes e tradutor 1943.
- **6 testes de integração** ([api.test.ts](server/__tests__/api.test.ts)): contratos HTTP, validação Zod (`400`), persistência SQLite, disparo integrado do *Clarim Diário*, fluxo completo de *Código Verde* e restauração via `/api/reset`.

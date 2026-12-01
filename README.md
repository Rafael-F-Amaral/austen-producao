# Austen Apontamento — Terminal de Produção Industrial

Aplicação web e mobile (React 19 + TypeScript + Vite + Supabase + Express BFF + Tauri v2 Android) do ecossistema Austen para apontamento de produção em chão de fábrica via leitura de QR Code de máquinas/caixas, gestão de sessões ativas, cálculo automático de produtividade com desconto de pausas e hora extra compensatória, auditoria de alterações e telemetria em tempo real.

---

## Sumário

1. [Arquitetura e Stack](#arquitetura-e-stack)
2. [Estrutura de Diretórios](#estrutura-de-diretórios)
3. [Configuração de Ambiente](#configuração-de-ambiente)
4. [Scripts e Qualidade de Código](#scripts-e-qualidade-de-código)
5. [Regras de Negócio e Integridade](#regras-de-negócio-e-integridade)
6. [Deploy Docker / Nginx](#deploy-docker--nginx)
7. [Mobile Android (Tauri v2)](#mobile-android-tauri-v2)

---

## Arquitetura e Stack

- **Frontend:** React 19, TypeScript (`strict: true`), Vite 6, Tailwind CSS v4, Lucide React
- **Leitura de QR Code:** `html5-qrcode` com controle de câmera, zoom/foco e deduplicação
- **Estado & Tempo Real:** `RealtimeProvider` + `ShiftClockContext` isolado (evita re-render global a 1Hz) + Supabase Realtime (`postgres_changes` com debounce)
- **Backend Proxy / BFF (`server.ts` + `server/`):** Express 4 compilado com `esbuild` para `dist-server/server.cjs` (separado do bundle público `dist/`)
- **Persistência & Offline Fallback:** Modo standalone com persistência resiliente em IndexedDB e `localStorage`/`sessionStorage` (chaves `austen_*`)
- **Testes & Lint:** Vitest, ESLint 9 (flat config, `--max-warnings 0`), TypeScript `strict` (`tsc --noEmit` + `tsconfig.server.json`)

---

## Estrutura de Diretórios

```text
apps/austen-apontamento/
├── src/
│   ├── components/
│   │   ├── aponamentos/ -> src/components/apontamentos/   # Cards, drawer detalhado, timer isolado 1Hz
│   │   ├── historico/                                      # Filtros e grupos accordion do histórico
│   │   ├── logs/                                           # Auditoria, gate de senha e modal detalhado
│   │   ├── scanner/                                        # Hooks de câmera, catálogo, 2º processo e modais Cenário A/B
│   │   ├── statusMaquinas/                                 # Hook e cards memoizados de status das máquinas
│   │   ├── Apontamentos.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── HistoricoApontamentosModal.tsx
│   │   ├── LogsApontamentoPage.tsx
│   │   ├── ScannerCaixas.tsx
│   │   └── StatusMaquinas.tsx
│   ├── domain/                                             # Regras de negócio puras e determinísticas
│   │   ├── agrupamentoApontamentos.ts
│   │   ├── agrupamentoHistorico.ts
│   │   ├── auditoriaLogs.ts
│   │   ├── horaExtra.ts
│   │   ├── operacoesTree.ts
│   │   ├── paradaRefeicao.ts
│   │   ├── scannerValidation.ts
│   │   ├── statusMaquinas.ts
│   │   └── tempoProducao.ts
│   ├── lib/                                                # Clientes, utilitários e contextos React
│   ├── services/                                           # Camada de acesso Supabase e APIs
│   ├── types/                                              # Tipagens estritas (database, scanner, supervisao)
│   ├── App.tsx
│   └── DashboardSupervisor.tsx
├── server/                                                 # Módulos do servidor Express (BFF + Proxy)
│   ├── routes/
│   ├── utils/
│   ├── config.ts
│   ├── constants.ts
│   └── mockStores.ts
├── server.ts                                               # Entrypoint Express (saída: dist-server/server.cjs)
├── tests/                                                  # Suíte unitária Vitest (domain + server)
├── scripts/
│   └── generate-icons.cjs
├── src-tauri/                                              # Wrapper nativo Tauri v2 (Android)
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```

---

## Configuração de Ambiente

Crie o arquivo `.env` a partir de `.env.example` (nunca versione segredos ou chaves reais):

```env
PORT=3016
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua-anon-key
```

> **Segurança:** O cliente `src/lib/supabase.ts` lê estritamente `import.meta.env.VITE_SUPABASE_URL` e `import.meta.env.VITE_SUPABASE_ANON_KEY`, sem tokens hardcoded no código-fonte.

---

## Scripts e Qualidade de Código

Execute na pasta `apps/austen-apontamento`:

```bash
# Instalar dependências
npm install

# Desenvolvimento frontend (Vite :3000) + servidor Express (:3016)
npm run dev
npm run server

# Verificação de tipos (Frontend + Testes + Servidor)
npm run typecheck

# Lint estrito (0 erros, 0 warnings)
npm run lint:eslint

# Testes unitários Vitest
npm run test:run

# Build de produção: gera frontend em dist/ e servidor em dist-server/server.cjs
npm run clean && npm run build

# Pipeline completo de qualidade
npm run check
```

---

## Regras de Negócio e Integridade

- **Database Update Lockdown (`AGENTS.md`):** Operações de `UPDATE` e `DELETE` em `apontamentos_producao`, `sessoes_trabalho`, `austen_segundo_processo_pausado` e tabelas correlatas devem obrigatoriamente usar `.eq('id', targetId)`. O uso de `.in('id', [...])` é bloqueado por política de integridade e pelo guard do proxy `/api/supabase/*`.
- **Cálculo de Turno e Pausas:** Desconto automático de café da manhã, almoço (incluindo extensão de 80 minutos quando aplicável) e café da tarde conforme `cronograma_pausas`.
- **Hora Extra Compensatória:** Suporte às regras de jornada estendida incluindo compensação do feriado `20/11` e janelas pós-`17:00`.
- **Exportação PDF de Auditoria:** Todos os campos dinâmicos são sanitizados via `escapeHtml()` antes da renderização do relatório imprimível.

---

## Deploy Docker / Nginx

O `Dockerfile` executa build multi-stage:
1. **Stage `builder`:** instala dependências (`npm ci`), valida e gera o bundle estático Vite em `/app/dist`.
2. **Stage `nginx:alpine`:** copia exclusivamente `/app/dist` (nunca arquivos de servidor ou `.env`) e aplica `nginx.conf` com headers de segurança e cache imutável para `/assets/`.

```bash
docker compose up -d --build
# Acesso padrão mapeado em docker-compose.yml: http://localhost:3001
```

---

## Mobile Android (Tauri v2)

Consulte [TAURI_ANDROID_GUIA.md](./TAURI_ANDROID_GUIA.md) para detalhes de build APK/AAB e execução em dispositivo físico. A configuração em `src-tauri/tauri.conf.json` mantém `identifier: "com.austen.apontamento"` e `frontendDist: "../dist"` para compatibilidade com assinaturas e pacotes existentes.

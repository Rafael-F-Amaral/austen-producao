# Estudo de Caso: Austen Produção

> **Ecossistema:** Austen Industrial OS — Plataforma de Manufatura & Chão de Fábrica  
> **Stack:** React 19 • TypeScript • Express • IndexedDB • HTML5 QR Scanner • Vitest  
> **Modo Portfólio:** Standalone (zero banco, com persistência local interativa) | **Arquitetura Produção:** On-Premises (PostgreSQL / Supabase Realtime)

---

## 1. O Problema
Em uma operação com quadro enxuto, cada minuto perdido em retrabalho administrativo pesa na linha. Antes do sistema, o controle de produção era feito em folhas A4 impressas: a apontadora anotava à mão o operador, o número e o tipo da máquina, a operação executada, o horário de início e as contagens ao longo do expediente.

Na prática, essas folhas voltavam do chão de fábrica sujas, rasgadas ou rasuradas, muitas vezes com letras e números que só quem anotou conseguia decifrar. Como tudo precisava ser digitado manualmente no sistema no dia seguinte, a gestão só enxergava o resultado da produção com **1 dia de atraso** — tarde demais para corrigir gargalos no mesmo turno.

---

## 2. Como Funciona no Dia a Dia
O **Austen Produção** foi pensado para quem está de pé, com o celular na mão, circulando entre as máquinas. Quem opera no dia a dia é a apontadora de produção, mas líderes e supervisores também têm acesso para cobrir ausências quando necessário.

O fluxo foi dividido em dois momentos rápidos via **QR Code**:
- **Abertura na máquina:** No início do turno, a apontadora escaneia o QR Code fixado na máquina — o sistema já puxa automaticamente os dados da estação. Ela só informa o operador, a operação e o lote, e segue para a próxima máquina.
- **Coleta das contagens:** Ao longo do dia, ao escanear novamente o QR Code de uma máquina já aberta, o app abre direto a tela de lançamento. Basta digitar as quantidades produzidas, avançar, conferir o resumo e confirmar. O dado sobe na hora e a apontadora já parte para a estação seguinte.

---

## 3. Funcionalidades que Geram Mais Valor
- **Status de Máquinas em Tempo Real:** Permite bater o olho na linha e saber quem está produzindo, quem está parado e quem está em pausa (café, almoço). Com isso, a liderança consegue realocar operadores rapidamente para operações em falta ou identificar gargalos antes que travem o turno.
- **Totalização Automática por Operação:** No papel, as anotações ficavam soltas por horário e ninguém tinha a soma pronta na mão. No Austen Produção, o sistema soma os volumes automaticamente, permitindo saber na hora se uma operação já atingiu o limite do lote ou se ainda falta material para produzir.
- **Controle de Pausas e 2º Processo:** Suporte a interrupções programadas e abertura de segundo processo com autorização de supervisão.
- **Comunicação e Auditoria:** Canal de mensagens em tempo real com a supervisão (`/mensagens`) e trilha de auditoria protegida por senha (`/logs`).

---

## 4. Arquitetura e Decisões Técnicas

```mermaid
flowchart LR
    QR["Leitura QR Code\n(Câmera / Código Curto)"] --> UI["Austen Produção\n(React 19 + TypeScript)"]
    UI -->|"Abertura / Contagem"| QUEUE["Fila Local Resiliente\n(IndexedDB / localStorage)"]
    QUEUE -->|"Sync em Tempo Real"| HUB["Austen Hub & Demais Módulos\n(Supervisão • Análise • Logs)"]
```

### Desafios Técnicos
O maior desafio do projeto foi construir tudo inicialmente usando **ferramentas gratuitas e com limites rígidos de uso e requisições**. Não dava para simplesmente "deixar rodando" sem critério: precisei refinar consultas, enxugar o fluxo de envio de dados e otimizar o código continuamente para evitar gargalos e não travar o apontamento durante o expediente. Quando o projeto provou valor e passou a receber investimento em infraestrutura, a base já estava leve e preparada para escalar.

Na engenharia do módulo, foram aplicados:
- **Resiliência Offline (IndexedDB + UUIDv4):** Garante que nenhuma contagem se perca caso o Wi-Fi do galpão oscile, sincronizando sem duplicidade ao reconectar.
- **Leitura Óptica Integrada:** Scanner QR via `html5-qrcode` com fallback para código curto da estação no desktop.
- **Qualidade Garantida:** Suíte automatizada com **59 testes unitários** (Vitest), tipagem estrita em TypeScript (`tsc --noEmit`) e lint sem warnings.

---

## 5. Impacto e Resultados
- **Leitura de 1 dia de atraso (D+1) para Tempo Real:** A produção deixou de ser analisada no dia seguinte e passou a alimentar todos os outros módulos do ecossistema instantaneamente.
- **Fim da Redigitação e das Rasuras:** Eliminamos a etapa intermediária de digitar papéis em planilhas Excel, acabando com erros de leitura por rasura ou caligrafia.
- **Dados Centralizados e Confiáveis:** Toda a informação passou a nascer padronizada na origem, com rastreabilidade clara para supervisão e análise.

---

## 6. O Diferencial do Módulo
O que mais me orgulha no **Austen Produção** é a **eficiência do código aplicada ao tempo real da fábrica**: cada otimização de velocidade na tela significa segundos economizados por máquina, dezenas de vezes ao dia, devolvendo tempo produtivo para a equipe.

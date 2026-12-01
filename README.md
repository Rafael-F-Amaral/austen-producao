# Austen Produção

Coletor mobile-first para apontamento de produção em chão de fábrica via QR Code, monitoramento de estações em tempo real e resiliência offline.

> **Estudo de Caso completo:** [Leia a história, arquitetura e decisões técnicas](./CASE_STUDY.md)  
> **Demo ao Vivo:** *(em breve — link da versão interativa online)*

---

## O que o sistema resolve

Em operações com apontamento em papel, as folhas voltam rasuradas e só são digitadas no dia seguinte (leitura com 1 dia de atraso). O **Austen Produção** digitaliza a coleta direto na ponta:

- **Fluxo em 2 toques via QR Code:** O 1º scan na máquina abre o turno puxando os dados da estação; os scans seguintes abrem direto a tela de contagem para lançar e confirmar as peças em segundos.
- **Status de Máquinas em Tempo Real:** Visão consolidada de estações produzindo, paradas, em manutenção ou em pausa (café/almoço).
- **Totalização Automática por Operação:** Soma os volumes por lote e operação na hora para identificar gargalos ou falta de material.
- **Fila Offline Resiliente (IndexedDB + UUIDv4):** Garante que nenhuma contagem se perca caso o Wi-Fi da fábrica oscile.
- **Pausas, 2º Processo, Mensagens e Auditoria:** Controle de interrupções, canal de mensagens com a supervisão (`/mensagens`) e trilha de auditoria protegida por senha (`/logs`).

---

## Stack & Engenharia

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Recharts, `html5-qrcode`
- **Backend / BFF:** Node.js, Express
- **Persistência (Modo Portfólio):** Dados simulados em memória, `localStorage` e IndexedDB (zero dependência de banco externo para demonstração)
- **Qualidade:** Tipagem estrita (`tsc --noEmit`), ESLint sem warnings e **59 testes automatizados** com Vitest

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para validar build, lint e testes:

```bash
npm run check
```

---

## Direitos Autorais e Uso

© 2026 Rafael Amaral — **All Rights Reserved.**  
Este código é disponibilizado exclusivamente para **avaliação técnica e demonstração de portfólio**. A arquitetura de produção completa (banco relacional, migrações, triggers e infraestrutura on-premises) é privada. Não é permitida a cópia, redistribuição ou uso comercial sem autorização prévia.

# Guia Mobile Android (Tauri v2) — Austen Apontamento

Este projeto utiliza **Tauri v2** para empacotamento Android, mantendo compatibilidade com `src-tauri/tauri.conf.json` (`identifier: "com.austen.apontamento"`, `frontendDist: "../dist"`).

## Pré-requisitos

- Node.js 20+ e npm
- Rust toolchain (`rustup`) com targets Android (`aarch64-linux-android`, `armv7-linux-androideabi`, `x86_64-linux-android`)
- Android Studio + Android SDK (Platform Tools, NDK e Build-Tools)
- Variáveis `ANDROID_HOME` e `NDK_HOME` configuradas no sistema

## Desenvolvimento em Dispositivo / Emulador

1. Garanta que o `.env` local esteja configurado com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. Inicie o servidor frontend local (porta `3000`):
   ```bash
   npm run dev
   ```
3. Em outro terminal, inicie o alvo Android via Tauri CLI:
   ```bash
   npm run tauri android dev
   ```

> **Dica de rede:** Se testar em aparelho físico na rede local, ajuste temporariamente o acesso ou utilize `adb reverse tcp:3000 tcp:3000` antes de subir o app.

## Build de Release (APK / AAB)

1. Execute o pipeline de validação e build web:
   ```bash
   npm run check && npm run build
   ```
2. Gere o artefato Android:
   ```bash
   npm run tauri android build -- --apk
   ```
   Os arquivos gerados ficam em `src-tauri/gen/android/app/build/outputs/`.

## Permissões e Recursos Nativos

- **Câmera:** Usada pelo leitor `html5-qrcode` para leitura de QR Code de máquinas e caixas (`useQrCamera.ts`).
- **Botão Voltar Android:** Interceptado de forma controlada pelo hook `useBackButton` para navegar ou fechar modais sem encerrar o aplicativo acidentalmente.
- **Armazenamento Offline:** Chaves `austen_*` preservadas em `localStorage`/`sessionStorage` com fallback seguro via `safeJsonParse`.

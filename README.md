# FormularioSincr — Sincronizador de Formulários de Vistoria Técnica

Protótipo de aplicativo mobile para preenchimento e envio de formulários de vistoria técnica com sincronização resiliente, desenvolvido como projeto da disciplina **Sistemas Mobile** do curso de **Análise e Desenvolvimento de Sistemas** da **Universidade Católica Dom Bosco (UCDB)**.

**Acadêmico:** Lorenzo Mathias Fonseca (RA: 193454)
**Acesso ao protótipo em produção:** https://lorenzomathias.github.io/FormularioSincr/

---

## Stack Tecnológica

- **Ionic 7** — componentes UI mobile
- **React 18** — framework de interface
- **TypeScript** — tipagem estática
- **Dexie 3** — wrapper do IndexedDB para persistência local
- **Background Sync API** — reenvio automático em segundo plano
- **Service Worker** — execução offline e sincronização
- **Vite** — build tool
- **vite-plugin-pwa** — geração automática do Service Worker e manifesto PWA

---

## Estrutura do Projeto

```
src/
├── types/
│   └── index.ts              # Interfaces TypeScript: VistoriaForm, DraftRecord, PendingRecord
├── db/
│   └── index.ts              # Serviço Dexie: stores draft, pending e municipioCache
├── hooks/
│   └── useVistoriaForm.ts    # Lógica central: estado, auto-save, envio e retry
├── components/
│   ├── StatusBar.tsx         # Indicador visual de status de rede (online/offline/syncing)
│   ├── DraftsModal.tsx       # Modal de listagem e recuperação de rascunhos
│   ├── PendingQueue.tsx      # Fila de formulários pendentes de envio
│   └── LocalidadeSelect.tsx  # Seletor de UF e município com busca e cache IBGE
├── pages/
│   └── VistoriaPage.tsx      # Página principal com o formulário completo
├── sw/
│   └── sw.ts                 # Service Worker com handler da Background Sync API
├── theme/
│   └── variables.css         # Variáveis de cor do Ionic
├── App.tsx                   # Configuração de rotas
└── main.tsx                  # Entry point da aplicação
```

---

## Pré-requisitos

- **Node.js** v18 ou superior
- **npm** v9 ou superior
- **Ionic CLI** instalado globalmente:

```bash
sudo npm install -g @ionic/cli typescript
```

---

## Como Rodar Localmente

### 1. Clone o repositório

```bash
git clone https://github.com/LorenzoMathias/FormularioSincr.git
cd FormularioSincr
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Inicie o servidor de desenvolvimento

```bash
ionic serve
```

Acesse em: `http://localhost:8100`

### 4. Rodar em modo mobile (rede local)

Para testar no celular sem publicar, use:

```bash
ionic serve --host
```

O terminal exibirá um endereço IP local, por exemplo `http://192.168.1.x:8100`. Abra esse endereço no navegador do celular conectado à mesma rede Wi-Fi.

> **Recomendado:** use o **Google Chrome** ou **Brave** para visualização mobile e acesso ao DevTools completo, incluindo suporte à Background Sync API.

---

## Como Testar em Dispositivo Mobile

### Opção 1 — Acesso pelo link de produção

Acesse diretamente no navegador do celular:

```
https://lorenzomathias.github.io/FormularioSincr/
```

O app é uma PWA — no Chrome/Brave aparecerá opção de "Adicionar à tela inicial" para instalar como aplicativo.

### Opção 2 — Rede local com ionic serve --host

1. Rode `ionic serve --host` no computador
2. Abra o IP exibido no navegador do celular
3. Ambos devem estar na mesma rede Wi-Fi

### Opção 3 — Emulador Android

Com Android Studio instalado:

```bash
npm install -g @capacitor/cli
npx cap add android
npx cap sync
npx cap open android
```

No Android Studio, rode em um emulador AVD ou dispositivo físico conectado via USB com depuração habilitada.

---

## Como Testar as Funcionalidades

### Auto-save e IndexedDB

1. Abra o app no **Chrome** ou **Brave**
2. Preencha o campo "Nome da Unidade"
3. Aguarde 1 segundo
4. Abra o DevTools (`F12`) → aba **Application** → **IndexedDB** → **vistoriaDB** → **draft**
5. O rascunho aparecerá salvo automaticamente com todos os campos preenchidos

### Recuperação de Rascunhos

1. Preencha parte do formulário e aguarde o auto-save
2. Feche a aba ou recarregue a página (`F5`)
3. Ao reabrir, clique no ícone de documento no canto superior direito
4. O modal de rascunhos exibirá os formulários salvos com data e hora
5. Clique em **Retomar** para carregar o rascunho no formulário

### Simulação de Queda de Rede (Offline)

1. Abra o DevTools (`F12`) → aba **Network**
2. No dropdown **No throttling**, selecione **Offline**
3. Preencha o formulário e clique em **Enviar**
4. O toast "Sem conexão. Formulário salvo na fila." aparecerá
5. A seção "Fila de Envio Pendente" será exibida na tela
6. Verifique o store **pending** em **Application** → **IndexedDB** → **vistoriaDB** → **pending**

### Reenvio Automático ao Reconectar

1. Com um formulário na fila (passo anterior)
2. Volte o dropdown de **Offline** para **No throttling**
3. O app detecta a reconexão e reenvia automaticamente
4. O item desaparece da fila e do store **pending**
5. Na aba **Network** → filtro **Fetch/XHR**, aparece a requisição POST para `httpbin.org/post`

### Background Sync API

1. Com um formulário na fila
2. Feche completamente a aba do navegador
3. Aguarde alguns segundos e reabra
4. Se o navegador suportar Background Sync (Chrome/Brave), o Service Worker terá tentado reenviar em segundo plano
5. Verifique em **Application** → **Service Workers** → botão **Sync** para disparar manualmente o evento

### Seletor de UF e Município com Cache

1. No formulário, clique no campo **UF**
2. O modal abre com barra de busca — digite "MS" ou "Mato Grosso"
3. Selecione o estado
4. Clique em **Município** — a lista é carregada da API do IBGE
5. Verifique o cache em **Application** → **IndexedDB** → **vistoriaDB** → **municipioCache**
6. Coloque o app offline e selecione o mesmo estado novamente — os municípios carregam do cache

---

## Como Fazer o Build de Produção

```bash
npm run build
```

Os arquivos gerados ficam na pasta `dist/`.

## Como Fazer o Deploy

```bash
npm run deploy
```

Publica automaticamente no GitHub Pages via `gh-pages`.

---

## Evidências de Funcionamento

As capturas de tela abaixo comprovam o funcionamento das funcionalidades em ambiente mobile:

| Funcionalidade | Evidência |
|---|---|
| Formulário preenchido | `docs/screenshot-formulario.png` |
| Rascunho salvo no IndexedDB | `docs/screenshot-indexeddb-draft.png` |
| Fila de pendentes offline | `docs/screenshot-pending.png` |
| Reenvio automático | `docs/screenshot-network-request.png` |
| Modal de rascunhos | `docs/screenshot-drafts-modal.png` |
| Seletor de município | `docs/screenshot-municipio.png` |

---

## Observações Técnicas

- O **Service Worker** requer **HTTPS** em produção. Em desenvolvimento, funciona em `localhost`.
- A **Background Sync API** é suportada apenas em navegadores baseados em **Chromium** (Chrome, Brave, Edge). No Firefox, o fallback via evento `online` é acionado automaticamente.
- O endpoint de envio aponta para `https://httpbin.org/post` (servidor de eco para testes). Em produção, substitua `API_URL` em `src/hooks/useVistoriaForm.ts` e `src/sw/sw.ts` pela URL da API real.
- O cache de municípios tem validade de **7 dias**. Após esse período, uma nova requisição à API do IBGE é feita automaticamente.

---

## Licença

Projeto acadêmico desenvolvido para fins educacionais — UCDB, 2026.

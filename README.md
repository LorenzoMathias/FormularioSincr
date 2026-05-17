# Vistoria Técnica

Protótipo de formulário de vistoria técnica com sincronização resiliente.

## Stack
- **Ionic 7** — UI components
- **React 18** — framework
- **TypeScript** — tipagem estática
- **Dexie** — wrapper do IndexedDB
- **Background Sync API** — envio resiliente via Service Worker
- **vite-plugin-pwa** — geração automática do SW

## Estrutura
```
src/
├── types/index.ts              # Interfaces: VistoriaForm, PendingRecord, etc.
├── db/index.ts                 # Dexie DB: saveDraft, enqueue, getAllPending...
├── hooks/useVistoriaForm.ts    # Toda a lógica: estado, auto-save, envio, retry
├── components/
│   ├── StatusBar.tsx           # Indicador online/offline/syncing
│   └── PendingQueue.tsx        # Lista de formulários na fila
├── pages/VistoriaPage.tsx      # UI com componentes Ionic
├── sw/sw.ts                    # Service Worker (Background Sync handler)
├── theme/variables.css         # Variáveis de cor do Ionic
├── App.tsx                     # Roteamento
└── main.tsx                    # Entry point
```

## Como usar

### 1. No projeto gerado pelo ionic start, instale as dependências extras:
```bash
npm install dexie vite-plugin-pwa
```

### 2. Substitua / copie os arquivos:
- Apague tudo em `src/` exceto `vite-env.d.ts`
- Cole todos os arquivos da pasta `src/` deste zip
- Substitua `vite.config.ts` e `index.html` na raiz
- Mantenha o `tsconfig.json` gerado pelo Ionic ou substitua pelo deste zip

### 3. Rode:
```bash
ionic serve
```

## Funcionalidades

| Feature | Implementação |
|---|---|
| Auto-save | `useVistoriaForm` — debounce 800ms a cada digitação |
| Persistência local | Dexie (IndexedDB) — stores: `draft` e `pending` |
| Recuperação de rascunho | Banner ao reabrir o app |
| Envio offline | Fila no IndexedDB + Background Sync API |
| Reenvio automático | SW dispara `sync-vistoria` ao reconectar |
| Fallback | Evento `online` quando Background Sync indisponível |

## Endpoint
Aponta para `https://httpbin.org/post` (echo de teste).
Troque `API_URL` em `src/hooks/useVistoriaForm.ts` e `src/sw/sw.ts` pela sua API real.

## Deploy (produção)
```bash
ionic build
# arraste a pasta 'dist/' no netlify.com/drop
```

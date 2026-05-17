import { useState, useEffect, useRef, useCallback } from 'react'
import type { VistoriaForm, TipoUnidade, TipoAssistencia, PendingRecord, DraftRecord } from '../types'
import {
  saveDraft,
  getAllDrafts,
  deleteDraft,
  enqueue,
  getAllPending,
  deletePending,
} from '../db'

const API_URL = 'https://httpbin.org/post'

const today = () => new Date().toISOString().split('T')[0]

const EMPTY_FORM: VistoriaForm = {
  nomeUnidade: '',
  diretor: '',
  telefone: '',
  email: '',
  endereco: '',
  municipio: '',
  uf: '',
  cep: '',
  tipoUnidade: [],
  tipoAssistencia: [],
  dataVistoria: today(),
  dataVistoriaDisplay: '',
  entrevistado: '',
  entrevistador: '',
  observacoes: '',
}

export type NetworkStatus = 'online' | 'offline' | 'syncing'

export function useVistoriaForm() {
  const [form, setForm] = useState<VistoriaForm>(EMPTY_FORM)
  // currentDraftId tracks which draft is being edited (undefined = new form)
  const [currentDraftId, setCurrentDraftId] = useState<number | undefined>(undefined)
  const [drafts, setDrafts] = useState<DraftRecord[]>([])
  const [draftsOpen, setDraftsOpen] = useState(false)
  const [pending, setPending] = useState<PendingRecord[]>([])
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(
    navigator.onLine ? 'online' : 'offline'
  )
  const [toast, setToast] = useState<string | null>(null)

  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Toast ────────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }, [])

  // ── Network listeners ────────────────────────────────────────────────────────
  useEffect(() => {
    const goOnline = () => { setNetworkStatus('online'); retrySend() }
    const goOffline = () => setNetworkStatus('offline')
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Init ─────────────────────────────────────────────────────────────────────
  useEffect(() => {
    ;(async () => {
      setDrafts(await getAllDrafts())
      setPending(await getAllPending())
    })()
  }, [])

  // ── Auto-save ────────────────────────────────────────────────────────────────
  const scheduleAutoSave = useCallback((nextForm: VistoriaForm, draftId?: number) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(async () => {
      const hasContent = nextForm.nomeUnidade || nextForm.diretor || nextForm.dataVistoria
      if (!hasContent) return

      const label = [
        nextForm.nomeUnidade || 'Sem nome',
        new Date().toLocaleString('pt-BR'),
      ].join(' — ')

      const record: DraftRecord = {
        ...nextForm,
        id: draftId,
        savedAt: new Date().toISOString(),
        label,
      }

      const savedId = await saveDraft(record)
      if (draftId === undefined) setCurrentDraftId(savedId)
      setDrafts(await getAllDrafts())
    }, 800)
  }, [])

  // ── Field setters ─────────────────────────────────────────────────────────────
  const setField = useCallback(
    <K extends keyof VistoriaForm>(key: K, value: VistoriaForm[K]) => {
      setForm((prev) => {
        const next = { ...prev, [key]: value }
        setCurrentDraftId((id) => { scheduleAutoSave(next, id); return id })
        return next
      })
    },
    [scheduleAutoSave]
  )

  const toggleCheckbox = useCallback(
    <T extends TipoUnidade | TipoAssistencia>(
      key: 'tipoUnidade' | 'tipoAssistencia',
      value: T
    ) => {
      setForm((prev) => {
        const list = prev[key] as T[]
        const next = {
          ...prev,
          [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value],
        }
        setCurrentDraftId((id) => { scheduleAutoSave(next, id); return id })
        return next
      })
    },
    [scheduleAutoSave]
  )

  // ── Drafts modal ──────────────────────────────────────────────────────────────
  const openDrafts = useCallback(() => setDraftsOpen(true), [])
  const closeDrafts = useCallback(() => setDraftsOpen(false), [])

  const restoreDraft = useCallback((draft: DraftRecord) => {
    const { id, savedAt: _, label: __, ...formData } = draft
    setForm(formData as VistoriaForm)
    setCurrentDraftId(id)
    setDraftsOpen(false)
    showToast('Rascunho retomado.')
  }, [showToast])

  const removeDraft = useCallback(async (id: number) => {
    await deleteDraft(id)
    setDrafts(await getAllDrafts())
    if (currentDraftId === id) {
      setCurrentDraftId(undefined)
      setForm({ ...EMPTY_FORM, dataVistoria: today() })
    }
    showToast('Rascunho removido.')
  }, [currentDraftId, showToast])

  // ── Clear (new form) ──────────────────────────────────────────────────────────
  const clearForm = useCallback(() => {
    setForm({ ...EMPTY_FORM, dataVistoria: today() })
    setCurrentDraftId(undefined)
    showToast('Formulário limpo.')
  }, [showToast])

  // ── Send ──────────────────────────────────────────────────────────────────────
  const sendToServer = async (payload: VistoriaForm): Promise<void> => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
  }

  const validate = (f: VistoriaForm): string | null => {
    if (!f.nomeUnidade.trim()) return 'Nome da unidade obrigatório.'
    if (!f.diretor.trim())     return 'Diretor técnico obrigatório.'
    if (!f.dataVistoria)       return 'Data da vistoria obrigatória.'
    return null
  }

  const submitForm = useCallback(async () => {
    const error = validate(form)
    if (error) { showToast(error); return }

    if (!navigator.onLine) {
      await enqueue({ ...form, queuedAt: new Date().toISOString(), status: 'pending', retries: 0 })
      await registerBackgroundSync()
      setPending(await getAllPending())
      // remove draft after queuing
      if (currentDraftId !== undefined) {
        await deleteDraft(currentDraftId)
        setDrafts(await getAllDrafts())
        setCurrentDraftId(undefined)
      }
      setForm({ ...EMPTY_FORM, dataVistoria: today() })
      showToast('Sem conexão. Formulário salvo na fila.')
      return
    }

    setNetworkStatus('syncing')
    try {
      await sendToServer(form)
      if (currentDraftId !== undefined) {
        await deleteDraft(currentDraftId)
        setDrafts(await getAllDrafts())
        setCurrentDraftId(undefined)
      }
      setForm({ ...EMPTY_FORM, dataVistoria: today() })
      setNetworkStatus('online')
      showToast('Formulário enviado com sucesso.')
    } catch {
      await enqueue({ ...form, queuedAt: new Date().toISOString(), status: 'error', retries: 0 })
      setPending(await getAllPending())
      setNetworkStatus('offline')
      showToast('Falha no envio. Formulário salvo na fila.')
    }
  }, [form, currentDraftId, showToast])

  // ── Retry pending ─────────────────────────────────────────────────────────────
  const retrySend = useCallback(async () => {
    const items = await getAllPending()
    if (!items.length) return
    setNetworkStatus('syncing')
    let sent = 0
    for (const item of items) {
      try {
        const { id, queuedAt: _q, status: _s, retries: _r, ...payload } = item
        await sendToServer(payload as VistoriaForm)
        if (id !== undefined) await deletePending(id)
        sent++
      } catch { /* retry on next reconnect */ }
    }
    setPending(await getAllPending())
    setNetworkStatus(navigator.onLine ? 'online' : 'offline')
    if (sent > 0) showToast(`${sent} formulário(s) enviado(s).`)
    else showToast('Falha ao reenviar. Tentará novamente ao reconectar.')
  }, [showToast])

  const removePending = useCallback(async (id: number) => {
    await deletePending(id)
    setPending(await getAllPending())
    showToast('Item removido da fila.')
  }, [showToast])

  return {
    form, setField,
    currentDraftId,
    drafts, draftsOpen, openDrafts, closeDrafts, restoreDraft, removeDraft,
    clearForm, submitForm,
    retrySend, pending, removePending,
    networkStatus, toast,
  }
}

// ─── Background Sync ──────────────────────────────────────────────────────────

async function registerBackgroundSync(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  try {
    const reg = await navigator.serviceWorker.ready
    if ('sync' in reg) {
      await (reg as ServiceWorkerRegistration & {
        sync: { register(tag: string): Promise<void> }
      }).sync.register('sync-vistoria')
    }
  } catch (e) {
    console.info('Background Sync indisponível, fallback via evento online.', e)
  }
}

import Dexie, { type Table } from 'dexie'
import type { DraftRecord, PendingRecord } from '../types'

// ─── Database definition ──────────────────────────────────────────────────────

export interface MunicipioCache {
  uf: string
  municipios: string[]
  cachedAt: number
}

class VistoriaDB extends Dexie {
  draft!: Table<DraftRecord, number>
  pending!: Table<PendingRecord, number>
  municipioCache!: Table<MunicipioCache, string>

  constructor() {
    super('vistoriaDB')
    this.version(3).stores({
      draft:          '++id, savedAt, label',
      pending:        '++id, status, queuedAt',
      municipioCache: 'uf',
    })
  }
}

export const db = new VistoriaDB()

// ─── Draft ────────────────────────────────────────────────────────────────────

export const saveDraft = (draft: DraftRecord): Promise<number> => {
  if (draft.id !== undefined) return db.draft.put(draft) as Promise<number>
  return db.draft.add(draft) as Promise<number>
}

export const getAllDrafts = (): Promise<DraftRecord[]> =>
  db.draft.orderBy('savedAt').reverse().toArray()

export const getDraft = (id: number): Promise<DraftRecord | undefined> =>
  db.draft.get(id)

export const deleteDraft = (id: number): Promise<void> =>
  db.draft.delete(id)

// ─── Pending queue ────────────────────────────────────────────────────────────

export const enqueue = (record: Omit<PendingRecord, 'id'>): Promise<number> =>
  db.pending.add(record as PendingRecord)

export const getAllPending = (): Promise<PendingRecord[]> =>
  db.pending.toArray()

export const deletePending = (id: number): Promise<void> =>
  db.pending.delete(id)

// ─── Município cache ──────────────────────────────────────────────────────────

const CACHE_TTL = 7 * 24 * 60 * 60 * 1000 // 7 days

export async function getMunicipios(uf: string): Promise<string[]> {
  // 1. Try cache first
  try {
    const cached = await db.municipioCache.get(uf)
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL) {
      return cached.municipios
    }
  } catch { /* ignore cache errors */ }

  // 2. Fetch from IBGE
  const res = await fetch(
    `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`
  )
  if (!res.ok) throw new Error(`IBGE API error: ${res.status}`)

  const data = await res.json() as { nome: string }[]
  const municipios = data.map((m) => m.nome)

  // 3. Save to cache
  try {
    await db.municipioCache.put({ uf, municipios, cachedAt: Date.now() })
  } catch { /* ignore cache errors */ }

  return municipios
}

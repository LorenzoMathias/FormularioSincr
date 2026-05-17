/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope

import Dexie from 'dexie'
import type { PendingRecord } from '../types'

const API_URL = 'https://httpbin.org/post'

// ── Lifecycle ─────────────────────────────────────────────────────────────────
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

// ── Dexie inside SW ───────────────────────────────────────────────────────────
class VistoriaDB extends Dexie {
  pending!: Dexie.Table<PendingRecord, number>
  constructor() {
    super('vistoriaDB')
    this.version(1).stores({ pending: '++id, status, queuedAt', draft: '' })
  }
}

const db = new VistoriaDB()

// ── Background Sync ───────────────────────────────────────────────────────────
interface SyncEvent extends ExtendableEvent {
  readonly tag: string
}

self.addEventListener('sync', (e) => {
  if ((e as SyncEvent).tag === 'sync-vistoria') {
    ;(e as SyncEvent).waitUntil(syncPending())
  }
})

async function syncPending(): Promise<void> {
  const items = await db.pending.toArray()

  for (const item of items) {
    try {
      const { id, queuedAt: _q, status: _s, retries: _r, ...payload } = item
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok && id !== undefined) {
        await db.pending.delete(id)
      }
    } catch {
      // Will retry on next sync event
    }
  }
}

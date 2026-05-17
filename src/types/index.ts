export type TipoUnidade =
  | 'Municipal'
  | 'Estadual'
  | 'Federal'
  | 'Universitária'
  | 'Filantrópica'
  | 'Particular'

export type TipoAssistencia = 'Ambulatorial' | 'Internação'

export type SyncStatus = 'pending' | 'syncing' | 'sent' | 'error'

export interface VistoriaForm {
  nomeUnidade: string
  diretor: string
  telefone: string
  email: string
  endereco: string
  municipio: string
  uf: string
  cep: string
  tipoUnidade: TipoUnidade[]
  tipoAssistencia: TipoAssistencia[]
  dataVistoria: string
  entrevistado: string
  entrevistador: string
  observacoes: string
  dataVistoriaDisplay?: string
}

export interface DraftRecord extends VistoriaForm {
  id?: number          // auto-increment — undefined before first save
  savedAt: string
  label: string        // e.g. "Hospital X — 17/05/2026 14:32"
}

export interface PendingRecord extends VistoriaForm {
  id?: number
  queuedAt: string
  status: SyncStatus
  retries: number
}

import React, { useState, useEffect, useCallback } from 'react'
import {
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonList,
  IonRadioGroup,
  IonRadio,
  IonButtons,
  IonButton,
} from '@ionic/react'
import { getMunicipios } from '../db'

export const UF_LIST = [
  { sigla: 'AC', nome: 'Acre' },
  { sigla: 'AL', nome: 'Alagoas' },
  { sigla: 'AP', nome: 'Amapá' },
  { sigla: 'AM', nome: 'Amazonas' },
  { sigla: 'BA', nome: 'Bahia' },
  { sigla: 'CE', nome: 'Ceará' },
  { sigla: 'DF', nome: 'Distrito Federal' },
  { sigla: 'ES', nome: 'Espírito Santo' },
  { sigla: 'GO', nome: 'Goiás' },
  { sigla: 'MA', nome: 'Maranhão' },
  { sigla: 'MT', nome: 'Mato Grosso' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul' },
  { sigla: 'MG', nome: 'Minas Gerais' },
  { sigla: 'PA', nome: 'Pará' },
  { sigla: 'PB', nome: 'Paraíba' },
  { sigla: 'PR', nome: 'Paraná' },
  { sigla: 'PE', nome: 'Pernambuco' },
  { sigla: 'PI', nome: 'Piauí' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  { sigla: 'RN', nome: 'Rio Grande do Norte' },
  { sigla: 'RS', nome: 'Rio Grande do Sul' },
  { sigla: 'RO', nome: 'Rondônia' },
  { sigla: 'RR', nome: 'Roraima' },
  { sigla: 'SC', nome: 'Santa Catarina' },
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'SE', nome: 'Sergipe' },
  { sigla: 'TO', nome: 'Tocantins' },
]

// ─── Generic searchable picker modal ─────────────────────────────────────────

interface PickerProps {
  isOpen: boolean
  title: string
  items: string[]
  value: string
  onSelect: (v: string) => void
  onClose: () => void
}

const SearchPicker: React.FC<PickerProps> = ({
  isOpen, title, items, value, onSelect, onClose,
}) => {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? items.filter((i) => i.toLowerCase().includes(query.toLowerCase()))
    : items

  // reset search when modal opens
  useEffect(() => { if (isOpen) setQuery('') }, [isOpen])

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} breakpoints={[0, 0.9]} initialBreakpoint={0.9}>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>{title}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose} style={{ color: '#fff' }}>Fechar</IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            value={query}
            placeholder={`Buscar ${title.toLowerCase()}…`}
            onIonInput={(e) => setQuery(e.detail.value ?? '')}
            debounce={100}
            animated={false}
          />
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {filtered.length === 0 ? (
          <IonNote style={{ display: 'block', padding: 16, textAlign: 'center' }}>
            Nenhum resultado para "{query}"
          </IonNote>
        ) : (
          <IonList>
            <IonRadioGroup value={value} onIonChange={(e) => { onSelect(e.detail.value); onClose() }}>
              {filtered.map((item) => (
                <IonItem key={item}>
                  <IonRadio value={item}>{item}</IonRadio>
                </IonItem>
              ))}
            </IonRadioGroup>
          </IonList>
        )}
      </IonContent>
    </IonModal>
  )
}

// ─── LocalidadeSelect ─────────────────────────────────────────────────────────

interface Props {
  uf: string
  municipio: string
  onUfChange: (uf: string) => void
  onMunicipioChange: (municipio: string) => void
}

export const LocalidadeSelect: React.FC<Props> = ({
  uf, municipio, onUfChange, onMunicipioChange,
}) => {
  const [municipios, setMunicipios]   = useState<string[]>([])
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState<string | null>(null)
  const [ufOpen, setUfOpen]           = useState(false)
  const [municipioOpen, setMunicipioOpen] = useState(false)

  // UF labels for display
  const ufItems = UF_LIST.map((u) => `${u.sigla} — ${u.nome}`)
  const ufDisplay = uf ? `${uf} — ${UF_LIST.find((u) => u.sigla === uf)?.nome ?? ''}` : ''

  const handleUfSelect = useCallback((label: string) => {
    const sigla = label.split(' — ')[0]
    onUfChange(sigla)
    onMunicipioChange('')
  }, [onUfChange, onMunicipioChange])

  // Load municipalities when UF changes
  useEffect(() => {
    if (!uf) { setMunicipios([]); return }
    let cancelled = false
    setLoading(true)
    setError(null)
    getMunicipios(uf)
      .then((list) => { if (!cancelled) { setMunicipios(list); setLoading(false) } })
      .catch(() => {
        if (!cancelled) {
          setError('Sem conexão. Digite o município manualmente.')
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [uf])

  return (
    <>
      {/* ── UF field ── */}
      <IonItem button onClick={() => setUfOpen(true)}>
        <IonLabel position="stacked">UF</IonLabel>
        <span style={{ fontSize: 15, color: uf ? 'inherit' : 'var(--ion-color-medium)', paddingTop: 4 }}>
          {ufDisplay || 'Selecione'}
        </span>
      </IonItem>

      {/* ── Município field ── */}
      <IonItem button={!error} onClick={() => !error && uf && !loading && setMunicipioOpen(true)}>
        <IonLabel position="stacked">Município</IonLabel>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
            <IonSpinner name="crescent" style={{ width: 16, height: 16 }} />
            <IonNote>Carregando…</IonNote>
          </div>
        ) : error ? (
          <>
            <IonNote color="warning" style={{ fontSize: 11 }}>{error}</IonNote>
            <input
              value={municipio}
              placeholder="Digite o município"
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onMunicipioChange(e.target.value)}
              style={{
                border: 'none', outline: 'none', fontSize: 15,
                width: '100%', padding: '4px 0', background: 'transparent',
              }}
            />
          </>
        ) : (
          <span style={{ fontSize: 15, color: municipio ? 'inherit' : 'var(--ion-color-medium)', paddingTop: 4 }}>
            {municipio || (uf ? 'Selecione o município' : 'Selecione a UF primeiro')}
          </span>
        )}
      </IonItem>

      {/* ── UF picker modal ── */}
      <SearchPicker
        isOpen={ufOpen}
        title="Estado"
        items={ufItems}
        value={ufDisplay}
        onSelect={handleUfSelect}
        onClose={() => setUfOpen(false)}
      />

      {/* ── Município picker modal ── */}
      <SearchPicker
        isOpen={municipioOpen}
        title="Município"
        items={municipios}
        value={municipio}
        onSelect={onMunicipioChange}
        onClose={() => setMunicipioOpen(false)}
      />
    </>
  )
}

import React, { useRef } from 'react'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonRadio,
  IonRadioGroup,
  IonButton,
  IonButtons,
  IonListHeader,
  IonToast,
  IonBadge,
  IonIcon,
  IonDatetime,
  IonPopover,
} from '@ionic/react'
import { documentTextOutline, calendarOutline } from 'ionicons/icons'

import { useVistoriaForm } from '../hooks/useVistoriaForm'
import { StatusBar } from '../components/StatusBar'
import { PendingQueue } from '../components/PendingQueue'
import { DraftsModal } from '../components/DraftsModal'
import { LocalidadeSelect } from '../components/LocalidadeSelect'
import type { TipoUnidade, TipoAssistencia } from '../types'

const TIPOS_UNIDADE: TipoUnidade[] = [
  'Municipal', 'Estadual', 'Federal', 'Universitária', 'Filantrópica', 'Particular',
]
const TIPOS_ASSISTENCIA: TipoAssistencia[] = ['Ambulatorial', 'Internação']

// Phone mask — strips non-digits, applies (XX) XXXXX-XXXX
function applyPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 7) return `(${digits.slice(0,2)}) ${digits.slice(2)}`
  return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`
}

export const VistoriaPage: React.FC = () => {
  const {
    form, setField,
    drafts, draftsOpen, openDrafts, closeDrafts, restoreDraft, removeDraft,
    clearForm, submitForm,
    retrySend, pending, removePending,
    networkStatus, toast,
  } = useVistoriaForm()

  const [dateOpen, setDateOpen] = React.useState(false)

  return (
    <IonPage>
      {/* ── Header ── */}
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Vistoria Técnica</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={openDrafts} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <IonIcon icon={documentTextOutline} style={{ fontSize: 20, color: '#fff' }} />
              {drafts.length > 0 && (
                <IonBadge color="warning" style={{ fontSize: 11, padding: '2px 6px', borderRadius: 10 }}>
                  {drafts.length}
                </IonBadge>
              )}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <StatusBar status={networkStatus} />

      <IonContent>

        {/* ══════════════════════════════════════
            1. Dados da Unidade
        ══════════════════════════════════════ */}
        <IonListHeader><IonLabel>Dados da Unidade</IonLabel></IonListHeader>

        <IonList inset>
          <IonItem>
            <IonLabel position="stacked">Nome da Unidade *</IonLabel>
            <IonInput
              value={form.nomeUnidade}
              placeholder="Ex.: Hospital das Clínicas"
              onIonInput={(e) => setField('nomeUnidade', e.detail.value ?? '')}
              clearInput
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Diretor Técnico *</IonLabel>
            <IonInput
              value={form.diretor}
              placeholder="Nome completo"
              onIonInput={(e) => setField('diretor', e.detail.value ?? '')}
              clearInput
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Telefone</IonLabel>
            <IonInput
              value={form.telefone}
              type="tel"
              inputmode="numeric"
              placeholder="(XX) XXXXX-XXXX"
              maxlength={15}
              onIonInput={(e) => {
                // Always re-apply mask from raw digits so backspace works fluidly
                const raw = e.detail.value ?? ''
                setField('telefone', applyPhoneMask(raw))
              }}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">E-mail</IonLabel>
            <IonInput
              value={form.email}
              type="email"
              placeholder="contato@unidade.gov.br"
              onIonInput={(e) => setField('email', e.detail.value ?? '')}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Endereço</IonLabel>
            <IonInput
              value={form.endereco}
              placeholder="Rua, número, bairro"
              onIonInput={(e) => setField('endereco', e.detail.value ?? '')}
            />
          </IonItem>

          <LocalidadeSelect
            uf={form.uf}
            municipio={form.municipio}
            onUfChange={(v) => setField('uf', v)}
            onMunicipioChange={(v) => setField('municipio', v)}
          />

          <IonItem>
            <IonLabel position="stacked">CEP</IonLabel>
            <IonInput
              value={form.cep}
              placeholder="00000-000"
              maxlength={9}
              inputmode="numeric"
              onIonInput={(e) => {
                const digits = (e.detail.value ?? '').replace(/\D/g, '').slice(0, 8)
                const masked = digits.length > 5 ? digits.slice(0,5) + '-' + digits.slice(5) : digits
                setField('cep', masked)
              }}
            />
          </IonItem>
        </IonList>

        {/* ══════════════════════════════════════
            2. Tipo de Unidade (seleção única)
        ══════════════════════════════════════ */}
        <IonListHeader><IonLabel>Tipo de Unidade</IonLabel></IonListHeader>

        <IonList inset>
          <IonRadioGroup
            value={form.tipoUnidade[0] ?? ''}
            onIonChange={(e) => setField('tipoUnidade', e.detail.value ? [e.detail.value as TipoUnidade] : [])}
          >
            {TIPOS_UNIDADE.map((tipo) => (
              <IonItem key={tipo}>
                <IonRadio value={tipo}>{tipo}</IonRadio>
              </IonItem>
            ))}
          </IonRadioGroup>
        </IonList>

        {/* ══════════════════════════════════════
            3. Tipo de Assistência (seleção única)
        ══════════════════════════════════════ */}
        <IonListHeader><IonLabel>Tipo de Assistência</IonLabel></IonListHeader>

        <IonList inset>
          <IonRadioGroup
            value={form.tipoAssistencia[0] ?? ''}
            onIonChange={(e) => setField('tipoAssistencia', e.detail.value ? [e.detail.value as TipoAssistencia] : [])}
          >
            {TIPOS_ASSISTENCIA.map((tipo) => (
              <IonItem key={tipo}>
                <IonRadio value={tipo}>{tipo}</IonRadio>
              </IonItem>
            ))}
          </IonRadioGroup>
        </IonList>

        {/* ══════════════════════════════════════
            4. Dados da Vistoria
        ══════════════════════════════════════ */}
        <IonListHeader><IonLabel>Dados da Vistoria</IonLabel></IonListHeader>

        <IonList inset>
          <IonItem>
            <IonLabel position="stacked">Data da Vistoria *</IonLabel>
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 8 }}>
              <IonInput
                value={form.dataVistoriaDisplay ?? ''}
                placeholder="DD/MM/AAAA"
                inputmode="numeric"
                maxlength={10}
                style={{ flex: 1 }}
                onIonInput={(e) => {
                  const raw = (e.detail.value ?? '').replace(/\D/g, '').slice(0, 8)
                  let masked = raw
                  if (raw.length > 2) masked = raw.slice(0,2) + '/' + raw.slice(2)
                  if (raw.length > 4) masked = raw.slice(0,2) + '/' + raw.slice(2,4) + '/' + raw.slice(4)
                  setField('dataVistoriaDisplay', masked)
                  if (raw.length === 8) {
                    const iso = `${raw.slice(4)}-${raw.slice(2,4)}-${raw.slice(0,2)}`
                    setField('dataVistoria', iso)
                  }
                }}
              />
              <IonButton
                fill="clear"
                onClick={() => setDateOpen(true)}
                style={{ '--padding-start': '4px', '--padding-end': '4px' }}
              >
                <IonIcon icon={calendarOutline} style={{ fontSize: 22, color: 'var(--ion-color-primary)' }} />
              </IonButton>
            </div>
            <IonPopover
              isOpen={dateOpen}
              onDidDismiss={() => setDateOpen(false)}
              keepContentsMounted={false}
              style={{ '--width': '320px', '--max-height': '400px' }}
            >
              <IonDatetime
                presentation="date"
                locale="pt-BR"
                preferWheel={false}
                showDefaultButtons={false}
                value={form.dataVistoria || new Date().toISOString().split('T')[0]}
                style={{ width: '100%' }}
                onIonChange={(e) => {
                  const val = Array.isArray(e.detail.value) ? e.detail.value[0] : e.detail.value
                  if (!val) return
                  const iso = val.split('T')[0]
                  setField('dataVistoria', iso)
                  const [y, m, d] = iso.split('-')
                  setField('dataVistoriaDisplay', `${d}/${m}/${y}`)
                  setDateOpen(false)
                }}
              />
            </IonPopover>
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Entrevistado / Cargo</IonLabel>
            <IonInput
              value={form.entrevistado}
              placeholder="Nome — Cargo/Função"
              onIonInput={(e) => setField('entrevistado', e.detail.value ?? '')}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Entrevistador</IonLabel>
            <IonInput
              value={form.entrevistador}
              placeholder="Nome — Função"
              onIonInput={(e) => setField('entrevistador', e.detail.value ?? '')}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Observações</IonLabel>
            <IonTextarea
              value={form.observacoes}
              placeholder="Descreva as condições encontradas…"
              rows={4}
              onIonInput={(e) => setField('observacoes', e.detail.value ?? '')}
            />
          </IonItem>
        </IonList>

        {/* ── Botões ── */}
        <div style={{ padding: '8px 16px 16px', display: 'flex', gap: 10 }}>
          <IonButton expand="block" color="primary" onClick={submitForm} style={{ flex: 2 }}>
            Enviar
          </IonButton>
          <IonButton expand="block" fill="outline" color="medium" onClick={clearForm} style={{ flex: 1 }}>
            Novo
          </IonButton>
        </div>

        {/* ── Fila pendente ── */}
        <PendingQueue items={pending} onRemove={removePending} onRetry={retrySend} />

      </IonContent>

      <DraftsModal
        isOpen={draftsOpen}
        drafts={drafts}
        onClose={closeDrafts}
        onRestore={restoreDraft}
        onDelete={removeDraft}
      />

      <IonToast
        isOpen={!!toast}
        message={toast ?? ''}
        duration={3000}
        position="bottom"
      />
    </IonPage>
  )
}

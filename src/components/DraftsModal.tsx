import React from 'react'
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonButton,
  IonButtons,
  IonIcon,
  IonText,
} from '@ionic/react'
import { documentTextOutline, trashOutline, closeOutline } from 'ionicons/icons'
import type { DraftRecord } from '../types'

interface Props {
  isOpen: boolean
  drafts: DraftRecord[]
  onClose: () => void
  onRestore: (draft: DraftRecord) => void
  onDelete: (id: number) => void
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export const DraftsModal: React.FC<Props> = ({
  isOpen, drafts, onClose, onRestore, onDelete,
}) => (
  <IonModal isOpen={isOpen} onDidDismiss={onClose}>
    <IonHeader>
      <IonToolbar color="primary">
        <IonTitle style={{ color: '#fff' }}>Rascunhos</IonTitle>
        <IonButtons slot="end">
          <IonButton
            onClick={onClose}
            style={{
              '--color': '#fff',
              '--color-focused': '#fff',
              '--color-hover': '#fff',
            }}
          >
            <IonIcon icon={closeOutline} style={{ fontSize: 24, color: '#fff' }} />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent>
      {drafts.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '60%', gap: 12,
          color: 'var(--ion-color-medium)',
        }}>
          <IonIcon icon={documentTextOutline} style={{ fontSize: 48 }} />
          <IonText>Nenhum rascunho salvo</IonText>
        </div>
      ) : (
        <IonList inset style={{ marginTop: 16 }}>
          {drafts.map((draft) => (
            <IonItem key={draft.id}>
              <IonIcon icon={documentTextOutline} slot="start" color="primary" />
              <IonLabel>
                <h3 style={{ fontWeight: 600 }}>
                  {draft.nomeUnidade || '(sem nome)'}
                </h3>
                <IonNote style={{ fontSize: 11, color: 'var(--ion-color-medium)' }}>
                  Salvo em: {formatDate(draft.savedAt)}
                </IonNote>
              </IonLabel>
              <IonButton
                slot="end" fill="clear" color="danger"
                onClick={() => draft.id !== undefined && onDelete(draft.id)}
              >
                <IonIcon icon={trashOutline} />
              </IonButton>
              <IonButton
                slot="end" fill="solid" color="primary" size="small"
                onClick={() => onRestore(draft)}
              >
                Retomar
              </IonButton>
            </IonItem>
          ))}
        </IonList>
      )}
    </IonContent>
  </IonModal>
)

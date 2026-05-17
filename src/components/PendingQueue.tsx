import React from 'react'
import {
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonButton,
  IonListHeader,
  IonBadge,
} from '@ionic/react'
import type { PendingRecord } from '../types'

interface Props {
  items: PendingRecord[]
  onRemove: (id: number) => void
  onRetry: () => void
}

export const PendingQueue: React.FC<Props> = ({ items, onRemove, onRetry }) => {
  if (!items.length) return null

  return (
    <>
      <IonListHeader>
        <IonLabel color="warning">Fila de Envio Pendente</IonLabel>
        <IonBadge color="warning">{items.length}</IonBadge>
      </IonListHeader>

      <IonList inset>
        {items.map((item) => (
          <IonItem key={item.id}>
            <IonLabel>
              <h3>{item.nomeUnidade || '(sem nome)'}</h3>
              <IonNote>{new Date(item.queuedAt).toLocaleString('pt-BR')}</IonNote>
            </IonLabel>
            <IonBadge
              color={item.status === 'error' ? 'danger' : 'warning'}
              slot="end"
            >
              {item.status}
            </IonBadge>
            <IonButton
              slot="end"
              fill="clear"
              color="danger"
              onClick={() => item.id !== undefined && onRemove(item.id)}
            >
              Remover
            </IonButton>
          </IonItem>
        ))}
      </IonList>

      <div style={{ padding: '0 16px 16px' }}>
        <IonButton expand="block" color="primary" onClick={onRetry}>
          Tentar Enviar Pendentes
        </IonButton>
      </div>
    </>
  )
}

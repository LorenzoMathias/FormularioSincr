import React from 'react'
import type { NetworkStatus } from '../hooks/useVistoriaForm'

interface Props {
  status: NetworkStatus
}

const labels: Record<NetworkStatus, string> = {
  online:  'Online',
  offline: 'Offline',
  syncing: 'Sincronizando…',
}

const colors: Record<NetworkStatus, string> = {
  online:  'var(--ion-color-success)',
  offline: 'var(--ion-color-danger)',
  syncing: 'var(--ion-color-warning)',
}

export const StatusBar: React.FC<Props> = ({ status }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '6px 16px',
      fontSize: 12,
      background: 'var(--ion-color-light)',
      borderBottom: '1px solid var(--ion-color-light-shade)',
    }}
  >
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: colors[status],
        flexShrink: 0,
        animation: status === 'syncing' ? 'pulse 1s infinite' : undefined,
      }}
    />
    <span style={{ color: 'var(--ion-color-medium)' }}>{labels[status]}</span>
    <style>{'@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }'}</style>
  </div>
)

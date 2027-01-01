import { apiClient } from './client'

export type NotificationCategory = 'CARDS' | 'BUDGETS' | 'SAVINGS_GOALS' | 'SCHEDULED_CHARGES' | 'SAT'

/** Canales activos de una categoría de avisos; dentro de la app se ven siempre (B17). */
export interface NotificationPreference {
  category: NotificationCategory
  pushEnabled: boolean
  emailEnabled: boolean
}

export interface NotificationPreferences {
  /** Siempre trae todas las categorías, en el orden en que se muestran. */
  preferences: NotificationPreference[]
  /** Teléfonos con la app de Android registrados; con 0 el push no llega a ningún lado. */
  pushDeviceCount: number
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const { data } = await apiClient.get<NotificationPreferences>('/notifications/preferences')
  return data
}

/** Las categorías que no se manden se quedan como estaban. */
export async function updateNotificationPreferences(preferences: NotificationPreference[]): Promise<NotificationPreferences> {
  const { data } = await apiClient.put<NotificationPreferences>('/notifications/preferences', { preferences })
  return data
}

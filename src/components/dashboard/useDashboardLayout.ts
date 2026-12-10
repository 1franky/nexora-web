import { useMemo, useState } from 'react'
import { WIDGET_DEFINITIONS, type WidgetId } from './widgetDefinitions'
import { mergeWithDefaults, type LayoutEntry } from './layout'

export type WidgetLayoutEntry = LayoutEntry<WidgetId>

const STORAGE_KEY = 'nexora.dashboardWidgets'

function defaultLayout(): WidgetLayoutEntry[] {
  return WIDGET_DEFINITIONS.map((widget) => ({ id: widget.id, visible: widget.defaultVisible }))
}

/**
 * Widgets que el usuario nunca configuró (agregados en una versión posterior
 * de la app) entran en su posición por defecto — ver mergeWithDefaults.
 */
function readStoredLayout(): WidgetLayoutEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return mergeWithDefaults<WidgetId>(raw ? JSON.parse(raw) : null, defaultLayout())
  } catch {
    return defaultLayout()
  }
}

function persist(layout: WidgetLayoutEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
  } catch {
    // Se pierde la preferencia al recargar, pero la sesión actual sigue funcionando.
  }
}

/**
 * Orden y visibilidad de los widgets del dashboard (plan.md, sección 10:
 * "agregar, eliminar y reordenar widgets"), persistidos en localStorage con
 * el mismo patrón que la preferencia de tema (theme/ThemeModeContext.tsx) —
 * es una preferencia solo de este navegador, no del usuario en el backend.
 */
export function useDashboardLayout() {
  const [layout, setLayout] = useState<WidgetLayoutEntry[]>(readStoredLayout)

  const update = (next: WidgetLayoutEntry[]) => {
    setLayout(next)
    persist(next)
  }

  const toggleVisible = (id: WidgetId) => {
    update(layout.map((entry) => (entry.id === id ? { ...entry, visible: !entry.visible } : entry)))
  }

  const move = (id: WidgetId, direction: -1 | 1) => {
    const index = layout.findIndex((entry) => entry.id === id)
    const targetIndex = index + direction
    if (index < 0 || targetIndex < 0 || targetIndex >= layout.length) return
    const next = [...layout]
    ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
    update(next)
  }

  const resetToDefault = () => update(defaultLayout())

  const visibleWidgetIds = useMemo(() => layout.filter((entry) => entry.visible).map((entry) => entry.id), [layout])

  return { layout, visibleWidgetIds, toggleVisible, move, resetToDefault }
}

/**
 * The pi-ai provider and model catalog, read where the launch options are parsed.
 * @module @cortex-ai/cortex-tui/catalog
 */

import { getBuiltinModels, getBuiltinProviders } from '@earendil-works/pi-ai/providers/all'
import type { Catalog } from './llm-select.ts'

function modelsOf(provider: string) {
  return getBuiltinModels(provider as Parameters<typeof getBuiltinModels>[0])
}

/** The catalog pi-ai ships with this installation. */
export const piAiCatalog: Catalog = {
  providers: () => getBuiltinProviders(),
  firstModel: provider => modelsOf(provider)[0]?.id,
  hasModel: (provider, id) => modelsOf(provider).some(model => model.id === id),
  dominantApi(provider) {
    const counts = new Map<string, number>()
    for (const { api } of modelsOf(provider)) counts.set(api, (counts.get(api) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
  },
}

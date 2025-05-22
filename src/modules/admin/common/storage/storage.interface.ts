export const storageEngines = ['local'] as const

export type StorageEngine = typeof storageEngines[number]
export function configFileName(exportedAt: string): string {
  return `hangar-config-${exportedAt.slice(0, 10)}.json`
}

export function openExternal(url: string | undefined): void {
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

import api from './api'

export function getProductImage(image: string | null): string {
  if (!image) {
    return ''
  }

  // Manter compatibilidade com imagens externas já existentes.
  if (/^https?:\/\//i.test(image)) {
    return image
  }

  const filename = image.split('/').pop()

  if (!filename) {
    return ''
  }

  const baseURL = api.defaults.baseURL ?? 'http://localhost:8000'

  return `${baseURL}/product-images/${encodeURIComponent(filename)}`
}

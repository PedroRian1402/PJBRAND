
const productImages: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600',
  2: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600',
  3: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600',
  4: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=600',
  5: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600',
  6: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600',
  7: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600',
  8: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600',
  9: 'https://images.unsplash.com/photo-1742520660892-3f1143f6aae4?w=600',
}

export function getProductImage(id: number, image: string | null): string {
  return image || productImages[id] || ''
}

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export type CartItem = {
  id: number
  name: string
  price: number
  image: string
  quantity: number
  stock?: number
}

type CartContextType = {
  items: CartItem[]
  addToCart: (product: Omit<CartItem, 'quantity'>, quantity?: number) => void
  updateQuantity: (id: number, quantity: number) => void
  removeFromCart: (id: number) => void
  clearCart: () => void
  cartCount: number
  subtotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem('pjbrand-cart')

      return savedCart ? JSON.parse(savedCart) as CartItem[] : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('pjbrand-cart', JSON.stringify(items))
  }, [items])

  function addToCart(
    product: Omit<CartItem, 'quantity'>,
    quantity = 1,
  ) {
    if (quantity < 1) return

    if (product.stock !== undefined && product.stock <= 0) {
      return
    }

    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id,
      )

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity

        const finalQuantity =
          product.stock !== undefined
            ? Math.min(newQuantity, product.stock)
            : newQuantity

        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: finalQuantity,
              }
            : item,
        )
      }

      const finalQuantity =
        product.stock !== undefined
          ? Math.min(quantity, product.stock)
          : quantity

      return [
        ...currentItems,
        { ...product, quantity: finalQuantity },
      ]
    })
  }

  function updateQuantity(id: number, quantity: number) {
    if (quantity < 1) return

    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.id !== id) return item

        const finalQuantity =
          item.stock !== undefined
            ? Math.min(quantity, item.stock)
            : quantity

        return {
          ...item,
          quantity: finalQuantity,
        }
      }),
    )
  }

  function removeFromCart(id: number) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    )
  }

  function clearCart() {
    setItems([])
  }

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart deve ser utilizado dentro de CartProvider')
  }

  return context
}

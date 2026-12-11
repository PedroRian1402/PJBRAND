import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { useAuth } from './AuthContext'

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

type CartState = {
  storageKey: string | null
  items: CartItem[]
}

const CartContext = createContext<CartContextType | undefined>(undefined)

function getCartStorageKey(userId: number | null): string {
  return userId === null
    ? 'pjbrand-cart-guest'
    : `pjbrand-cart-user-${userId}`
}

function readCart(storageKey: string): CartItem[] {
  try {
    const savedCart = localStorage.getItem(storageKey)

    if (!savedCart) {
      return []
    }

    const parsedCart: unknown = JSON.parse(savedCart)

    return Array.isArray(parsedCart)
      ? parsedCart as CartItem[]
      : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  const storageKey = loading
    ? null
    : getCartStorageKey(user?.id ?? null)

  const [cartState, setCartState] = useState<CartState>({
    storageKey: null,
    items: [],
  })

  // Carregar apenas o carrinho correspondente à conta atual.
  const storedItems = useMemo(() => {
    return storageKey === null ? [] : readCart(storageKey)
  }, [storageKey])

  // Apresentar os dados apenas quando pertencem à conta atual.
  const items = storageKey !== null
    ? cartState.storageKey === storageKey
      ? cartState.items
      : storedItems
    : []

  // Remover a antiga chave partilhada, que não identifica a conta proprietária.
  useEffect(() => {
    try {
      localStorage.removeItem('pjbrand-cart')
    } catch {
      // O carrinho continua disponível em memória.
    }
  }, [])

  // Guardar apenas os dados associados à conta atualmente autenticada.
  useEffect(() => {
    if (
      storageKey === null ||
      cartState.storageKey !== storageKey
    ) {
      return
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(cartState.items),
      )
    } catch {
      // A aplicação continua funcional mesmo sem armazenamento disponível.
    }
  }, [storageKey, cartState])

  function updateItems(
    updater: (currentItems: CartItem[]) => CartItem[],
  ) {
    if (storageKey === null) {
      return
    }

    setCartState((currentState) => {
      const currentItems =
        currentState.storageKey === storageKey
          ? currentState.items
          : storedItems

      return {
        storageKey,
        items: updater(currentItems),
      }
    })
  }

  function addToCart(
    product: Omit<CartItem, 'quantity'>,
    quantity = 1,
  ) {
    if (quantity < 1) return

    if (product.stock !== undefined && product.stock <= 0) {
      return
    }

    updateItems((currentItems) => {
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

    updateItems((currentItems) =>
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
    updateItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    )
  }

  function clearCart() {
    updateItems(() => [])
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
    throw new Error('useCart deve ser utilizado dentro de um CartProvider')
  }

  return context
}

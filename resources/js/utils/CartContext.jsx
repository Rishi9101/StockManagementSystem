import React, { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const raw = localStorage.getItem('smsa_cart')
      return raw ? JSON.parse(raw) : []
    } catch (e) {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('smsa_cart', JSON.stringify(cartItems))
    } catch (e) {
      // ignore localStorage write failures
    }
  }, [cartItems])

  const addToCart = (product, qty = 1) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        return prev.map(i =>
          i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        )
      }
      return [...prev, { ...product, quantity: qty }]
    })
  }

  const updateQuantity = (productId, quantity) => {
    setCartItems(prev =>
      prev.map(i => (i.id === productId ? { ...i, quantity } : i))
    )
  }

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(i => i.id !== productId))
  }

  const clearCart = () => {
    setCartItems([])
  }

  const total = cartItems.reduce(
    (acc, item) => acc + (parseFloat(item.price || 0) * (item.quantity || 0)),
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        total
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}

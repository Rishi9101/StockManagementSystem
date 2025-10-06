import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../utils/CartContext'
import { api } from '../../utils/api'

function PlaceOrder() {
  const { cartItems, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePlaceOrder = async () => {
    setLoading(true)
    setError('')
    
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      }

      const response = await api.post('/orders', orderData)
      const order = response.data.order
      
      clearCart()
      navigate(`/invoice/${order.id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate('/pos/cart')
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
          
          {cartItems.map((item) => (
            <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-200">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
              </div>
              <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
          
          <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200">
            <p className="text-lg font-semibold">Total</p>
            <p className="text-2xl font-bold text-blue-600">${total.toFixed(2)}</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="flex space-x-4">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="flex-1 bg-gray-300 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-400 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handlePlaceOrder}
            disabled={loading || cartItems.length === 0}
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PlaceOrder
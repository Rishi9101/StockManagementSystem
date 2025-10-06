import React, { useState, useEffect } from 'react'
import { api } from '../../utils/api'
function Dashboard() {
  const [salesData, setSalesData] = useState(null)
  const [stockData, setStockData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [salesResponse, stockResponse] = await Promise.all([
          api.get('/admin/reports/daily-sales'),
          api.get('/admin/reports/stock-levels')
        ])
        setSalesData(salesResponse.data)
        setStockData(stockResponse.data)
      } catch (err) {
        setError('Failed to load dashboard data')
        console.error('Dashboard data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Today's Sales</h3>
          <p className="text-3xl font-bold text-blue-600">
            ${salesData?.total_sales?.toFixed(2) || '0.00'}
          </p>
          <p className="text-sm text-gray-600 mt-1">{salesData?.total_orders || 0} orders</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Products</h3>
          <p className="text-3xl font-bold text-green-600">
            {stockData?.products?.length || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">in inventory</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Low Stock Alerts</h3>
          <p className="text-3xl font-bold text-red-600">
            {stockData?.low_stock_count || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">products need restocking</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {salesData?.orders?.slice(0, 5).map((order) => (
              <div key={order.id} className="flex justify-between items-center border-b border-gray-100 pb-2">
                <div>
                  <p className="font-medium">Order #{order.id}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <p className="font-semibold">${order.total_amount}</p>
              </div>
            ))}
            {(!salesData?.orders || salesData.orders.length === 0) && (
              <p className="text-gray-500 text-center py-4">No recent orders</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Low Stock Products</h3>
          <div className="space-y-3">
            {stockData?.low_stock_products?.slice(0, 5).map((product) => (
              <div key={product.id} className="flex justify-between items-center border-b border-gray-100 pb-2">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-600">{product.category?.name}</p>
                </div>
                <p className={`font-semibold ${product.stock_quantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                  {product.stock_quantity} left
                </p>
              </div>
            ))}
            {(!stockData?.low_stock_products || stockData.low_stock_products.length === 0) && (
              <p className="text-gray-500 text-center py-4">All products are well stocked</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
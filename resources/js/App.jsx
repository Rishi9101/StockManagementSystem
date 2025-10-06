import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Auth/Login'
import Register from './components/Auth/Register'
import AdminDashboard from './components/Admin/Dashboard'
import CategoriesCRUD from './components/Admin/CategoriesCRUD'
import ProductsCRUD from './components/Admin/ProductsCRUD'
import SalesReports from './components/Admin/SalesReport' // fixed path (file is SalesReport.jsx)
import StockAlerts from './components/Admin/StockAlerts'
import SearchProducts from './components/POS/SearchProducts'
import Cart from './components/POS/Cart'
import PlaceOrder from './components/POS/PlaceOrder'
import InvoiceView from './components/InvoiceView'
import { AuthProvider, useAuth } from './utils/AuthContext'

/**
 * Simple protected route wrapper.
 * If user not authenticated, redirect to /login.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

/**
 * Admin-only route wrapper.
 */
function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function AppContent() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Routes>
        <Route path="/" element={<Navigate to="/pos" replace />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* POS / Employee */}
        <Route
          path="/pos"
          element={
            <ProtectedRoute>
              <SearchProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pos/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pos/checkout"
          element={
            <ProtectedRoute>
              <PlaceOrder />
            </ProtectedRoute>
          }
        />

        {/* Invoice */}
        <Route
          path="/invoice/:orderId"
          element={
            <ProtectedRoute>
              <InvoiceView />
            </ProtectedRoute>
          }
        />

        {/* Admin section */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <CategoriesCRUD />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <AdminRoute>
              <ProductsCRUD />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <AdminRoute>
              <SalesReports />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/stock-alerts"
          element={
            <AdminRoute>
              <StockAlerts />
            </AdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<div className="p-8">Page not found</div>} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

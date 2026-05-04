import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

import Home from '@/pages/user/Home';
import Login from '@/pages/user/Login';
import Register from '@/pages/user/Register';
import ProductList from '@/pages/user/ProductList';
import ProductDetail from '@/pages/user/ProductDetail';
import Cart from '@/pages/user/Cart';
import Checkout from '@/pages/user/Checkout';
import Profile from '@/pages/user/Profile';
import OrderHistory from '@/pages/user/OrderHistory';
import { UserLayout } from '@/components/layout/UserLayout';

import AdminDashboard from '@/pages/admin/Dashboard';
import AdminProducts from '@/pages/admin/Products';
import AdminOrders from '@/pages/admin/Orders';
import AdminUsers from '@/pages/admin/Users';
import { AdminLayout } from '@/components/layout/AdminLayout';

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-background font-sans">
        <Routes>
          {/* User Routes */}
          <Route path="/" element={<UserLayout><Home /></UserLayout>} />
          <Route path="/login" element={<UserLayout><Login /></UserLayout>} />
          <Route path="/register" element={<UserLayout><Register /></UserLayout>} />
          <Route path="/products" element={<UserLayout><ProductList /></UserLayout>} />
          <Route path="/product/:id" element={<UserLayout><ProductDetail /></UserLayout>} />
          <Route path="/cart" element={<UserLayout><Cart /></UserLayout>} />
          <Route path="/checkout" element={<UserLayout><Checkout /></UserLayout>} />
          <Route path="/profile" element={<ProtectedRoute><UserLayout><Profile /></UserLayout></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><UserLayout><OrderHistory /></UserLayout></ProtectedRoute>} />
          
          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout><AdminDashboard /></AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/products" 
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout><AdminProducts /></AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/orders" 
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout><AdminOrders /></AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout><AdminUsers /></AdminLayout>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </CartProvider>
  );
}

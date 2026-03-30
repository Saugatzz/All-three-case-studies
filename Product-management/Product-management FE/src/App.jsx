import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import Dashboard from './components/Dashboard';
import Login from './auth/Login';
import SignupPage from './auth/SignupPage';
import { useAuth } from './auth/AuthContext';
import Navbar from './components/navbar';

// Simple protected route wrapper
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"          element={<ProductCatalog />} />
        <Route path="/products"  element={<ProductCatalog />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
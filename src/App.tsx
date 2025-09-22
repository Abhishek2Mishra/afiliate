import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navigation from './components/Navigation';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import MyOrders from './pages/MyOrders';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import NotFound from "./pages/NotFound";
import AdminRedirect from './components/AdminRedirect';

const App = () => (
  <BrowserRouter>
    <div className="min-vh-100 bg-light">
      <Navigation />
      <Routes>
        <Route path="/" element={<AdminRedirect />} />
        <Route path="/products" element={
          <ProtectedRoute>
            <Products />
          </ProtectedRoute>
        } />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/orders" element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  </BrowserRouter>
);

export default App;

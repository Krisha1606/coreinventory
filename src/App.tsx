import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PasswordReset from './pages/PasswordReset';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import CreateProduct from './pages/CreateProduct';
import StockManagement from './pages/StockManagement';
import ReceiptsList from './pages/ReceiptsList';
import CreateReceipt from './pages/CreateReceipt';
import ReceiptDetails from './pages/ReceiptDetails';
import DeliveryOrdersList from './pages/DeliveryOrdersList';
import CreateDelivery from './pages/CreateDelivery';
import DeliveryOrderDetails from './pages/DeliveryOrderDetails';
import InventoryAdjustment from './pages/InventoryAdjustment';
import InternalTransfers from './pages/InternalTransfers';
import MoveHistory from './pages/MoveHistory';
import WarehouseSettings from './pages/WarehouseSettings';
import LocationManagement from './pages/LocationManagement';
import UserProfile from './pages/UserProfile';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 antialiased min-h-screen">
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/reset-otp" element={<PasswordReset />} />

            {/* Dashboard routes with shared sidebar layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/products/create" element={<CreateProduct />} />
                <Route path="/products/stock" element={<StockManagement />} />
                <Route path="/receipts" element={<ReceiptsList />} />
                <Route path="/receipts/new" element={<CreateReceipt />} />
                <Route path="/receipts/:id" element={<ReceiptDetails />} />
                <Route path="/delivery-orders" element={<DeliveryOrdersList />} />
                <Route path="/delivery-orders/new" element={<CreateDelivery />} />
                <Route path="/delivery-orders/:id" element={<DeliveryOrderDetails />} />
                <Route path="/inventory-adjustment" element={<InventoryAdjustment />} />
                <Route path="/internal-transfers" element={<InternalTransfers />} />
                <Route path="/move-history" element={<MoveHistory />} />
                <Route path="/settings/warehouse" element={<WarehouseSettings />} />
                <Route path="/settings/locations" element={<LocationManagement />} />
                <Route path="/profile" element={<UserProfile />} />
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

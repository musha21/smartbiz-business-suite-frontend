import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LandingPage from './pages/landing/LandingPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ProtectedRoute from './routes/ProtectedRoute';
import SplashScreen from './components/ui/SplashScreen';
import PrintStyles from './components/ui/PrintStyles';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import { useEnterKeyNavigation } from './hooks';

// Admin Pages
import AdminLayout from './components/layout/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import Businesses from './pages/admin/Businesses';
import AdminLogs from './pages/admin/AdminLogs';
import AdminPlans from './pages/admin/AdminPlans';
import AdminTestimonials from './pages/admin/AdminTestimonials';
import AIAnalytics from './pages/admin/AIAnalytics';
import AdminPartnerLogos from './pages/admin/AdminPartnerLogos';
import AdminFAQs from './pages/admin/AdminFAQs';
import AdminStats from './pages/admin/AdminStats';
import AdminHero from './pages/admin/AdminHero';
import AdminTrustBar from './pages/admin/AdminTrustBar';
import AdminAiSettings from './pages/admin/AdminAiSettings';

// Owner Pages
import OwnerLayout from './components/layout/owner/MainLayout';
import OwnerDashboard from './pages/owner/Dashboard';
import OwnerSubscription from './pages/owner/OwnerSubscription';
import Customers from './pages/owner/Customers';
import ArchivedCustomers from './pages/owner/ArchivedCustomers';
import WalkInCustomers from './pages/owner/WalkInCustomers';
import CustomerDetailsPage from './pages/owner/CustomerDetailsPage';
import Suppliers from './pages/owner/Suppliers';
import ArchivedSuppliers from './pages/owner/ArchivedSuppliers';
import SupplierDetailsPage from './pages/owner/SupplierDetailsPage';
import Products from './pages/owner/Products';
import Batches from './pages/owner/Batches';
import Expenses from './pages/owner/Expenses';
import AnalyticsDashboard from './pages/owner/AnalyticsDashboard';
import InvoiceListPage from './pages/invoices/InvoiceListPage';
import InvoiceCreatePage from './pages/invoices/InvoiceCreatePage';
import InvoiceDetailsPage from './pages/invoices/InvoiceDetailsPage';
import ArchivedInvoices from './pages/invoices/ArchivedInvoices';
import POSPage from './pages/invoices/POSPage';
import ProfileSetup from './pages/owner/ProfileSetup';
import ProfileEdit from './pages/owner/ProfileEdit';
import UsageLimits from './pages/owner/UsageLimits';
import Settings from './pages/owner/Settings';
import BillingHistory from './pages/owner/BillingHistory';
import PaymentSuccess from './pages/payment/PaymentSuccess';
import PaymentCancel from './pages/payment/PaymentCancel';
import TeamManagement from './pages/owner/TeamManagement';

// Procurement Pages
import PurchaseOrders from './pages/procurement/PurchaseOrders';
import PurchaseOrderDetails from './pages/procurement/PurchaseOrderDetails';

// Cash Register Pages
import { OpenRegister } from './pages/pos/OpenRegister';
import { CloseRegister } from './pages/pos/CloseRegister';
import { RegisterReport } from './pages/pos/RegisterReport';
import { RegisterReportRedirect } from './pages/pos/RegisterReportRedirect';

// Report Pages
import SalesReport from './pages/reports/SalesReport';
import ExpenseReport from './pages/reports/ExpenseReport';
import PurchaseReport from './pages/reports/PurchaseReport';
import RegisterReportPage from './pages/reports/RegisterReport';
import ProfitLossReport from './pages/reports/ProfitLossReport';
import ContactsReport from './pages/reports/ContactsReport';
import StockReport from './pages/reports/StockReport';

const queryClient = new QueryClient();

const Placeholder = ({ title }) => (
  <div className="flex items-center justify-center min-h-[400px]">
    <h1 className="text-2xl font-black italic uppercase tracking-widest text-slate-500 opacity-20">{title}</h1>
  </div>
);

const KeyboardShortcuts = ({ children }) => {
  const navigate = useNavigate();
  useKeyboardShortcuts({
    'ctrl+g': () => navigate('/dashboard'),
    'ctrl+i': () => navigate('/invoices'),
    'ctrl+p': () => navigate('/products'),
    'ctrl+e': () => navigate('/expenses'),
    'ctrl+o': () => navigate('/purchase-orders'),
  });
  return children;
};

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  useEnterKeyNavigation();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CurrencyProvider>
            {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
            <BrowserRouter>
              <PrintStyles />
              <KeyboardShortcuts>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/plans" element={<AdminPlans />} />
                    <Route path="/admin/testimonials" element={<AdminTestimonials />} />
                    <Route path="/admin/partner-logos" element={<AdminPartnerLogos />} />
                    <Route path="/admin/faqs" element={<AdminFAQs />} />
                    <Route path="/admin/stats" element={<AdminStats />} />
                    <Route path="/admin/hero" element={<AdminHero />} />
                    <Route path="/admin/integrations" element={<AdminTrustBar />} />
                    <Route path="/admin/businesses" element={<Businesses />} />
                    <Route path="/admin/usage-logs" element={<AdminLogs />} />
                    <Route path="/admin/ai-usage" element={<AIAnalytics />} />
                    <Route path="/admin/ai-settings" element={<AdminAiSettings />} />
                  </Route>
                </Route>

                {/* Owner Routes */}
                <Route element={<ProtectedRoute allowedRoles={["OWNER", "STAFF"]} />}>
                  {/* Standalone Setup Page (No Sidebar) */}
                  <Route path="/setup-profile" element={<ProfileSetup />} />
                  <Route path="/pos" element={<POSPage />} />
                  <Route path="/payment/success" element={<PaymentSuccess />} />
                  <Route path="/payment/cancel" element={<PaymentCancel />} />

                  {/* Dashboard & Other Pages (With Layout) */}
                  <Route element={<OwnerLayout />}>
                    <Route path="/dashboard" element={<OwnerDashboard />} />
                    <Route path="/profile" element={<ProfileEdit />} />
                    <Route path="/subscription" element={<OwnerSubscription />} />
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/customers/:id" element={<CustomerDetailsPage />} />
                    <Route path="/customers/archived" element={<ArchivedCustomers />} />
                    <Route path="/customers/walk-in" element={<WalkInCustomers />} />
                    <Route path="/suppliers" element={<Suppliers />} />
                    <Route path="/suppliers/:id" element={<SupplierDetailsPage />} />
                    <Route path="/suppliers/archived" element={<ArchivedSuppliers />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/batches" element={<Batches />} />
                    <Route path="/expenses" element={<Expenses />} />

                     {/* Invoice Feature */}
                     <Route path="/invoices" element={<InvoiceListPage />} />
                     <Route path="/invoices/new" element={<Navigate to="/pos" replace />} />
                     <Route path="/invoices/:id" element={<InvoiceDetailsPage />} />
                     <Route path="/invoices/archived" element={<ArchivedInvoices />} />

                    {/* Procurement Routes */}
                    <Route path="/purchase-orders" element={<PurchaseOrders />} />
                    <Route path="/purchase-orders/:id" element={<PurchaseOrderDetails />} />

                    {/* Cash Register Routes */}
                    <Route path="/pos/open" element={<OpenRegister />} />
                    <Route path="/pos/close" element={<CloseRegister />} />
                    <Route path="/pos/report" element={<RegisterReportRedirect />} />
                    <Route path="/pos/report/:sessionId" element={<RegisterReport />} />

                    <Route path="/intelligence" element={<AnalyticsDashboard />} />
                    <Route path="/usage" element={<UsageLimits />} />
                    <Route path="/billing" element={<BillingHistory />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/team" element={<TeamManagement />} />

                    {/* Report Routes */}
                    <Route path="/reports/sales" element={<SalesReport />} />
                    <Route path="/reports/expenses" element={<ExpenseReport />} />
                    <Route path="/reports/purchases" element={<PurchaseReport />} />
                    <Route path="/reports/register" element={<RegisterReportPage />} />
                    <Route path="/reports/profit-loss" element={<ProfitLossReport />} />
                    <Route path="/reports/contacts" element={<ContactsReport />} />
                    <Route path="/reports/stock" element={<StockReport />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </KeyboardShortcuts>
            </BrowserRouter>
            <ToastContainer position="top-right" autoClose={3000} />
          </CurrencyProvider>
        </AuthProvider>

      </ThemeProvider>

    </QueryClientProvider>
  );
};

export default App;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import React, { Suspense, lazy } from "react";
import { ProductGridSkeleton, ProductDetailSkeleton } from "@/components/ui/loading-fallbacks";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { PaymentProvider } from "@/contexts/PaymentContext";
import { OrderProvider } from "@/contexts/OrderContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminRoute } from "@/components/auth/AdminRoute";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminLayout } from "@/components/layout/AdminLayout";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { AdminPageSkeleton } from "@/components/admin/admin-loading-fallbacks";
import { initGA4, trackPageView } from "@/lib/analytics";
const Index = lazy(() => import("./pages/Index"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Catalogo = lazy(() => import("./pages/Catalogo"));
const Sobre = lazy(() => import("./pages/Sobre"));
const GuiaMedidas = lazy(() => import("./pages/GuiaMedidas"));
const Blog = lazy(() => import("./pages/Blog"));
const PoliticaPrivacidade = lazy(() => import("./pages/PoliticaPrivacidade"));
const TrocasDevolucoes = lazy(() => import("./pages/TrocasDevolucoes"));
const FreteEntrega = lazy(() => import("./pages/FreteEntrega"));
const Contato = lazy(() => import("./pages/Contato"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Termos = lazy(() => import("./pages/Termos"));
const Login = lazy(() => import("./pages/Login"));
const Conta = lazy(() => import("./pages/Conta"));
const Carrinho = lazy(() => import("./pages/Carrinho"));
const Checkout = lazy(() => import("./pages/Checkout"));
const PaymentTest = lazy(() => import("./pages/PaymentTest"));
const PaymentConfirmation = lazy(() => import("./pages/PaymentConfirmation"));
const CartTest = lazy(() => import("./pages/CartTest"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Admin pages (lazy)
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Produtos = lazy(() => import("./pages/admin/Produtos"));
const Pedidos = lazy(() => import("./pages/admin/Pedidos"));
const OrderManagement = lazy(() => import("./pages/admin/OrderManagement"));
const Clientes = lazy(() => import("./pages/admin/Clientes"));
const Config = lazy(() => import("./pages/admin/Config"));
const Cupons = lazy(() => import("./pages/admin/Cupons"));
const Relatorios = lazy(() => import("./pages/admin/Relatorios"));
const Frete = lazy(() => import("./pages/admin/Frete"));
const Estoque = lazy(() => import("./pages/admin/Estoque"));

// Order pages (lazy)
const OrderTracking = lazy(() => import("./pages/OrderTracking"));
const OrderHistory = lazy(() => import("./pages/OrderHistory"));

const queryClient = new QueryClient();

function AnalyticsInit() {
  const location = useLocation();
  React.useEffect(() => {
    const id = (import.meta as any).env?.VITE_GA_MEASUREMENT_ID;
    initGA4(id);
  }, []);
  React.useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <NotificationProvider>
          <OrderProvider>
            <CartProvider>
              <PaymentProvider>
                <Toaster />
                <Sonner />
            <BrowserRouter>
            <AnalyticsInit />
            <Routes>
              {/* Admin Routes */}
              <Route path="/admin/login" element={
                <ProtectedRoute requireAuth={false} redirectTo="/admin/dashboard">
                  <AdminLogin />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Suspense fallback={<AdminPageSkeleton />}><Dashboard /></Suspense>} />
                <Route path="produtos" element={<Suspense fallback={<AdminPageSkeleton />}><Produtos /></Suspense>} />
                <Route path="pedidos" element={<Suspense fallback={<AdminPageSkeleton />}><Pedidos /></Suspense>} />
                <Route path="gestao-pedidos" element={<Suspense fallback={<AdminPageSkeleton />}><OrderManagement /></Suspense>} />
                <Route path="clientes" element={<Suspense fallback={<AdminPageSkeleton />}><Clientes /></Suspense>} />
                <Route path="cupons" element={<Suspense fallback={<AdminPageSkeleton />}><Cupons /></Suspense>} />
                <Route path="relatorios" element={<Suspense fallback={<AdminPageSkeleton />}><Relatorios /></Suspense>} />
                <Route path="frete" element={<Suspense fallback={<AdminPageSkeleton />}><Frete /></Suspense>} />
                <Route path="estoque" element={<Suspense fallback={<AdminPageSkeleton />}><Estoque /></Suspense>} />
                <Route path="config" element={<Suspense fallback={<AdminPageSkeleton />}><Config /></Suspense>} />
              </Route>
              
              {/* Store Routes */}
              <Route path="/" element={
                <div className="flex flex-col min-h-screen">
                  <ErrorBoundary fallback={
                    <div className="w-full border-b bg-muted">
                      <div className="container mx-auto px-4 py-3 text-sm text-muted-foreground">
                        Não foi possível carregar o cabeçalho.
                      </div>
                    </div>
                  }>
                    <Header />
                  </ErrorBoundary>
                  <main className="flex-1">
                    <Suspense fallback={<div className="container mx-auto px-4 py-8 text-center">Carregando...</div>}>
                      <Index />
                    </Suspense>
                  </main>
                  <Footer />
                </div>
              } />
              
              <Route path="*" element={
                <div className="flex flex-col min-h-screen">
                  <ErrorBoundary fallback={
                    <div className="w-full border-b bg-muted">
                      <div className="container mx-auto px-4 py-3 text-sm text-muted-foreground">
                        Não foi possível carregar o cabeçalho.
                      </div>
                    </div>
                  }>
                    <Header />
                  </ErrorBoundary>
                  <main className="flex-1">
                    <Suspense fallback={<div className="container mx-auto px-4 py-8 text-center">Carregando...</div>}>
                      <Routes>
                        <Route
                          path="/produto/:slug"
                          element={
                            <Suspense fallback={<ProductDetailSkeleton />}>
                              <ProductDetail />
                            </Suspense>
                          }
                        />
                        <Route
                          path="/catalogo"
                          element={
                            <Suspense fallback={<ProductGridSkeleton />}>
                              <Catalogo />
                            </Suspense>
                          }
                        />
                        <Route path="/sobre" element={<Sobre />} />
                        <Route path="/guia-de-medidas" element={<GuiaMedidas />} />
                        <Route path="/blog" element={<Blog />} />
                        <Route path="/politica-de-privacidade" element={<PoliticaPrivacidade />} />
                        <Route path="/termos-de-uso" element={<Termos />} />
                        <Route path="/trocas-e-devolucoes" element={<TrocasDevolucoes />} />
                        <Route path="/frete-e-entrega" element={<FreteEntrega />} />
                        <Route path="/contato" element={<Contato />} />
                        <Route path="/faq" element={<FAQ />} />
                        <Route path="/login" element={
                          <ProtectedRoute requireAuth={false} redirectTo="/conta">
                            <Login />
                          </ProtectedRoute>
                        } />
                        <Route path="/conta" element={
                          <ProtectedRoute requireAuth={true}>
                            <Conta />
                          </ProtectedRoute>
                        } />
                        <Route path="/rastreamento" element={<OrderTracking />} />
                        <Route path="/historico-pedidos" element={
                          <ProtectedRoute requireAuth={true}>
                            <OrderHistory />
                          </ProtectedRoute>
                        } />
                        <Route path="/carrinho" element={<Carrinho />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/payment-confirmation" element={<PaymentConfirmation />} />
                        <Route path="/payment-test" element={<PaymentTest />} />
                        <Route path="/cart-test" element={<CartTest />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </main>
                  <Footer />
                </div>
              } />
            </Routes>
            </BrowserRouter>
              </PaymentProvider>
            </CartProvider>
          </OrderProvider>
        </NotificationProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

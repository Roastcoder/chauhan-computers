import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ScrollToTop } from "@/components/ScrollToTop";
import { StoreInfoBar } from "@/components/StoreInfoBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { lazy, Suspense } from "react";
import Index from "./pages/index";

const Category = lazy(() => import("./pages/category"));
const ProductDetail = lazy(() => import("./pages/productdetail"));
const Cart = lazy(() => import("./pages/cart"));
const Checkout = lazy(() => import("./pages/checkout"));
const About = lazy(() => import("./pages/about"));
const Services = lazy(() => import("./pages/services"));
const Contact = lazy(() => import("./pages/contact"));
const Blog = lazy(() => import("./pages/blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const Careers = lazy(() => import("./pages/careers"));
const Login = lazy(() => import("./pages/login"));
const NotFound = lazy(() => import("./pages/notfound"));
const AdminLayout = lazy(() => import("./pages/admin/adminlayout"));
const AdminDashboard = lazy(() => import("./pages/admin/admindashboard"));
const AdminLeads = lazy(() => import("./pages/admin/adminleads"));
const AdminOrders = lazy(() => import("./pages/admin/adminorders"));
const AdminBlogs = lazy(() => import("./pages/admin/adminblogs"));
const AdminProducts = lazy(() => import("./pages/admin/adminproducts"));
const AdminTelecallers = lazy(() => import("./pages/admin/admintelecallers"));
const AdminReports = lazy(() => import("./pages/admin/adminreports"));
const AdminSettings = lazy(() => import("./pages/admin/adminsettings"));
const AdminBanners = lazy(() => import("./pages/admin/adminbanners"));
const AdminSocialMedia = lazy(() => import("./pages/admin/adminsocialmedia"));
const AdminMessages = lazy(() => import("./pages/admin/adminmessages"));
const AdminUsers = lazy(() => import("./pages/admin/adminusers"));
const AdminWebsite = lazy(() => import("./pages/admin/adminwebsite"));
const AdminCategories = lazy(() => import("./pages/admin/admincategories"));
const AdminTestimonials = lazy(() => import("./pages/admin/admintestimonials"));
const AdminServices = lazy(() => import("./pages/admin/adminservices"));
const AdminCareers = lazy(() => import("./pages/admin/admincareers"));
const TelecallerLayout = lazy(() => import("./pages/telecaller/telecallerlayout"));
const TelecallerLeads = lazy(() => import("./pages/telecaller/telecallerleads"));
const TelecallerCalls = lazy(() => import("./pages/telecaller/telecallercalls"));
const TelecallerFollowups = lazy(() => import("./pages/telecaller/telecallerfollowups"));
const TelecallerPerformance = lazy(() => import("./pages/telecaller/telecallerperformance"));
const CustomerLayout = lazy(() => import("./pages/customer/customerlayout"));
const CustomerHome = lazy(() => import("./pages/customer/customerhome"));
const CustomerOrders = lazy(() => import("./pages/customer/customerorders"));
const CustomerProfile = lazy(() => import("./pages/customer/customerprofile"));

const queryClient = new QueryClient();

function PageLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-ink">Skip to content</a>
      <StoreInfoBar />
      <Navbar />
      <main id="main" className="flex-1"><Suspense fallback={<PageLoading />}>{children}</Suspense></main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <Suspense fallback={<PageLoading />}>
            <Routes>
              {/* Public storefront */}
              <Route path="/" element={<StorefrontLayout><Index /></StorefrontLayout>} />
              <Route path="/category/:slug" element={<StorefrontLayout><Category /></StorefrontLayout>} />
              <Route path="/product/:id" element={<StorefrontLayout><ProductDetail /></StorefrontLayout>} />
              <Route path="/cart" element={<StorefrontLayout><Cart /></StorefrontLayout>} />
              <Route path="/checkout" element={<ProtectedRoute allowedRoles={["customer", "admin", "telecaller"]}><StorefrontLayout><Checkout /></StorefrontLayout></ProtectedRoute>} />
              <Route path="/about" element={<StorefrontLayout><About /></StorefrontLayout>} />
              <Route path="/services" element={<StorefrontLayout><Services /></StorefrontLayout>} />
              <Route path="/blog" element={<StorefrontLayout><Blog /></StorefrontLayout>} />
              <Route path="/contact" element={<StorefrontLayout><Contact /></StorefrontLayout>} />
              <Route path="/careers" element={<StorefrontLayout><Careers /></StorefrontLayout>} />
              <Route path="/login" element={<Login />} />

              {/* Admin Panel */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="leads" element={<AdminLeads />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="telecallers" element={<AdminTelecallers />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="banners" element={<AdminBanners />} />
                <Route path="social" element={<AdminSocialMedia />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="website" element={<AdminWebsite />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="careers" element={<AdminCareers />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="blogs" element={<AdminBlogs />} />
              </Route>

              {/* Telecaller Panel */}
              <Route path="/telecaller" element={<ProtectedRoute allowedRoles={["telecaller"]}><TelecallerLayout /></ProtectedRoute>}>
                <Route index element={<TelecallerLeads />} />
                <Route path="calls" element={<TelecallerCalls />} />
                <Route path="followups" element={<TelecallerFollowups />} />
                <Route path="performance" element={<TelecallerPerformance />} />
              </Route>

              {/* Customer Panel */}
              <Route path="/customer" element={<ProtectedRoute allowedRoles={["customer"]}><CustomerLayout /></ProtectedRoute>}>
                <Route index element={<CustomerHome />} />
                <Route path="orders" element={<CustomerOrders />} />
                <Route path="profile" element={<CustomerProfile />} />
              </Route>

              <Route path="/blog/:slug" element={<StorefrontLayout><BlogDetail /></StorefrontLayout>} />
              <Route path="*" element={<StorefrontLayout><NotFound /></StorefrontLayout>} />
            </Routes>
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

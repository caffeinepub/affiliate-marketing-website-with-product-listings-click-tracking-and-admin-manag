import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import SiteLayout from './components/layout/SiteLayout';
import HomePage from './pages/HomePage';
import OffersPage from './pages/OffersPage';
import OfferDetailPage from './pages/OfferDetailPage';
import GuidesPage from './pages/GuidesPage';
import GuideDetailPage from './pages/GuideDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminOffersPage from './pages/admin/AdminOffersPage';
import AdminOfferEditorPage from './pages/admin/AdminOfferEditorPage';
import AdminQuickAddOfferPage from './pages/admin/AdminQuickAddOfferPage';
import AdminPostsPage from './pages/admin/AdminPostsPage';
import AdminPostEditorPage from './pages/admin/AdminPostEditorPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminRouteGuard from './components/auth/AdminRouteGuard';
import { useSeedData } from './hooks/useSeedData';

function RootComponent() {
  useSeedData();
  return <SiteLayout />;
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const offersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/offers',
  component: OffersPage,
});

const offerDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/offers/$offerId',
  component: OfferDetailPage,
});

const guidesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/guides',
  component: GuidesPage,
});

const guideDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/guides/$postId',
  component: GuideDetailPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminRouteGuard>
      <AdminDashboardPage />
    </AdminRouteGuard>
  ),
});

const adminOffersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/offers',
  component: () => (
    <AdminRouteGuard>
      <AdminOffersPage />
    </AdminRouteGuard>
  ),
});

const adminOfferEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/offers/$offerId',
  component: () => (
    <AdminRouteGuard>
      <AdminOfferEditorPage />
    </AdminRouteGuard>
  ),
});

const adminQuickAddRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/quick-add',
  component: () => (
    <AdminRouteGuard>
      <AdminQuickAddOfferPage />
    </AdminRouteGuard>
  ),
});

const adminPostsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/posts',
  component: () => (
    <AdminRouteGuard>
      <AdminPostsPage />
    </AdminRouteGuard>
  ),
});

const adminPostEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/posts/$postId',
  component: () => (
    <AdminRouteGuard>
      <AdminPostEditorPage />
    </AdminRouteGuard>
  ),
});

const adminAnalyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/analytics',
  component: () => (
    <AdminRouteGuard>
      <AdminAnalyticsPage />
    </AdminRouteGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  offersRoute,
  offerDetailRoute,
  guidesRoute,
  guideDetailRoute,
  adminRoute,
  adminOffersRoute,
  adminOfferEditorRoute,
  adminQuickAddRoute,
  adminPostsRoute,
  adminPostEditorRoute,
  adminAnalyticsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}

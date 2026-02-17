import { Link, useRouter } from '@tanstack/react-router';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import LoginButton from '../auth/LoginButton';
import { useIsAdmin } from '../../hooks/useAuthz';
import { useAdminSession } from '../../hooks/useAdminSession';

export default function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { data: isAdmin } = useIsAdmin();
  const { isAuthenticated } = useAdminSession();

  // Show login button only on admin routes
  const currentPath = router.state.location.pathname;
  const isAdminRoute = currentPath.startsWith('/admin');

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/assets/generated/site-logo.dim_512x192.png"
                alt="LootGhar Deal Logo"
                className="h-10 w-auto"
              />
              <span className="text-xl font-bold text-foreground hidden sm:inline">
                LootGhar Deal
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                Home
              </Link>
              <Link
                to="/offers"
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                Offers
              </Link>
              <Link
                to="/guides"
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                Guides
              </Link>
              {isAuthenticated && isAdmin && (
                <Link
                  to="/admin"
                  className="text-sm font-medium transition-colors hover:text-primary"
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {isAdminRoute && (
              <div className="hidden md:block">
                <LoginButton />
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4">
            <nav className="flex flex-col gap-4">
              <Link
                to="/"
                className="text-sm font-medium transition-colors hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/offers"
                className="text-sm font-medium transition-colors hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Offers
              </Link>
              <Link
                to="/guides"
                className="text-sm font-medium transition-colors hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Guides
              </Link>
              {isAuthenticated && isAdmin && (
                <Link
                  to="/admin"
                  className="text-sm font-medium transition-colors hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Admin
                </Link>
              )}
              {isAdminRoute && (
                <div className="pt-2">
                  <LoginButton />
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

import { ReactNode } from 'react';
import { useIsAdmin } from '../../hooks/useAuthz';
import { useAdminSession } from '../../hooks/useAdminSession';
import { useCheckAdminConfigured } from '../../hooks/useAdminAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';
import AdminSetupForm from './AdminSetupForm';
import AdminLoginForm from './AdminLoginForm';

interface AdminRouteGuardProps {
  children: ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const { isAuthenticated, isLoading: sessionLoading } = useAdminSession();
  const { data: adminConfigured, isLoading: configLoading } = useCheckAdminConfigured();
  const { data: isAdmin, isLoading: isAdminLoading } = useIsAdmin();

  // Show loading state while checking session and config
  if (sessionLoading || configLoading) {
    return (
      <div className="container-custom py-16">
        <div className="max-w-md mx-auto text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If no admin configured, show setup form
  if (adminConfigured === false) {
    return <AdminSetupForm />;
  }

  // If not authenticated, show login form
  if (!isAuthenticated) {
    return <AdminLoginForm />;
  }

  // Check admin permissions
  if (isAdminLoading) {
    return (
      <div className="container-custom py-16">
        <div className="max-w-md mx-auto text-center">
          <p className="text-muted-foreground">Verifying permissions...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container-custom py-16">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <ShieldAlert className="h-5 w-5" />
                Access Denied
              </CardTitle>
              <CardDescription>
                You don't have permission to access the admin dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                This area is restricted to administrators only. Please ensure you are logged in with the correct admin credentials.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

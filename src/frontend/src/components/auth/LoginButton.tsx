import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAdminLogout } from '../../hooks/useAdminAuth';
import { useAdminSession } from '../../hooks/useAdminSession';

export default function LoginButton() {
  const { isAuthenticated } = useAdminSession();
  const adminLogout = useAdminLogout();

  const handleLogout = async () => {
    try {
      await adminLogout.mutateAsync();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Button
      onClick={handleLogout}
      disabled={adminLogout.isPending}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <LogOut className="h-4 w-4" />
      {adminLogout.isPending ? 'Logging out...' : 'Logout'}
    </Button>
  );
}

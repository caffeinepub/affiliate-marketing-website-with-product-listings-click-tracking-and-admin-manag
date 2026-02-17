import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useAdminSession } from './useAdminSession';
import { hashPassword } from '../utils/passwordHash';

export function useCheckAdminConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['adminConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        // Try to call a method that requires admin - if it fails with "not initialized", no admin exists
        await actor.isCallerAdmin();
        return true;
      } catch (error: any) {
        if (error.message?.includes('not initialized') || error.message?.includes('credentials not initialized')) {
          return false;
        }
        // Admin exists but caller is not admin
        return true;
      }
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useCreateAdmin() {
  const { actor } = useActor();
  const { saveSession } = useAdminSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      const passwordHash = await hashPassword(data.password);
      await actor.createAdmin(data.email, passwordHash);
      return data.email;
    },
    onSuccess: (email) => {
      saveSession(email);
      queryClient.invalidateQueries({ queryKey: ['adminConfigured'] });
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    },
  });
}

export function useAdminLogin() {
  const { actor } = useActor();
  const { saveSession } = useAdminSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      const passwordHash = await hashPassword(data.password);
      await actor.adminLogin(data.email, passwordHash);
      return data.email;
    },
    onSuccess: (email) => {
      saveSession(email);
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    },
  });
}

export function useAdminLogout() {
  const { clearSession } = useAdminSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Just clear local session
      clearSession();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useAdminSession } from './useAdminSession';

export function useIsAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { isAuthenticated, session } = useAdminSession();

  return useQuery<boolean>({
    queryKey: ['isAdmin', session?.email],
    queryFn: async () => {
      if (!actor) return false;
      try {
        return await actor.isCallerAdmin();
      } catch (error) {
        return false;
      }
    },
    enabled: !!actor && !actorFetching && isAuthenticated,
    retry: false,
  });
}

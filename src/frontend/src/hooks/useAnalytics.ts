import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ClickEvent } from '../backend';

export function useGetClickCount(offerId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ['clickCount', offerId],
    queryFn: async () => {
      if (!actor || !offerId) return 0;
      try {
        const count = await actor.getClickCount(offerId);
        return Number(count);
      } catch (error) {
        console.error('Error fetching click count:', error);
        return 0;
      }
    },
    enabled: !!actor && !isFetching && !!offerId,
  });
}

export function useGetClickEvents(offerId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ClickEvent[]>({
    queryKey: ['clickEvents', offerId],
    queryFn: async () => {
      if (!actor || !offerId) return [];
      try {
        return await actor.getClickEvents(offerId);
      } catch (error) {
        console.error('Error fetching click events:', error);
        return [];
      }
    },
    enabled: !!actor && !isFetching && !!offerId,
  });
}

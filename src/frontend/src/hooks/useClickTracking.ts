import { useMutation } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useRecordClick() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (data: { offerId: string; referrer: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.recordClick(data.offerId, data.referrer);
    },
  });
}

export function useTrackAndNavigate() {
  const recordClick = useRecordClick();

  return async (offerId: string, affiliateUrl: string) => {
    // Always navigate, even if tracking fails
    const navigateToUrl = () => {
      window.open(affiliateUrl, '_blank', 'noopener,noreferrer');
    };

    try {
      const referrer = window.location.pathname;
      await recordClick.mutateAsync({ offerId, referrer });
    } catch (error) {
      console.error('Failed to record click:', error);
    } finally {
      navigateToUrl();
    }
  };
}

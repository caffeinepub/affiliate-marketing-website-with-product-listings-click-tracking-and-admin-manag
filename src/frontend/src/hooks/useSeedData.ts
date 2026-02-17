import { useEffect, useState } from 'react';
import { useActor } from './useActor';
import { useQueryClient } from '@tanstack/react-query';

export function useSeedData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!actor || seeded) return;

    const seedIfNeeded = async () => {
      try {
        await actor.seedData();
        setSeeded(true);
        queryClient.invalidateQueries({ queryKey: ['offers'] });
        queryClient.invalidateQueries({ queryKey: ['posts'] });
      } catch (error) {
        console.error('Seed data error:', error);
      }
    };

    seedIfNeeded();
  }, [actor, seeded, queryClient]);
}

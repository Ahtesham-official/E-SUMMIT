import React, { useSyncExternalStore } from 'react';
import TicketsPageDesktop from './TicketsPageDesktop';
import TicketsPageMobile from './TicketsPageMobile';

function useIsDesktop() {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return () => {};
      }
      const mq = window.matchMedia('(min-width: 768px)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () =>
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 768px)').matches
        : true,
    () => true
  );
}

const TicketsPage = () => {
  const isDesktop = useIsDesktop();
  return isDesktop ? <TicketsPageDesktop /> : <TicketsPageMobile />;
};

export default TicketsPage;

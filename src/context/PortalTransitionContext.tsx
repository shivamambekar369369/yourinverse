import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { URPortal } from '../types/academic';
import { sanitizeHttpUrl } from '../utils/cmsContent';
import { PortalTransitionOverlay } from '../components/PortalTransitionOverlay';

interface PortalTransitionContextValue {
  activePortal: URPortal | null;
  launchPortal: (portal: URPortal) => void;
  cancelPortal: () => void;
  handlePortalLinkClick: (
    e: React.MouseEvent<HTMLAnchorElement>,
    portal: URPortal,
    beforeLaunch?: () => void
  ) => void;
}

const PortalTransitionContext = createContext<PortalTransitionContextValue | null>(null);

export const PortalTransitionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activePortal, setActivePortal] = useState<URPortal | null>(null);

  const launchPortal = useCallback((portal: URPortal) => {
    const safeUrl = sanitizeHttpUrl(portal.url);
    if (!safeUrl || safeUrl === '#') return;
    setActivePortal({ ...portal, url: safeUrl });
  }, []);

  const cancelPortal = useCallback(() => {
    setActivePortal(null);
  }, []);

  const handlePortalLinkClick = useCallback(
    (
      e: React.MouseEvent<HTMLAnchorElement>,
      portal: URPortal,
      beforeLaunch?: () => void
    ) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const safeUrl = sanitizeHttpUrl(portal.url);
      if (!safeUrl || safeUrl === '#') return;
      e.preventDefault();
      beforeLaunch?.();
      setActivePortal({ ...portal, url: safeUrl });
    },
    []
  );

  const value = useMemo<PortalTransitionContextValue>(
    () => ({
      activePortal,
      launchPortal,
      cancelPortal,
      handlePortalLinkClick,
    }),
    [activePortal, launchPortal, cancelPortal, handlePortalLinkClick]
  );

  return (
    <PortalTransitionContext.Provider value={value}>
      {children}
      {activePortal && (
        <PortalTransitionOverlay
          portal={activePortal}
          durationMs={2400}
          onCancel={cancelPortal}
        />
      )}
    </PortalTransitionContext.Provider>
  );
};

export function usePortalTransition(): PortalTransitionContextValue {
  const ctx = useContext(PortalTransitionContext);
  if (!ctx) {
    return {
      activePortal: null,
      launchPortal: () => {},
      cancelPortal: () => {},
      handlePortalLinkClick: () => {},
    };
  }
  return ctx;
}

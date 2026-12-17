import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export const APP_VERSION_CODE = 3;
export const APP_VERSION_NAME = '2.1.0';

export interface RemoteVersionInfo {
  versionCode: number;
  versionName: string;
  apkUrl?: string;
  releaseNotes?: string;
  releaseNotesGu?: string;
  updatedAt?: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'up-to-date' | 'update-available' | 'error'>('idle');
  const [remoteVersion, setRemoteVersion] = useState<RemoteVersionInfo | null>(null);
  const updateFnRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    let updateTimer: number | undefined;
    let onVisibility: (() => void) | undefined;

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setUpdateAvailable(true);
          setUpdateStatus('update-available');
        },
        onOfflineReady() {
          setOfflineReady(true);
        },
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          registrationRef.current = registration;
          // Auto-check for new app updates every 5 minutes & when app returns to foreground
          updateTimer = window.setInterval(() => {
            registration.update().catch(() => {});
          }, 5 * 60 * 1000);

          onVisibility = () => {
            if (document.visibilityState === 'visible') {
              registration.update().catch(() => {});
            }
          };
          document.addEventListener('visibilitychange', onVisibility);
        },
      });
      updateFnRef.current = updateSW;
    } catch {
      // Safe fallback in restricted iframe environments
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (updateTimer) window.clearInterval(updateTimer);
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  const applyUpdate = async () => {
    try {
      if (registrationRef.current) {
        await registrationRef.current.update().catch(() => {});
      }
      if (updateFnRef.current) {
        await updateFnRef.current(true);
      }
    } finally {
      setUpdateAvailable(false);
      setUpdateStatus('up-to-date');
      window.location.reload();
    }
  };

  const checkForUpdates = useCallback(async () => {
    setCheckingUpdate(true);
    try {
      if (registrationRef.current) {
        await registrationRef.current.update().catch(() => {});
      }
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as RemoteVersionInfo;
        setRemoteVersion(data);
        if (data.versionCode > APP_VERSION_CODE) {
          setUpdateAvailable(true);
          setUpdateStatus('update-available');
          return 'update-available' as const;
        }
      }
      setUpdateStatus(updateAvailable ? 'update-available' : 'up-to-date');
      return updateAvailable ? ('update-available' as const) : ('up-to-date' as const);
    } catch {
      setUpdateStatus('error');
      return 'error' as const;
    } finally {
      setCheckingUpdate(false);
    }
  }, [updateAvailable]);

  return {
    appVersionCode: APP_VERSION_CODE,
    appVersionName: APP_VERSION_NAME,
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    updateAvailable,
    offlineReady,
    checkingUpdate,
    updateStatus,
    remoteVersion,
    install,
    applyUpdate,
    checkForUpdates,
    dismissOfflineReady: () => setOfflineReady(false),
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

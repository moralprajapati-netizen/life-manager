import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export const APP_VERSION_CODE = 20;
export const APP_VERSION_NAME = '2.3.6';
const PUBLIC_UPDATE_FEED = 'https://raw.githubusercontent.com/moralprajapati-netizen/life-manager-updates/main/version.json';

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
  const [isNative, setIsNative] = useState(() => Capacitor.isNativePlatform());
  const [isIOS, setIsIOS] = useState(() => typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent));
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
    let nativeUpdateTimer: number | undefined;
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
      if (Capacitor.isNativePlatform()) {
        let nativeCheckInProgress = false;
        const checkNativeRelease = async () => {
          if (nativeCheckInProgress || !navigator.onLine) return;
          nativeCheckInProgress = true;
          try {
            const response = await fetch(PUBLIC_UPDATE_FEED + '?t=' + Date.now(), {
              cache: 'no-store',
              headers: { Accept: 'application/json' },
            });
            if (!response.ok) throw new Error(`Update feed returned HTTP ${response.status}`);
            const remote = (await response.json()) as RemoteVersionInfo;
            if (!Number.isFinite(remote.versionCode) || typeof remote.versionName !== 'string') {
              throw new Error('Invalid update manifest');
            }
            setRemoteVersion(remote);
            if (remote.versionCode > APP_VERSION_CODE && remote.apkUrl) {
              setUpdateAvailable(true);
              setUpdateStatus('update-available');
            } else if (remote.versionCode > APP_VERSION_CODE) {
              setUpdateAvailable(false);
              setUpdateStatus('error');
            } else {
              setUpdateAvailable(false);
              setUpdateStatus('up-to-date');
            }
          } catch {
            if (navigator.onLine) setUpdateStatus('error');
          } finally {
            nativeCheckInProgress = false;
          }
        };
        const refreshNativeUpdate = () => {
          if (document.visibilityState === 'visible') void checkNativeRelease();
        };
        void checkNativeRelease();
        nativeUpdateTimer = window.setInterval(checkNativeRelease, 30 * 60 * 1000);
        window.addEventListener('online', checkNativeRelease);
        window.addEventListener('focus', checkNativeRelease);
        document.addEventListener('visibilitychange', refreshNativeUpdate);
        onVisibility = () => {
          document.removeEventListener('visibilitychange', refreshNativeUpdate);
          window.removeEventListener('online', checkNativeRelease);
          window.removeEventListener('focus', checkNativeRelease);
        };
      }
    } catch {
      // Safe fallback in restricted iframe environments
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (updateTimer) window.clearInterval(updateTimer);
      if (nativeUpdateTimer) window.clearInterval(nativeUpdateTimer);
      if (onVisibility) onVisibility();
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
      const versionUrl = Capacitor.isNativePlatform()
        ? `${PUBLIC_UPDATE_FEED}?t=${Date.now()}`
        : `/version.json?t=${Date.now()}`;
      const res = await fetch(versionUrl, { cache: 'no-store' });
      if (!res.ok) {
        setUpdateStatus('error');
        return 'error' as const;
      }
      const data = (await res.json()) as RemoteVersionInfo;
      setRemoteVersion(data);
      if (data.versionCode > APP_VERSION_CODE) {
        if (!data.apkUrl) {
          setUpdateStatus('error');
          return 'error' as const;
        }
        setUpdateAvailable(true);
        setUpdateStatus('update-available');
        return 'update-available' as const;
      }
      setUpdateAvailable(false);
      setUpdateStatus('up-to-date');
      return 'up-to-date' as const;
    } catch {
      setUpdateStatus('error');
      return 'error' as const;
    } finally {
      setCheckingUpdate(false);
    }
  }, []);

  const downloadApkUpdate = async () => {
    const url = remoteVersion?.apkUrl;
    if (!url) {
      setUpdateStatus('error');
      return;
    }
    if (Capacitor.isNativePlatform()) await Browser.open({ url });
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  return {
    isNative,
    downloadApkUpdate,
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

import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  WifiOff,
  X,
  Smartphone,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../utils/translations';

const FALLBACK_APP_URL = 'https://ais-pre-fmjpwsg6r6tt2kq32cfhln-631593580204.asia-northeast1.run.app';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const {
    appVersionName,
    appVersionCode,
    isNative,
    downloadApkUpdate,
    isInstallable,
    isInstalled,
    isIOS,
    checkingUpdate,
    updateStatus,
    updateAvailable,
    install,
    applyUpdate,
    checkForUpdates,
  } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  // Capacitor Android WebView runs on https://localhost; never expose that internal URL.
  const isLocalOrigin = currentOrigin.includes('localhost') || currentOrigin.includes('127.0.0.1');
  const activeAppUrl = currentOrigin.startsWith('http') && !isLocalOrigin ? currentOrigin : FALLBACK_APP_URL;

  // A native APK is already installed; never show the PWA install guide inside it.
  // Native users can check APK updates from the version status card in Settings.
  if (isNative || isInstalled) {
    return null;
  }

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(activeAppUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {}
  };

  return (
    <>
      <button
        onClick={handlePrimaryClick}
        className={`apk-btn-3d flex items-center justify-center space-x-1 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold text-xs whitespace-nowrap ${
          variant === 'full' ? 'w-full px-3.5 py-2.5 min-h-[42px]' : 'px-2 sm:px-2.5 min-h-[34px] sm:min-h-[36px]'
        }`}
        title={
          language === 'gu'
            ? `મોબાઇલમાં Auto-Update App (v${appVersionName}) ઇન્સ્ટોલ કરો`
            : `Install Auto-Update Mobile App (v${appVersionName})`
        }
      >
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 stroke-[2.2]" />
        ) : (
          <Download className="w-3.5 h-3.5 stroke-[2.3]" />
        )}
        <span>
          {variant === 'full' ? (
            language === 'gu' ? (
              `મોબાઇલ એપ ઇન્સ્ટોલ (v${appVersionName})`
            ) : (
              `Install Auto-Update App (v${appVersionName})`
            )
          ) : language === 'gu' ? (
            <>
              <span className="sm:hidden">ઇન્સ્ટોલ</span>
              <span className="hidden sm:inline">એપ ઇન્સ્ટોલ</span>
            </>
          ) : (
            <>
              <span className="sm:hidden">Install</span>
              <span className="hidden sm:inline">Install App</span>
            </>
          )}
        </span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-3xl bg-white p-4 sm:p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 apk-icon-3d text-white flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">
                    {isIOS
                      ? language === 'gu'
                        ? 'iPhone / iPad પર ઇન્સ્ટોલ કરો'
                        : 'Install on iPhone / iPad'
                      : language === 'gu'
                        ? 'Auto-Update Mobile App (APK)'
                        : 'Auto-Update Mobile App (APK)'}
                  </h3>
                  <p className="text-[11px] font-semibold text-emerald-700">
                    {updateAvailable
                      ? (language === 'gu' ? `નવું અપડેટ ઉપલબ્ધ · v${appVersionName}` : `Update available · v${appVersionName}`)
                      : isNative
                        ? (language === 'gu' ? `વર્ઝન v${appVersionName} · APK અપડેટ લિંક જરૂરી` : `Version v${appVersionName} · APK update link required`)
                        : (language === 'gu' ? `વર્ઝન v${appVersionName} (Build ${appVersionCode}) · PWA અપડેટ` : `Version v${appVersionName} (Build ${appVersionCode}) · PWA updates`)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-xs text-stone-700 leading-relaxed space-y-1.5">
                {language === 'gu' ? (
                  <>
                    <p>1. Safari માં નીચેનું <strong>Share</strong> બટન દબાવો.</p>
                    <p>2. નીચે સ્ક્રોલ કરી <strong>Add to Home Screen</strong> પસંદ કરો.</p>
                    <p>3. હોમ સ્ક્રીન પર 3D આઇકન સાથે Auto-Update એપ આવી જશે.</p>
                  </>
                ) : (
                  <>
                    <p>1. Tap the <strong>Share</strong> button in Safari toolbar.</p>
                    <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
                    <p>3. Launch directly from your home screen with automatic updates.</p>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 leading-relaxed space-y-1.5">
                  {language === 'gu' ? (
                    <>
                      <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Android Chrome માં સીધી Auto-Update એપ ઇન્સ્ટોલ કરો:</span>
                      </p>
                      <p>1. નીચેની લિંક તમારા મોબાઇલના <strong>Google Chrome</strong> માં ખોલો.</p>
                      <p>2. ઉપર જમણે <strong>⋮ મેનુ &gt; Install app / Add to Home screen</strong> દબાવો.</p>
                      <p>3. વેબ એપના નવા ફેરફારો Service Worker દ્વારા અપડેટ થશે. Android APK માટે અલગ જાહેર APK લિંક અને ઇન્સ્ટોલ મંજૂરી જરૂરી છે.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Install directly in Android Chrome (WebAPK):</span>
                      </p>
                      <p>1. Open the app URL below in <strong>Google Chrome</strong> on your phone.</p>
                      <p>2. Tap <strong>⋮ Menu &gt; Install app</strong> (or Add to Home screen).</p>
                      <p>3. Web app changes update through the service worker. Native APK updates require a public APK link and user installation approval.</p>
                    </>
                  )}
                </div>

                {activeAppUrl ? (
                  <div className="flex items-center gap-2 rounded-xl bg-stone-100 border border-stone-200 px-3 py-2">
                    <span className="text-[11px] font-mono text-stone-700 truncate flex-1">{activeAppUrl}</span>
                    <button onClick={handleCopyUrl} className="apk-btn-3d px-2.5 py-1.5 rounded-lg bg-stone-900 text-white text-[11px] font-bold flex items-center gap-1 shrink-0">
                      {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-relaxed text-amber-900">
                    {language === 'gu' ? 'આ ડિવાઇસ માટે જાહેર એપ લિંક સેટ નથી. localhost લિંક શેર કરી શકાતી નથી.' : 'No public app URL is configured for this device. A localhost address cannot be shared.'}
                  </div>
                )}

                {!isNative && <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 leading-relaxed space-y-1">
                  {language === 'gu' ? (
                    <>
                      <p className="font-bold text-amber-900">જો pwabuilder.com થી .APK ફાઇલ બનાવવી હોય તો:</p>
                      <p>1. પહેલા AI Studio માં ઉપર <strong>Share / Deploy App</strong> કરો જેથી પબ્લિક લિંક લાઇવ થાય (અથવા નહીંતર &ldquo;Manifest not found&rdquo; આવશે).</p>
                      <p>2. પછી તે પબ્લિક લિંક <strong>pwabuilder.com</strong> માં પેસ્ટ કરી <strong>Android &gt; Generate</strong> વડે .APK ડાઉનલોડ કરો.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-bold text-amber-900">Want a .APK via pwabuilder.com?</p>
                      <p>1. First click <strong>Share / Deploy App</strong> in AI Studio so the public URL is live (private dev URLs cannot be read by PWABuilder).</p>
                      <p>2. Paste that public URL into <strong>pwabuilder.com</strong> &gt; <strong>Android &gt; Generate</strong> to download your .APK.</p>
                    </>
                  )}
                </div>}
              </div>
            )}

            {/* Live Version Check Row */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
              <div className="text-[11px] text-stone-600 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {updateAvailable
                    ? language === 'gu'
                      ? 'નવું અપડેટ ઉપલબ્ધ છે!'
                      : 'New update ready!'
                    : updateStatus === 'up-to-date'
                      ? language === 'gu'
                        ? `લેટેસ્ટ વર્ઝન v${appVersionName} ચાલુ છે`
                        : `Up to date (v${appVersionName})`
                      : updateStatus === 'error'
                        ? language === 'gu'
                          ? 'અપડેટ ફીડ ઉપલબ્ધ નથી; APK ઓટો-અપડેટ ચાલુ નથી'
                          : 'Update feed unavailable; APK auto-update is not active'
                        : language === 'gu'
                          ? `વર્ઝન v${appVersionName} — અપડેટ ચકાસો`
                          : `Version v${appVersionName} — check for updates`}
                </span>
              </div>

              {updateAvailable ? (
                <button
                  onClick={isNative ? downloadApkUpdate : applyUpdate}
                  className="apk-btn-3d px-3 py-1.5 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-xs font-bold"
                >
                  {language === 'gu' ? (isNative ? 'APK ડાઉનલોડ કરો' : 'અપડેટ કરો') : (isNative ? 'Download APK' : 'Update Now')}
                </button>
              ) : (
                <button
                  onClick={checkForUpdates}
                  disabled={checkingUpdate}
                  className="apk-tile-3d px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                  <span>{language === 'gu' ? 'અપડેટ ચકાસો' : 'Check Update'}</span>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowGuideModal(false)}
              className="apk-btn-3d w-full py-2.5 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-xs font-bold"
            >
              {language === 'gu' ? 'બંધ કરો' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const AppVersionStatusCard: React.FC<{ language: Language }> = ({ language }) => {
  const {
    appVersionName,
    appVersionCode,
    isNative,
    downloadApkUpdate,
    checkingUpdate,
    updateStatus,
    updateAvailable,
    applyUpdate,
    checkForUpdates,
  } = usePWAInstall();

  return (
    <div className="rounded-2xl bg-stone-50 border border-stone-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs font-bold text-stone-800 truncate">
          {language === 'gu'
            ? `${isNative ? 'એપ વર્ઝન' : 'PWA Auto-Update'} v${appVersionName} (Build ${appVersionCode})`
            : `${isNative ? 'App Version' : 'PWA Auto-Update'} v${appVersionName} (Build ${appVersionCode})`}
        </p>
        <p className="text-[11px] text-stone-500 truncate">
          {updateAvailable
            ? language === 'gu'
              ? 'નવું અપડેટ ઇન્સ્ટોલ કરવા માટે તૈયાર છે'
              : 'New version downloaded & ready'
            : updateStatus === 'up-to-date'
              ? language === 'gu'
                ? 'તમારી એપ લેટેસ્ટ વર્ઝન પર છે ✓'
                : 'Your app is on the latest version ✓'
              : updateStatus === 'error'
                ? language === 'gu'
                  ? 'અપડેટ ફીડ ઉપલબ્ધ નથી; APK માટે જાહેર ડાઉનલોડ લિંક જરૂરી છે'
                  : 'Update feed unavailable; a public APK download link is required'
                : isNative
                  ? language === 'gu'
                    ? 'APK અપડેટ માટે જાહેર ડાઉનલોડ લિંક અને ઇન્સ્ટોલ મંજૂરી જરૂરી છે'
                    : 'APK updates need a public download link and install confirmation'
                  : language === 'gu'
                    ? 'PWA અપડેટ ઉપલબ્ધ થાય ત્યારે ચકાસે છે'
                    : 'Checks for PWA updates automatically'}
        </p>
      </div>
      {updateAvailable ? (
        <button
          onClick={isNative ? downloadApkUpdate : applyUpdate}
          className="apk-btn-3d px-3 py-1.5 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-[11px] font-bold shrink-0"
        >
          {language === 'gu' ? (isNative ? 'APK મેળવો' : 'અપડેટ કરો') : (isNative ? 'Get APK' : 'Update')}
        </button>
      ) : (
        <button
          onClick={checkForUpdates}
          disabled={checkingUpdate}
          className="apk-tile-3d px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 text-[11px] font-bold flex items-center gap-1 shrink-0"
        >
          <RefreshCw className={`w-3 h-3 ${checkingUpdate ? 'animate-spin' : ''}`} />
          <span>{language === 'gu' ? 'ચકાસો' : 'Check'}</span>
        </button>
      )}
    </div>
  );
};

export const OfflineIndicator: React.FC<{ language: Language }> = ({ language }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-24 md:bottom-4 left-3 z-50 flex items-center gap-2 rounded-2xl bg-amber-600 px-3 py-2 text-xs font-bold text-white shadow-lg border border-amber-400/50 max-w-[calc(100vw-1.5rem)]">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">
        {language === 'gu'
          ? 'ઓફલાઇન મોડ — સેવ કરેલો ડેટા ચાલુ છે'
          : 'Offline Mode — Cached data active'}
      </span>
    </div>
  );
};

export const AutoUpdateBanner: React.FC<{ language: Language }> = ({ language }) => {
  const { updateAvailable, isNative, downloadApkUpdate, applyUpdate } = usePWAInstall();

  if (!updateAvailable) return null;

  return (
    <div className="fixed top-[126px] sm:top-16 right-3 left-3 sm:left-auto z-50 flex items-center justify-between gap-2.5 rounded-2xl bg-stone-900 text-white px-3.5 py-2.5 shadow-2xl border border-orange-500/40 animate-in fade-in">
      <div className="flex items-center gap-2 min-w-0">
        <RefreshCw className="w-4 h-4 text-orange-400 animate-spin shrink-0" />
        <span className="text-xs font-semibold truncate">
          {language === 'gu' ? 'નવું વર્ઝન તૈયાર છે!' : 'New app update ready!'}
        </span>
      </div>
      <button
        onClick={isNative ? downloadApkUpdate : applyUpdate}
        className="apk-btn-3d px-2.5 py-1 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-[11px] font-bold shrink-0"
      >
        {language === 'gu' ? (isNative ? 'APK ડાઉનલોડ કરો' : 'અપડેટ કરો') : (isNative ? 'Download APK' : 'Update')}
      </button>
    </div>
  );
};

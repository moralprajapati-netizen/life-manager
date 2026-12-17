import React, { useState } from 'react';
import { X, Download, Code2, FileCode2, Copy, Check, RefreshCw, Smartphone } from 'lucide-react';
import { ANDROID_FILES, generateAndroidStudioZip } from '../utils/androidProjectExport';
import { Language, TRANSLATIONS } from '../utils/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface AndroidStudioCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const AndroidStudioCodeModal: React.FC<AndroidStudioCodeModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeFile = ANDROID_FILES[selectedFileIndex] || ANDROID_FILES[0];

  const handleDownloadZip = async () => {
    try {
      setIsGenerating(true);
      const blob = await generateAndroidStudioZip();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'LifeManager-AutoUpdate-APK-Project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-6 animate-in fade-in">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col safe-bottom">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-stone-900 via-indigo-950 to-stone-900 text-white flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 apk-icon-3d flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-sm sm:text-base">
                {language === 'gu'
                  ? 'Auto-Update Android APK & Kotlin પ્રોજેક્ટ'
                  : 'Auto-Update Android APK & Kotlin Project'}
              </h2>
              <p className="text-[11px] text-stone-300">
                {ANDROID_FILES.length} files · Gujarati Maas Calendar · AppUpdateManager.kt · GitHub Auto-Build
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownloadZip}
              disabled={isGenerating}
              className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-orange-500 to-amber-600 text-white text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? '...' : t.downloadZip}</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-stone-300">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Instant Auto-Updating Mobile WebAPK Banner */}
        <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 apk-icon-3d text-white flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="text-xs text-emerald-950">
              <p className="font-bold flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {language === 'gu'
                    ? 'મોબાઇલ પર સીધી Auto-Update એપ (WebAPK) ઇન્સ્ટોલ કરો'
                    : 'Direct Auto-Update Mobile App (WebAPK)'}
                </span>
              </p>
              <p className="text-[11px] text-emerald-800">
                {language === 'gu'
                  ? 'Android Chrome માં “Install App / Add to Home Screen” કરવાથી નવા ફેરફારો આપમેળે અપડેટ થશે, અથવા GitHub Actions (.ZIP) થી સીધી .APK ફાઇલ બનાવો.'
                  : 'Install via Chrome “Install App / Add to Home Screen” for automatic silent updates, or build the native .APK automatically via GitHub Actions in the .ZIP.'}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <PWAInstallButton language={language} variant="compact" />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col sm:flex-row overflow-hidden">
          <div className="w-full sm:w-64 border-b sm:border-b-0 sm:border-r border-gray-200 bg-gray-50 overflow-y-auto max-h-48 sm:max-h-none p-2 space-y-1">
            {ANDROID_FILES.map((file, idx) => (
              <button
                key={file.path}
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center space-x-2 transition ${
                  idx === selectedFileIndex
                    ? 'apk-btn-3d bg-gradient-to-b from-orange-500 to-amber-600 text-white font-bold'
                    : 'text-gray-700 hover:bg-gray-200/70'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>

          <div className="flex-1 flex flex-col overflow-hidden bg-stone-950 text-stone-100">
            <div className="px-4 py-2.5 bg-stone-900 border-b border-stone-800 flex items-center justify-between text-xs">
              <span className="font-mono text-stone-300 truncate">{activeFile.path}</span>
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-xs font-mono leading-relaxed text-stone-200">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { isRunningInIframe } from '../utils/dateHelpers';

interface PWAInstallButtonProps {
  onInstalled?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onInstalled,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onInstalled?.();
      }
      return;
    }
    setShowGuide(true);
  };

  const inIframe = isRunningInIframe();

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-xs shadow-sm active:scale-95 transition whitespace-nowrap shrink-0"
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-900/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl border border-emerald-200 p-5 sm:p-6 pb-safe text-slate-900">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Install Mobile App
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add to your Home Screen for offline use
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inIframe && (
              <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 leading-relaxed">
                <strong>Note:</strong> You are viewing inside an embedded preview.
                Open your deployed app URL directly in Chrome or Safari to install it
                to your Home Screen.
              </div>
            )}

            {isIOS ? (
              <div className="mt-4 space-y-2.5 text-sm text-slate-700">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                      <Share className="w-3.5 h-3.5 inline" /> Share
                    </span>{' '}
                    button in Safari&apos;s toolbar.
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    Scroll down and tap <strong>Add to Home Screen</strong>, then tap{' '}
                    <strong>Add</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5 text-sm text-slate-700">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    Open your browser menu{' '}
                    <span className="inline-flex items-center font-bold text-slate-900">
                      <MoreVertical className="w-3.5 h-3.5 inline" />
                    </span>{' '}
                    in the top-right corner of Chrome or Edge.
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    Tap <strong>Install app</strong> or{' '}
                    <strong>Add to Home screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

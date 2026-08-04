import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Layers,
  PictureInPicture,
  Download,
  Share2,
  CheckCircle2,
  RotateCcw,
  Plus,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { formatDuration } from '../utils/formatters';

interface WidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  elapsedMs: number;
  onReset: () => void;
  onToggleFloatingWidget: () => void;
  isFloatingActive: boolean;
  deferredPrompt: any; // BeforeInstallPromptEvent
  onInstallPwa: () => void;
}

export const WidgetModal: React.FC<WidgetModalProps> = ({
  isOpen,
  onClose,
  elapsedMs,
  onReset,
  onToggleFloatingWidget,
  isFloatingActive,
  deferredPrompt,
  onInstallPwa,
}) => {
  const [widgetSize, setWidgetSize] = useState<'2x2' | '4x2' | 'lockscreen'>('4x2');
  const [activeTab, setActiveTab] = useState<'pip' | 'pwa' | 'preview'>('pip');

  if (!isOpen) return null;

  const formattedTime = formatDuration(elapsedMs);
  const compactTime = formatDuration(elapsedMs);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative my-8 animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          id="close-widget-modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Mobile Home Screen Widget
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Keep your timer and reset log accessible from anywhere
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-2xl my-5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('pip')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'pip'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <PictureInPicture className="w-3.5 h-3.5" />
            <span>Floating Widget</span>
          </button>

          <button
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'pwa'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Add to Home Screen</span>
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Widget Styles</span>
          </button>
        </div>

        {/* TAB 1: Floating Overlay / Picture-in-Picture */}
        {activeTab === 'pip' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-200">
                    Always-On Floating Widget
                  </h4>
                  <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 mt-1 leading-relaxed">
                    Spawns a compact draggable floating timer widget directly over your mobile screen or active apps. Tap <strong>RESET</strong> at any time to record interval gaps instantly.
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 bg-zinc-50 dark:bg-zinc-800/40 text-center">
              <div className="text-xs text-zinc-500 mb-2 font-medium">Widget Live Preview</div>
              <div className="inline-flex flex-col items-center p-3 rounded-2xl bg-zinc-900 text-white shadow-lg border border-indigo-500/40 w-52 mx-auto">
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">
                  Interval Timer
                </div>
                <div className="font-mono font-bold text-xl mb-2 text-zinc-100">
                  {compactTime}
                </div>
                <button
                  onClick={onReset}
                  className="w-full py-1.5 px-3 bg-indigo-600 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>RESET & LOG</span>
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                onToggleFloatingWidget();
                onClose();
              }}
              className={`w-full py-3.5 px-4 font-bold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isFloatingActive
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25'
              }`}
              id="toggle-floating-widget-btn"
            >
              <PictureInPicture className="w-4 h-4" />
              <span>
                {isFloatingActive ? 'Hide Floating Widget' : 'Launch Floating Home Widget'}
              </span>
            </button>
          </div>
        )}

        {/* TAB 2: PWA Home Screen Installation */}
        {activeTab === 'pwa' && (
          <div className="space-y-4">
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Installing the app as a mobile PWA adds a dedicated launcher icon to your Home Screen, allowing direct full-screen access to the timer and instant reset logs.
            </p>

            {/* Android / Chrome standard prompt */}
            {deferredPrompt ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Ready for 1-Click Installation</span>
                </div>
                <button
                  onClick={onInstallPwa}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  id="install-pwa-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Add Timer Widget to Home Screen</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* iOS Safari Instructions */}
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-zinc-900 dark:text-zinc-100">
                    <Share2 className="w-4 h-4 text-indigo-500" />
                    <span>On iPhone / iPad (iOS Safari):</span>
                  </div>
                  <ol className="text-xs text-zinc-600 dark:text-zinc-300 space-y-1 pl-5 list-decimal">
                    <li>Tap the <strong>Share button</strong> in Safari menu bar.</li>
                    <li>Scroll down and tap <strong>"Add to Home Screen"</strong>.</li>
                    <li>Launch the app anytime directly from your iPhone Home Screen.</li>
                  </ol>
                </div>

                {/* Android Chrome Instructions */}
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-zinc-900 dark:text-zinc-100">
                    <Smartphone className="w-4 h-4 text-indigo-500" />
                    <span>On Android (Chrome / Edge):</span>
                  </div>
                  <ol className="text-xs text-zinc-600 dark:text-zinc-300 space-y-1 pl-5 list-decimal">
                    <li>Tap the <strong>3-dots menu (⋮)</strong> at top right.</li>
                    <li>Tap <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong>.</li>
                    <li>Confirm installation to create the widget icon on your home launcher.</li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Mobile Widget Layout Preview */}
        {activeTab === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setWidgetSize('4x2')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  widgetSize === '4x2'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Wide (4x2)
              </button>

              <button
                onClick={() => setWidgetSize('2x2')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  widgetSize === '2x2'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Square (2x2)
              </button>

              <button
                onClick={() => setWidgetSize('lockscreen')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  widgetSize === 'lockscreen'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300'
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Lockscreen
              </button>
            </div>

            {/* Widget Simulated Card */}
            <div className="bg-slate-950 p-6 rounded-3xl flex items-center justify-center shadow-inner min-h-[180px]">
              {widgetSize === '4x2' && (
                <div className="w-full max-w-xs bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-xl flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                      Interval Timer
                    </div>
                    <div className="font-mono font-bold text-2xl text-white tracking-tight my-1">
                      {formattedTime}
                    </div>
                    <div className="text-[11px] text-zinc-400">Tap reset to record difference</div>
                  </div>
                  <button
                    onClick={onReset}
                    className="p-3 bg-indigo-600 hover:bg-indigo-500 rounded-2xl text-white font-bold shadow-md active:scale-95 transition-all flex flex-col items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span className="text-[9px]">RESET</span>
                  </button>
                </div>
              )}

              {widgetSize === '2x2' && (
                <div className="w-36 h-36 bg-zinc-900 border border-zinc-800 rounded-2xl p-3 shadow-xl flex flex-col items-center justify-between text-center">
                  <div className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">
                    Timer
                  </div>
                  <div className="font-mono font-bold text-lg text-white">
                    {compactTime}
                  </div>
                  <button
                    onClick={onReset}
                    className="w-full py-1.5 bg-indigo-600 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>RESET</span>
                  </button>
                </div>
              )}

              {widgetSize === 'lockscreen' && (
                <div className="w-full max-w-xs bg-zinc-900/90 border border-zinc-800/80 rounded-2xl p-3 shadow-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono font-bold text-sm text-white">{formattedTime}</span>
                  </div>
                  <button
                    onClick={onReset}
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold text-xs flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

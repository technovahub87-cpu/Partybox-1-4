import React from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface GameTopBarProps {
  title: string;
  subtitle?: string;
  soundEnabled: boolean;
  isPaused?: boolean;
  onToggleSound: () => void;
  onTogglePause?: () => void;
  onRestart: () => void;
  onExit: () => void;
  centerHud?: React.ReactNode;
}

export const GameTopBar: React.FC<GameTopBarProps> = ({
  title,
  subtitle,
  soundEnabled,
  isPaused = false,
  onToggleSound,
  onTogglePause,
  onRestart,
  onExit,
  centerHud,
}) => {
  return (
    <header className="relative z-20 flex w-full items-center justify-between gap-2 border-b border-white/12 bg-[#0D0D14]/94 px-3 py-1.5 sm:px-5 backdrop-blur-md">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onExit}
          aria-label="Back to game lobby"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#181822] px-3 py-1 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:border-amber-400/55 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Lobby</span>
        </button>

        <div className="min-w-0">
          <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
            {title}
          </div>
          {subtitle && (
            <div className="hidden md:block text-[11px] text-slate-400 truncate">{subtitle}</div>
          )}
        </div>
      </div>

      {centerHud && <div className="flex items-center justify-center">{centerHud}</div>}

      <div className="flex items-center gap-1.5 shrink-0">
        {onTogglePause && (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume match' : 'Pause match'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-amber-400/35 bg-[#181822] px-2.5 py-1.5 text-amber-200 transition-colors hover:border-amber-400 hover:text-white cursor-pointer"
          >
            {isPaused ? (
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onRestart}
          aria-label="Restart match"
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/15 bg-[#181822] px-2.5 py-1.5 text-slate-200 transition-colors hover:border-amber-400/55 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-amber-400/25 bg-[#181822] px-2.5 py-1.5 text-slate-100 transition-colors hover:border-amber-400/60 cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};

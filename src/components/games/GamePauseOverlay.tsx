import React from 'react';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';

interface GamePauseOverlayProps {
  gameTitle: string;
  onResume: () => void;
  onRestart: () => void;
  onBackToLobby: () => void;
}

export const GamePauseOverlay: React.FC<GamePauseOverlayProps> = ({
  gameTitle,
  onResume,
  onRestart,
  onBackToLobby,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="animate-screen-enter w-full max-w-sm rounded-2xl border border-sky-400/40 bg-[#130C2A] p-6 text-center shadow-[0_24px_70px_rgba(8,4,18,0.95)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15">
          <Pause className="h-6 w-6 text-amber-300" aria-hidden="true" />
        </div>
        <div className="mt-3 text-xs font-bold uppercase tracking-wider text-sky-300">
          {gameTitle}
        </div>
        <h2
          id="pause-modal-title"
          className="mt-1 font-display text-2xl font-extrabold text-white"
        >
          Game Paused
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Take a breather or jump straight back into the action.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22C55E] to-[#10B981] px-4 py-2.5 font-display text-sm font-extrabold text-slate-950 shadow-[0_6px_22px_rgba(34,197,94,0.38)] transition-transform hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Resume Match</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-[#1A133B] px-4 py-2 text-sm font-bold text-white transition-colors hover:border-sky-400 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-sky-300" aria-hidden="true" />
            <span>Restart Match</span>
          </button>

          <button
            type="button"
            onClick={onBackToLobby}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Lobby</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Play, Trophy, Volume2, VolumeX, MonitorSmartphone } from 'lucide-react';
import { PartyBoxLogo } from './PartyBoxLogo';
import { GAMES_CATALOG, PLAYER_SLOTS, HubStats } from '../data/games';

interface MainScreenProps {
  soundEnabled: boolean;
  stats: HubStats;
  onPlay: () => void;
  onToggleSound: () => void;
  onOpenStats: () => void;
}

export const MainScreen: React.FC<MainScreenProps> = ({
  soundEnabled,
  stats,
  onPlay,
  onToggleSound,
  onOpenStats,
}) => {
  const totalWins = Object.values(stats.wins).reduce((sum, v) => sum + v, 0);
  const playableCount = GAMES_CATALOG.filter((g) => g.status === 'playable').length;

  return (
    <main className="animate-screen-enter relative z-10 flex min-h-[100dvh] w-full flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
      {/* Compact top bar */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <PartyBoxLogo size="sm" showWordmark={false} />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Party Box 1-4
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sky-400/30 bg-[#171132]/90 px-4 py-2 text-sm font-semibold text-slate-100 shadow-[0_0_16px_rgba(45,140,255,0.12)] transition-all duration-150 hover:border-sky-400/70 hover:bg-[#1E1742] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/35 bg-[#171132]/90 px-4 py-2 text-sm font-semibold text-amber-200 shadow-[0_0_16px_rgba(250,204,21,0.12)] transition-all duration-150 hover:border-amber-400/75 hover:bg-[#1E1742] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Trophies</span>
            <span className="font-mono tabular-nums text-xs text-amber-300/90">
              {totalWins}
            </span>
          </button>
        </div>
      </header>

      {/* Center Hero Stage */}
      <section className="mx-auto my-auto flex w-full max-w-3xl flex-col items-center py-6 text-center">
        <div className="animate-float-slow">
          <PartyBoxLogo size="xl" showWordmark />
        </div>

        <p className="mt-4 max-w-lg text-balance text-sm sm:text-base text-slate-300 leading-relaxed">
          One screen, up to four players. Pick your squad colors, grab a keyboard or tap your
          glowing corner pads, and jump into {playableCount} playable party mini-games.
        </p>

        {/* Player Color Identity Strip (unboxed text + color squares) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-slate-200">
          {PLAYER_SLOTS.map((slot) => (
            <div key={slot.id} className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-sm"
                style={{ backgroundColor: slot.hex, boxShadow: `0 0 12px ${slot.glowRgba}` }}
              />
              <span>
                {slot.label} {slot.colorName}
              </span>
            </div>
          ))}
        </div>

        {/* Dominant Primary PLAY CTA */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onPlay}
            className="group relative inline-flex min-h-[58px] w-full sm:w-72 items-center justify-center gap-3 rounded-2xl border border-sky-300/45 bg-gradient-to-r from-[#2D8CFF] via-[#38BDF8] to-[#6366F1] px-8 py-3.5 font-display text-2xl font-extrabold tracking-wide text-white shadow-[0_10px_40px_rgba(45,140,255,0.52)] transition-all duration-150 hover:scale-[1.03] hover:shadow-[0_14px_52px_rgba(56,189,248,0.7)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-6 w-6 fill-current transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            <span>PLAY</span>
          </button>
        </div>

        {/* Secondary Action Row */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenStats}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300/25 bg-[#15151E]/90 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-amber-400/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Trophies &amp; Stats</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#15151E]/90 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-amber-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
            <span>Audio: {soundEnabled ? 'Web Synth Active' : 'Muted'}</span>
          </button>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center sm:justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
        <div className="inline-flex items-center gap-2">
          <MonitorSmartphone className="h-4 w-4 text-sky-400/80" aria-hidden="true" />
          <span>Desktop Keyboard · Mouse · Mobile &amp; Tablet Touch Ready</span>
        </div>
        <div className="flex items-center gap-2">
          <span>{playableCount} Playable Games</span>
          <span aria-hidden="true">·</span>
          <span>1–4 Local Players</span>
        </div>
      </footer>
    </main>
  );
};

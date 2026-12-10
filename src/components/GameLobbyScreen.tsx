import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Dices,
  Lock,
  Maximize2,
  Play,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GAMES_CATALOG,
  GameCategory,
  GameId,
  GameModeId,
  HubStats,
  PLAYER_SLOTS,
  PartyGame,
  PlayerCount,
} from '../data/games';
import { GameIcon } from './GameIcons';
import { PartyBoxLogo } from './PartyBoxLogo';
import { CornerControlsDeck } from './CornerControlsDeck';
import { soundEngine } from '../utils/sound';

interface GameLobbyScreenProps {
  selectedMode: GameModeId;
  selectedPlayers: PlayerCount;
  soundEnabled: boolean;
  stats: HubStats;
  onBackToPlayers: () => void;
  onToggleSound: () => void;
  onOpenStats: () => void;
  onLaunchGame: (id: GameId) => void;
  onStartPartyRun: () => void;
  onInspectGame: (id: GameId) => void;
  onToggleBookmark: (id: GameId) => void;
}

const CATEGORIES: GameCategory[] = ['All', 'Arena', 'Action', 'Sports', 'Puzzle'];

function getModeLabel(mode: GameModeId, players: PlayerCount): string {
  switch (mode) {
    case '1p':
      return '1P vs AI';
    case '2v2':
      return '2 vs 2 Teams';
    case 'party':
      return 'Party Mode';
    default:
      return `${players}P Local`;
  }
}

export const GameLobbyScreen: React.FC<GameLobbyScreenProps> = ({
  selectedMode,
  selectedPlayers,
  soundEnabled,
  stats,
  onBackToPlayers,
  onToggleSound,
  onOpenStats,
  onLaunchGame,
  onStartPartyRun,
  onInspectGame,
  onToggleBookmark,
}) => {
  const [category, setCategory] = useState<GameCategory>('All');
  const [comingSoonToast, setComingSoonToast] = useState<PartyGame | null>(null);
  const [cornerTestOpen, setCornerTestOpen] = useState(false);
  const [rouletteActiveId, setRouletteActiveId] = useState<GameId | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const activeSlots = PLAYER_SLOTS.slice(0, selectedPlayers);
  const totalWins = Object.values(stats.wins).reduce((sum, v) => sum + v, 0);

  const visibleGames = useMemo(() => {
    if (category === 'All') return GAMES_CATALOG;
    return GAMES_CATALOG.filter((g) => g.category === category);
  }, [category]);

  const totalPlayableCount = useMemo(
    () => GAMES_CATALOG.filter((g) => g.status === 'playable').length,
    []
  );
  const playableCount = useMemo(
    () => visibleGames.filter((g) => g.status === 'playable').length,
    [visibleGames]
  );
  const upcomingCount = visibleGames.length - playableCount;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showComingSoonToast = (game: PartyGame) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setComingSoonToast(game);
    toastTimerRef.current = window.setTimeout(() => {
      setComingSoonToast(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  const handleCardClick = (game: PartyGame) => {
    if (isRolling) return;
    if (game.status === 'playable') {
      onLaunchGame(game.id);
      return;
    }
    onInspectGame(game.id);
    showComingSoonToast(game);
  };

  const handleSurprisePick = () => {
    if (isRolling || visibleGames.length === 0) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsRolling(true);
    setComingSoonToast(null);

    const playablePool = visibleGames.filter((g) => g.status === 'playable');
    const targetPool =
      playablePool.length > 0
        ? playablePool
        : GAMES_CATALOG.filter((g) => g.status === 'playable');
    const chosen = targetPool[Math.floor(Math.random() * targetPool.length)];
    const spinPool = playablePool.length > 1 ? playablePool : visibleGames;
    const totalSteps = 8;

    for (let step = 0; step < totalSteps; step++) {
      const delay = step * 90;
      const timerId = window.setTimeout(() => {
        const isLast = step === totalSteps - 1;
        const pick = isLast
          ? chosen
          : spinPool[(step * 3 + Math.floor(Math.random() * spinPool.length)) % spinPool.length];

        setRouletteActiveId(pick.id);

        if (isLast) {
          soundEngine.playSurpriseWin();
          const launchTimer = window.setTimeout(() => {
            setIsRolling(false);
            setRouletteActiveId(null);
            onLaunchGame(chosen.id);
          }, 340);
          timersRef.current.push(launchTimer);
        } else {
          soundEngine.playRouletteTick(step);
        }
      }, delay);
      timersRef.current.push(timerId);
    }
  };

  const modeBadgeLabel = getModeLabel(selectedMode, selectedPlayers);

  return (
    <div className="animate-screen-enter relative z-10 flex min-h-[100dvh] w-full flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-20 border-b border-white/12 bg-[#0D0D14]/94 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 sm:gap-3 px-3 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToPlayers}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#181822] px-3 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:border-amber-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Modes</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2">
              <PartyBoxLogo size="sm" showWordmark={false} />
              <span className="font-display text-base font-bold text-white whitespace-nowrap shrink-0">
                Party Box 1-4
              </span>
            </div>
          </div>

          {/* Active Mode & Player Roster */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-hidden">
            <span className="hidden sm:inline text-xs font-bold text-sky-300 whitespace-nowrap">
              {modeBadgeLabel}
            </span>
            {selectedMode === '2v2' ? (
              <div className="flex items-center gap-1">
                {[PLAYER_SLOTS[0], PLAYER_SLOTS[2]].map((slot) => (
                  <span
                    key={slot.id}
                    className="flex h-7 w-7 items-center justify-center rounded-full border font-display text-[11px] font-extrabold shadow-sm"
                    style={{
                      background: slot.metallicGradient,
                      borderColor: slot.metallicRim,
                      boxShadow: `0 0 10px ${slot.glowRgba}`,
                      color: slot.id === 3 ? '#090514' : '#FFFFFF',
                    }}
                  >
                    {slot.label}
                  </span>
                ))}
                <span className="px-0.5 font-display text-[10px] font-extrabold text-purple-300">
                  vs
                </span>
                {[PLAYER_SLOTS[1], PLAYER_SLOTS[3]].map((slot) => (
                  <span
                    key={slot.id}
                    className="flex h-7 w-7 items-center justify-center rounded-full border font-display text-[11px] font-extrabold shadow-sm"
                    style={{
                      background: slot.metallicGradient,
                      borderColor: slot.metallicRim,
                      boxShadow: `0 0 10px ${slot.glowRgba}`,
                      color: slot.id === 4 ? '#090514' : '#FFFFFF',
                    }}
                  >
                    {slot.label}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1">
                {activeSlots.map((slot) => (
                  <span
                    key={slot.id}
                    title={`${slot.label} (${slot.colorName} · ${slot.touchZone})`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border font-display text-[11px] font-extrabold shadow-sm"
                    style={{
                      background: slot.metallicGradient,
                      borderColor: slot.metallicRim,
                      boxShadow: `0 0 10px ${slot.glowRgba}`,
                      color: slot.id === 4 || slot.id === 3 ? '#090514' : '#FFFFFF',
                    }}
                  >
                    {slot.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#181822] px-3 py-2 text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenStats}
              aria-label="Open trophies and stats"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400/35 bg-[#181822] px-3 py-2 text-xs sm:text-sm font-semibold text-amber-200 transition-colors hover:border-amber-400/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">{totalWins}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Game Lobby Content */}
      <main className="arcade-scroll mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-6 sm:py-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Game Lobby
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              {selectedMode === '2v2'
                ? `Team Clash active (P1+P3 vs P2+P4) · ${totalPlayableCount} playable games ready!`
                : selectedMode === 'party'
                  ? `Party Mode ready · Pick any of ${totalPlayableCount} playable games or launch a 4-round cup!`
                  : `${totalPlayableCount} playable games unlocked for ${modeBadgeLabel} · Tap any card to launch!`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedMode === 'party' && (
              <button
                type="button"
                onClick={onStartPartyRun}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-purple-400/50 bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] px-4 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_22px_rgba(139,92,246,0.42)] transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Start 4-Round Party</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSurprisePick}
              disabled={isRolling}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#FF3B5C] via-[#F97316] to-[#FACC15] px-4 py-2 font-display text-xs sm:text-sm font-extrabold text-slate-950 shadow-[0_6px_24px_rgba(249,115,22,0.42)] transition-all duration-150 hover:scale-[1.03] hover:brightness-105 active:scale-[0.98] disabled:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices
                className={`h-4 w-4 ${isRolling ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isRolling ? 'Picking...' : 'Surprise Pick'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCornerTestOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/18 bg-[#181822] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400/55 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Corner Controls</span>
              <span className="sm:hidden">Pads</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter games by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-[#16161F]/95 p-1"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[38px] rounded-lg px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-300 ${
                    active
                      ? 'bg-gradient-to-r from-[#F59E0B] to-[#FACC15] text-slate-950 font-extrabold shadow-[0_2px_14px_rgba(250,204,21,0.45)]'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="text-xs font-medium text-slate-400 tabular-nums">
            {playableCount} Playable · {upcomingCount} Coming Soon
          </div>
        </div>

        {/* Strict 2-Column Side-by-Side Game Grid */}
        <section
          aria-label="Party games 2-column grid"
          className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 pb-20"
        >
          {visibleGames.map((game, idx) => {
            const isHighlighted = rouletteActiveId === game.id;
            const isPlayable = game.status === 'playable';
            const metalThemes = [
              {
                // Brushed Gold
                btnBg: 'linear-gradient(145deg, #FEF08A 0%, #FACC15 45%, #B45309 100%)',
                btnRim: '#FEF9C3',
                btnText: '#2A1802',
                btnGlow: 'rgba(250, 204, 21, 0.45)',
              },
              {
                // Polished Chrome / Silver
                btnBg: 'linear-gradient(145deg, #FFFFFF 0%, #CBD5E1 48%, #64748B 100%)',
                btnRim: '#F8FAFC',
                btnText: '#090D16',
                btnGlow: 'rgba(226, 232, 240, 0.4)',
              },
              {
                // Burnished Copper
                btnBg: 'linear-gradient(145deg, #FED7AA 0%, #FB923C 45%, #9A3412 100%)',
                btnRim: '#FFEDD5',
                btnText: '#2D1003',
                btnGlow: 'rgba(251, 146, 60, 0.44)',
              },
              {
                // Rose-Gold Bevel
                btnBg: 'linear-gradient(145deg, #FCE7F3 0%, #F472B6 48%, #9D174D 100%)',
                btnRim: '#FDF2F8',
                btnText: '#FFFFFF',
                btnGlow: 'rgba(244, 114, 182, 0.44)',
              },
            ];
            const metal = metalThemes[idx % metalThemes.length];

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handleCardClick(game)}
                style={{
                  backgroundColor: game.cardBgHex,
                  borderColor: isHighlighted
                    ? '#FACC15'
                    : isPlayable
                      ? `${game.accentHex}AA`
                      : 'rgba(255,255,255,0.16)',
                  boxShadow: isHighlighted
                    ? '0 0 0 3px #FACC15, 0 18px 44px rgba(250, 204, 21, 0.48)'
                    : isPlayable
                      ? `0 14px 32px rgba(0, 0, 0, 0.72), 0 0 22px ${game.accentHex}28, inset 0 1px 0 rgba(255,255,255,0.16)`
                      : '0 10px 24px rgba(0, 0, 0, 0.6)',
                }}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all duration-150 hover:-translate-y-1 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer ${
                  isHighlighted ? '-translate-y-1 scale-[1.02]' : ''
                }`}
              >
                {/* Custom SVG Artwork Banner with Crystal Edge Sheen */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/15">
                  <GameIcon
                    id={game.id}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05] ${
                      !isPlayable ? 'opacity-85' : ''
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/14 via-transparent to-black/30"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px]"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${game.accentHex} 50%, transparent 100%)`,
                    }}
                  />
                </div>

                {/* Raised Metallic/Embossed Game Title Plate */}
                <div
                  className="flex flex-1 flex-col justify-between gap-2.5 px-3 py-3 sm:px-4 sm:py-3.5"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(12,12,18,0.92) 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-sm sm:text-lg md:text-xl font-extrabold leading-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] transition-colors group-hover:text-amber-100">
                      {game.title}
                    </h2>
                    <span className="shrink-0 rounded-md border border-white/15 bg-black/45 px-1.5 py-0.5 font-mono text-[10px] sm:text-xs font-bold text-slate-200 tabular-nums shadow-inner">
                      {game.minPlayers}–{game.maxPlayers}P
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {isPlayable ? (
                      <span
                        style={{
                          background: metal.btnBg,
                          borderColor: metal.btnRim,
                          color: metal.btnText,
                          boxShadow: `0 4px 14px ${metal.btnGlow}, inset 0 1.5px 0 rgba(255,255,255,0.75), inset 0 -2px 0 rgba(0,0,0,0.35)`,
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-display text-[10px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 transition-transform group-hover:scale-[1.04]"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>PLAY NOW</span>
                      </span>
                    ) : (
                      <span
                        style={{
                          background:
                            'linear-gradient(145deg, #332A1E 0%, #1F1912 60%, #14100C 100%)',
                          boxShadow:
                            'inset 0 1px 0 rgba(253,224,71,0.3), inset 0 -1.5px 0 rgba(0,0,0,0.6), 0 3px 10px rgba(0,0,0,0.45)',
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 px-2.5 py-1 text-[10px] sm:text-xs font-extrabold text-amber-200 whitespace-nowrap shrink-0"
                      >
                        <Lock className="h-3 w-3 text-amber-300" aria-hidden="true" />
                        <span>Coming Soon</span>
                      </span>
                    )}

                    <span
                      className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider truncate"
                      style={{ color: game.accentHex }}
                    >
                      {game.category}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Bottom Banner Card Spanning 2 Columns */}
          <div className="col-span-2 mt-2 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-[#1A1612] via-[#221A1B] to-[#16161E] px-5 py-5 shadow-[0_16px_42px_rgba(0,0,0,0.72)]">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-300/45 bg-gradient-to-br from-amber-400/25 to-orange-500/20">
                <Sparkles className="h-6 w-6 text-amber-300" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
                  More New Games Coming Soon!
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                  {upcomingCount} more party battles are in the forge — tap any locked card to bookmark it for launch.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSurprisePick}
              disabled={isRolling}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#FF3B5C] via-[#F97316] to-[#FACC15] px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-slate-950 shadow-[0_6px_22px_rgba(249,115,22,0.4)] transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Play Random Unlocked Game</span>
            </button>
          </div>
        </section>
      </main>

      {/* Non-Blocking Coming Soon Toast */}
      {comingSoonToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2"
        >
          <div
            style={{ borderColor: `${comingSoonToast.accentHex}75` }}
            className="animate-screen-enter flex items-center justify-between gap-3 rounded-2xl border bg-[#130C2B]/96 px-4 py-3 shadow-[0_18px_46px_rgba(6,3,16,0.9)] backdrop-blur-md"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15">
                <Lock className="h-4 w-4 text-amber-300" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-extrabold text-white">
                  {comingSoonToast.title}
                </div>
                <div className="text-xs font-semibold text-amber-300">
                  Coming Soon in Next Update
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleBookmark(comingSoonToast.id)}
                aria-label="Save game for launch"
                className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  stats.bookmarkedGames.includes(comingSoonToast.id)
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:border-sky-400/50'
                }`}
              >
                {stats.bookmarkedGames.includes(comingSoonToast.id) ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setComingSoonToast(null)}
                aria-label="Dismiss notification"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {cornerTestOpen && (
        <CornerControlsDeck
          selectedPlayers={selectedPlayers}
          fullscreen
          onCloseFullscreen={() => setCornerTestOpen(false)}
        />
      )}
    </div>
  );
};

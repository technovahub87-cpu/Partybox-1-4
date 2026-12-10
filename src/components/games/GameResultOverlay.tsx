import React from 'react';
import { ArrowLeft, Crown, Dices, RotateCcw, Sparkles, Swords, Trophy } from 'lucide-react';
import { GAMES_CATALOG, PLAYER_SLOTS } from '../../data/games';
import { useGameModeContext } from './modeContext';
import { MatchResult } from './types';

interface GameResultOverlayProps {
  gameTitle: string;
  result: MatchResult;
  onPlayAgain: () => void;
  onSurpriseNext: () => void;
  onBackToLobby: () => void;
}

export const GameResultOverlay: React.FC<GameResultOverlayProps> = ({
  gameTitle,
  result,
  onPlayAgain,
  onSurpriseNext,
  onBackToLobby,
}) => {
  const { selectedMode, partyRun, onRestartPartyRun } = useGameModeContext();
  const sorted = [...result.entries].sort((a, b) => b.numericScore - a.numericScore);

  const is2v2 = selectedMode === '2v2';
  const isPartyActive = partyRun.active;
  const isPartyFinal = isPartyActive && partyRun.round >= partyRun.totalRounds;

  // Compute 2v2 Team Clash totals (Team A: P1+P3 vs Team B: P2+P4)
  const teamAEntries = result.entries.filter((e) => e.slotId === 1 || e.slotId === 3);
  const teamBEntries = result.entries.filter((e) => e.slotId === 2 || e.slotId === 4);
  const teamAScore = teamAEntries.reduce((sum, e) => sum + e.numericScore, 0);
  const teamBScore = teamBEntries.reduce((sum, e) => sum + e.numericScore, 0);
  const teamAWins = teamAEntries.some((e) => e.isWinner) && !teamBEntries.some((e) => e.isWinner)
    ? true
    : teamBEntries.some((e) => e.isWinner) && !teamAEntries.some((e) => e.isWinner)
      ? false
      : teamAScore >= teamBScore;
  const is2v2Tie =
    teamAScore === teamBScore &&
    teamAEntries.some((e) => e.isWinner) === teamBEntries.some((e) => e.isWinner);

  // Party Mode cumulative standings
  const partyStandings = PLAYER_SLOTS.map((slot) => ({
    slot,
    points: partyRun.points[slot.id] ?? 0,
  })).sort((a, b) => b.points - a.points);
  const topPartyScore = partyStandings[0]?.points ?? 0;
  const partyLeaders = partyStandings.filter((s) => s.points === topPartyScore);

  const nextPartyGameId =
    isPartyActive && !isPartyFinal ? partyRun.queue[partyRun.round] : undefined;
  const nextPartyGameTitle = nextPartyGameId
    ? GAMES_CATALOG.find((g) => g.id === nextPartyGameId)?.title ?? 'Next Game'
    : 'Next Game';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-result-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
    >
      <div className="animate-screen-enter arcade-scroll max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-400/40 bg-[#130C2A] p-5 sm:p-6 shadow-[0_24px_70px_rgba(8,4,18,0.95)]">
        {/* Winner Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-amber-300/50 bg-gradient-to-br from-amber-400/25 to-orange-500/20 shadow-[0_0_28px_rgba(250,204,21,0.3)]">
            {isPartyActive ? (
              <Sparkles className="h-6 w-6 text-amber-300" aria-hidden="true" />
            ) : is2v2 ? (
              <Swords className="h-6 w-6 text-purple-300" aria-hidden="true" />
            ) : (
              <Crown className="h-6 w-6 text-amber-300" aria-hidden="true" />
            )}
          </div>

          <div className="mt-3 text-xs font-bold uppercase tracking-wider text-sky-300 tabular-nums">
            {isPartyActive
              ? `Party Mode · Round ${partyRun.round} of ${partyRun.totalRounds} · ${gameTitle}`
              : is2v2
                ? `${gameTitle} · 2 vs 2 Team Clash`
                : `${gameTitle} · Match Complete`}
          </div>

          <h2
            id="match-result-title"
            className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white"
          >
            {isPartyFinal
              ? partyLeaders.length > 1
                ? 'Party Cup Draw!'
                : `${partyLeaders[0].slot.label} (${partyLeaders[0].slot.colorName}) Wins the Party!`
              : result.headline}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {isPartyFinal
              ? `Final standings across ${partyRun.totalRounds} party games`
              : result.subline}
          </p>
        </div>

        {/* 2 vs 2 Team Clash Banner */}
        {is2v2 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div
              className={`rounded-xl border p-3 ${
                is2v2Tie || teamAWins
                  ? 'border-purple-400/70 bg-purple-500/15 shadow-[0_0_18px_rgba(168,85,247,0.25)]'
                  : 'border-white/10 bg-[#0D0820]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-extrabold text-purple-200">
                <span>TEAM A (P1+P3)</span>
                {!is2v2Tie && teamAWins && <Trophy className="h-3.5 w-3.5 text-amber-300" />}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-white tabular-nums">
                {teamAScore} pts
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                is2v2Tie || !teamAWins
                  ? 'border-sky-400/70 bg-sky-500/15 shadow-[0_0_18px_rgba(56,189,248,0.25)]'
                  : 'border-white/10 bg-[#0D0820]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-extrabold text-sky-200">
                <span>TEAM B (P2+P4)</span>
                {!is2v2Tie && !teamAWins && <Trophy className="h-3.5 w-3.5 text-amber-300" />}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-white tabular-nums">
                {teamBScore} pts
              </div>
            </div>
          </div>
        )}

        {/* Party Mode Cumulative Cup Standings */}
        {isPartyActive && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-[#0D0820] p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-300">
              <span>Party Cup Standings</span>
              <span className="tabular-nums">
                Round {partyRun.round}/{partyRun.totalRounds}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {partyStandings.map(({ slot, points }, idx) => (
                <div
                  key={slot.id}
                  className={`flex flex-col items-center rounded-lg border px-2 py-2 ${
                    idx === 0
                      ? 'border-amber-400/55 bg-amber-500/12'
                      : 'border-white/10 bg-[#140E2E]/80'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full border font-display text-[11px] font-extrabold shadow-sm"
                    style={{
                      background: slot.metallicGradient,
                      borderColor: slot.metallicRim,
                      color: slot.id === 4 || slot.id === 3 ? '#090514' : '#FFFFFF',
                    }}
                  >
                    {slot.label}
                  </span>
                  <span className="mt-1 font-mono text-sm font-extrabold text-white tabular-nums">
                    {points}
                  </span>
                  <span className="text-[10px] text-slate-400">pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Round Scoreboard */}
        <div className="mt-4 space-y-2">
          {sorted.map((entry, idx) => (
            <div
              key={`${entry.slotId}-${entry.name}`}
              className={`flex items-center justify-between rounded-xl border px-4 py-2.5 transition-colors ${
                entry.isWinner
                  ? 'border-amber-400/55 bg-amber-500/12'
                  : 'border-white/10 bg-[#0D0820]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-slate-400 w-4">
                  #{idx + 1}
                </span>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full border font-display text-xs font-extrabold shadow-sm"
                  style={{
                    background:
                      PLAYER_SLOTS.find((s) => s.id === entry.slotId)?.metallicGradient ??
                      entry.colorHex,
                    borderColor:
                      PLAYER_SLOTS.find((s) => s.id === entry.slotId)?.metallicRim ?? '#FFFFFF',
                    color: entry.slotId === 4 || entry.slotId === 3 ? '#090514' : '#FFFFFF',
                  }}
                >
                  {entry.isAi ? 'AI' : `P${entry.slotId}`}
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <span>{entry.name}</span>
                    {entry.isWinner && (
                      <Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </div>

              <span className="font-mono text-sm sm:text-base font-bold tabular-nums text-white">
                {entry.scoreLabel}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {!isPartyFinal ? (
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2D8CFF] to-[#38BDF8] px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-[0_6px_22px_rgba(45,140,255,0.4)] transition-transform hover:brightness-110 active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestartPartyRun}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-[0_6px_22px_rgba(139,92,246,0.4)] transition-transform hover:brightness-110 active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>New Party Run</span>
            </button>
          )}

          {isPartyFinal ? (
            <button
              type="button"
              onClick={onSurpriseNext}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#FF3B5C] via-[#F97316] to-[#FACC15] px-4 py-2.5 font-display text-sm font-extrabold text-slate-950 shadow-[0_6px_22px_rgba(249,115,22,0.35)] transition-transform hover:brightness-105 active:scale-[0.98] cursor-pointer"
            >
              <Dices className="h-4 w-4" aria-hidden="true" />
              <span>Freeplay Random</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSurpriseNext}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#FF3B5C] via-[#F97316] to-[#FACC15] px-4 py-2.5 font-display text-sm font-extrabold text-slate-950 shadow-[0_6px_22px_rgba(249,115,22,0.35)] transition-transform hover:brightness-105 active:scale-[0.98] cursor-pointer"
            >
              {isPartyActive ? (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span className="truncate">Next: {nextPartyGameTitle}</span>
                </>
              ) : (
                <>
                  <Dices className="h-4 w-4" aria-hidden="true" />
                  <span>Surprise Next Game</span>
                </>
              )}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onBackToLobby}
          className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Lobby</span>
        </button>
      </div>
    </div>
  );
};

import { useState } from 'react';
import { GameConfig } from '../types/game.ts';
import { getBackgroundPreset } from '../utils/studioThemes.ts';

interface StudioBackdropLayerProps {
  config: GameConfig;
  isFever: boolean;
  isObs?: boolean;
}

export function StudioBackdropLayer({
  config,
  isFever,
  isObs = false,
}: StudioBackdropLayerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const preset = getBackgroundPreset(config.backdropPresetId);
  const customOrPresetImage =
    config.backdropPresetId === 'custom_upload'
      ? config.customBackdropUrl
      : preset.imageUrl;

  const isDarkTheme = Boolean(preset.isDark);

  const patternBg =
    preset.gridPattern === 'dots'
      ? {
          backgroundImage: isDarkTheme
            ? 'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)'
            : 'radial-gradient(rgba(15,23,42,0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }
      : preset.gridPattern === 'grid'
        ? {
            backgroundImage: isDarkTheme
              ? 'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)'
              : 'linear-gradient(rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.05) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }
        : preset.gridPattern === 'diagonal'
          ? {
              backgroundImage: isDarkTheme
                ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 18px)'
                : 'repeating-linear-gradient(45deg, rgba(15,23,42,0.035) 0, rgba(15,23,42,0.035) 1px, transparent 1px, transparent 18px)',
            }
          : undefined;

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      style={{ background: preset.bgGradient }}
    >
      {customOrPresetImage && !imgFailed && (
        <img
          src={customOrPresetImage}
          alt={preset.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover opacity-55"
        />
      )}

      <div
        className="absolute inset-0"
        style={{ backgroundColor: preset.overlayTint }}
      />

      {patternBg && <div className="absolute inset-0" style={patternBg} />}

      {/* Sparkle Particles / Ambient Studio Glow Orbs */}
      {config.sparkleParticlesEnabled && (
        <>
          <div
            className="absolute -top-24 -left-20 w-72 h-72 rounded-full blur-3xl opacity-30 animate-pulse"
            style={{ backgroundColor: config.stageAccentColor || '#FF3B5C' }}
          />
          <div className="absolute -top-20 -right-24 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl animate-pulse" />
          <div className="absolute -bottom-24 left-1/3 w-80 h-72 rounded-full bg-amber-300/20 blur-3xl" />
        </>
      )}

      {/* Fever Gold Aura Overlay */}
      {isFever && config.feverGlowOverlayEnabled && (
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-400/15 via-transparent to-rose-400/15 animate-pulse" />
      )}

      {/* OBS Studio Corner Frame Decorations */}
      {isObs && config.obsStudioFrameEnabled && (
        <>
          <div className="absolute inset-2.5 rounded-2xl border border-white/75 shadow-[inset_0_0_24px_rgba(255,255,255,0.65)]" />
          <div
            className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 rounded-tl-lg"
            style={{ borderColor: config.stageAccentColor || '#FF3B5C' }}
          />
          <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-sky-500/70 rounded-tr-lg" />
          <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-amber-500/70 rounded-bl-lg" />
          <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-emerald-500/70 rounded-br-lg" />
        </>
      )}

      {/* Floating Math Symbols */}
      {config.floatingSymbolsEnabled && (
        <>
          <span
            className={`animate-drift-math absolute top-16 left-[6%] text-5xl sm:text-6xl font-extrabold ${
              isDarkTheme ? 'text-sky-300/20' : 'text-sky-500/20'
            }`}
          >
            +
          </span>
          <span
            className={`animate-drift-math absolute top-36 right-[7%] text-5xl sm:text-6xl font-extrabold ${
              isDarkTheme ? 'text-rose-300/20' : 'text-rose-500/20'
            }`}
            style={{ animationDelay: '1.5s' }}
          >
            ×
          </span>
          <span
            className={`animate-drift-math absolute bottom-44 left-[5%] text-5xl sm:text-6xl font-extrabold ${
              isDarkTheme ? 'text-amber-300/20' : 'text-amber-500/20'
            }`}
            style={{ animationDelay: '3s' }}
          >
            ÷
          </span>
          <span
            className={`animate-drift-math absolute bottom-40 right-[8%] text-5xl sm:text-6xl font-extrabold ${
              isDarkTheme ? 'text-emerald-300/20' : 'text-emerald-500/20'
            }`}
            style={{ animationDelay: '4.5s' }}
          >
            −
          </span>
        </>
      )}
    </div>
  );
}

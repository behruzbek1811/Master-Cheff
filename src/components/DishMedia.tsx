import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { SvgArtKind } from '../types';

interface DishMediaProps {
  name: string;
  image?: string;
  svgArt?: SvgArtKind;
  aspectClass?: string;
  className?: string;
}

function BistroPlateIllustration({ kind, name }: { kind?: SvgArtKind; name: string }) {
  const paletteMap: Record<
    SvgArtKind,
    { bg: string; accent: string; secondary: string; label: string }
  > = {
    burrata: {
      bg: '#EFE7DA',
      accent: '#7A2426',
      secondary: '#4D6B4A',
      label: 'Yangi Burrata',
    },
    carpaccio: {
      bg: '#EDE4D8',
      accent: '#8B2E30',
      secondary: '#7C6240',
      label: 'Karpachcho',
    },
    duck_breast: {
      bg: '#EAE0D2',
      accent: '#6E2224',
      secondary: '#9C6B30',
      label: 'O‘rdak Magre',
    },
    sea_bass: {
      bg: '#EAE6DC',
      accent: '#9C6B30',
      secondary: '#3D5A58',
      label: 'Dengiz Sibasi',
    },
    tiramisu: {
      bg: '#EAE1D5',
      accent: '#593A27',
      secondary: '#9C6B30',
      label: 'Tiramisu',
    },
    lemonade: {
      bg: '#EBE7DC',
      accent: '#8D7B2E',
      secondary: '#446A46',
      label: 'Yuzu Limonadi',
    },
    espresso_tonic: {
      bg: '#E8E0D6',
      accent: '#3F281D',
      secondary: '#B35E2E',
      label: 'Espresso Tonik',
    },
  };

  const theme = (kind && paletteMap[kind]) || {
    bg: '#EFE8DD',
    accent: '#7A2426',
    secondary: '#9C6B30',
    label: name,
  };

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{ backgroundColor: theme.bg }}
      aria-label={name}
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        role="img"
        aria-label={name}
      >
        <defs>
          <radialGradient id={`plate-${kind || 'default'}`} cx="50%" cy="46%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="75%" stopColor="#F6F1E8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#DDD2C2" stopOpacity="0.85" />
          </radialGradient>
        </defs>

        <rect width="400" height="300" fill={theme.bg} />
        <line x1="28" y1="26" x2="372" y2="26" stroke="#1C1917" strokeOpacity="0.08" strokeWidth="1" />
        <line x1="28" y1="274" x2="372" y2="274" stroke="#1C1917" strokeOpacity="0.08" strokeWidth="1" />

        {/* Ceramic stoneware plate */}
        <circle cx="200" cy="148" r="96" fill={`url(#plate-${kind || 'default'})`} stroke="#1C1917" strokeOpacity="0.12" strokeWidth="1.5" />
        <circle cx="200" cy="148" r="72" fill="none" stroke="#1C1917" strokeOpacity="0.07" strokeWidth="1" />

        {/* Culinary botanical motif tailored per dish */}
        {kind === 'lemonade' || kind === 'espresso_tonic' ? (
          <g transform="translate(200,148)">
            <rect x="-32" y="-54" width="64" height="106" rx="10" fill="#FFFFFF" fillOpacity="0.65" stroke={theme.accent} strokeWidth="2" />
            <rect x="-26" y="-14" width="52" height="58" rx="6" fill={theme.accent} fillOpacity="0.22" />
            <circle cx="6" cy="8" r="14" fill={theme.secondary} fillOpacity="0.7" />
            <circle cx="-10" cy="24" r="10" fill={theme.accent} fillOpacity="0.45" />
            <line x1="10" y1="-64" x2="-4" y2="28" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : (
          <g transform="translate(200,148)">
            <ellipse cx="0" cy="4" rx="44" ry="26" fill={theme.accent} fillOpacity="0.82" />
            <ellipse cx="-14" cy="-6" rx="22" ry="14" fill={theme.secondary} fillOpacity="0.75" />
            <circle cx="20" cy="-12" r="9" fill="#FAF7F2" fillOpacity="0.9" />
            <circle cx="28" cy="14" r="4" fill={theme.secondary} />
            <circle cx="-30" cy="18" r="3" fill={theme.accent} fillOpacity="0.6" />
            <path d="M-38 22 Q0 38 42 16" fill="none" stroke={theme.accent} strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.55" />
          </g>
        )}

        <text
          x="200"
          y="262"
          textAnchor="middle"
          fill="#57534E"
          fontSize="11"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="2.2"
        >
          {theme.label.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

export default function DishMedia({
  name,
  image,
  svgArt,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: DishMediaProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#EFE8DD] ${aspectClass} ${className}`}
    >
      {image && !imgError ? (
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : svgArt ? (
        <BistroPlateIllustration kind={svgArt} name={name} />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F2ECE4] to-[#E5DBD0] p-6 text-center text-[#57534E]">
          <UtensilsCrossed className="h-6 w-6 opacity-60" strokeWidth={1.5} />
          <span className="font-serif text-base font-medium text-[#1C1917]">{name}</span>
        </div>
      )}
    </div>
  );
}

import type { SVGProps } from 'react';

interface HeroEmblemProps extends SVGProps<SVGSVGElement> {
  heroId: string;
}

/**
 * Emblemas vetoriais geométricos sob medida para cada Vingador.
 * Substitui emojis genéricos por iconografia consistente de grade 24x24.
 */
export function HeroEmblem({ heroId, className = 'w-4 h-4', ...props }: HeroEmblemProps) {
  const baseProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    ...props,
  };

  switch (heroId) {
    case 'peter': // Retícula geométrica de teia
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
        </svg>
      );
    case 'bruce': // Sinal de pulso gama
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M6.5 12h2.5l1.5-4.5 3 9 1.5-4.5h2.5" />
        </svg>
      );
    case 'scott': // Partícula Pym concêntrica
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)" />
        </svg>
      );
    case 'tony': // Reator Arc geométrico
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="12,17 7.5,9 16.5,9" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'steve': // Escudo concêntrico + estrela
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5.5" />
          <polygon points="12,8.4 13,10.9 15.6,11.1 13.6,12.8 14.2,15.3 12,13.9 9.8,15.3 10.4,12.8 8.4,11.1 11,10.9" />
        </svg>
      );
    case 'thor': // Raio estilizado
      return (
        <svg {...baseProps}>
          <path d="M13.5 3L6 13h5.5L10.5 21L18 11h-5.5L13.5 3z" />
        </svg>
      );
    case 'natasha': // Ampulheta geométrica da Viúva Negra
      return (
        <svg {...baseProps}>
          <polygon points="7,4 17,4 12,12 17,20 7,20 12,12" />
        </svg>
      );
    case 'strange': // Selo do Sanctum Sanctorum
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18" />
          <path d="M4.5 9c3 2 12 2 15 0" />
          <path d="M4.5 15c3-2 12-2 15 0" />
        </svg>
      );
    default:
      return (
        <svg {...baseProps}>
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
        </svg>
      );
  }
}

export function HeroBadge({
  heroId,
  colorHex,
  size = 'md',
}: {
  heroId: string;
  colorHex: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm' ? 'w-7 h-7 rounded-md' : size === 'lg' ? 'w-10 h-10 rounded-xl' : 'w-8 h-8 rounded-lg';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <span
      className={`${dims} inline-flex items-center justify-center shrink-0 border`}
      style={{
        backgroundColor: `${colorHex}14`,
        borderColor: `${colorHex}38`,
        color: colorHex,
      }}
    >
      <HeroEmblem heroId={heroId} className={iconSize} />
    </span>
  );
}

function encodeSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

export function generateStarterArtwork(options: {
  title: string;
  subtitle?: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  ink: string;
  motif: 'editorial' | 'grid' | 'arch' | 'waves' | 'frame';
}): string {
  const { title, subtitle = '', bgStart, bgEnd, accent, ink, motif } = options;
  const safeTitle = title.replace(/[<>&"]/g, '');
  const safeSub = subtitle.replace(/[<>&"]/g, '');

  let graphic = '';
  switch (motif) {
    case 'arch':
      graphic = `
        <path d="M220 460 V220 A180 180 0 0 1 580 220 V460 Z" fill="${accent}" opacity="0.16"/>
        <path d="M260 460 V235 A140 140 0 0 1 540 235 V460 Z" fill="none" stroke="${accent}" stroke-width="2" opacity="0.65"/>
        <circle cx="400" cy="210" r="64" fill="${accent}" opacity="0.28"/>
      `;
      break;
    case 'grid':
      graphic = `
        <rect x="140" y="90" width="240" height="320" rx="10" fill="${accent}" opacity="0.15"/>
        <rect x="420" y="90" width="240" height="148" rx="10" fill="${ink}" opacity="0.08"/>
        <rect x="420" y="262" width="240" height="148" rx="10" fill="${accent}" opacity="0.25"/>
      `;
      break;
    case 'waves':
      graphic = `
        <path d="M0 320 Q 200 220 400 310 T 800 290 L 800 500 L 0 500 Z" fill="${accent}" opacity="0.18"/>
        <path d="M0 370 Q 240 290 480 365 T 800 345 L 800 500 L 0 500 Z" fill="${accent}" opacity="0.28"/>
      `;
      break;
    case 'frame':
      graphic = `
        <rect x="120" y="80" width="560" height="340" rx="14" fill="none" stroke="${ink}" stroke-opacity="0.18" stroke-width="2"/>
        <rect x="160" y="120" width="220" height="260" rx="8" fill="${accent}" opacity="0.22"/>
        <line x1="420" y1="160" x2="630" y2="160" stroke="${ink}" stroke-opacity="0.28" stroke-width="8" stroke-linecap="round"/>
        <line x1="420" y1="200" x2="580" y2="200" stroke="${ink}" stroke-opacity="0.16" stroke-width="6" stroke-linecap="round"/>
        <rect x="420" y="250" width="140" height="44" rx="6" fill="${accent}" opacity="0.75"/>
      `;
      break;
    case 'editorial':
    default:
      graphic = `
        <circle cx="580" cy="140" r="110" fill="${accent}" opacity="0.18"/>
        <rect x="110" y="100" width="320" height="300" rx="12" fill="${ink}" opacity="0.06"/>
        <path d="M110 320 L270 190 L380 280 L520 150 L690 320" fill="none" stroke="${accent}" stroke-width="3" opacity="0.65"/>
      `;
      break;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgStart}"/>
          <stop offset="100%" stop-color="${bgEnd}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)"/>
      ${graphic}
      <text x="64" y="424" fill="${ink}" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="600" opacity="0.88">${safeTitle}</text>
      ${safeSub ? `<text x="64" y="454" fill="${ink}" font-family="system-ui, -apple-system, sans-serif" font-size="14" opacity="0.58">${safeSub}</text>` : ''}
    </svg>
  `;
  return encodeSvgDataUrl(svg);
}

export function generateProductArtwork(options: {
  name: string;
  category: string;
  surface: string;
  accent: string;
  ink: string;
  index: number;
}): string {
  const { name, category, surface, accent, ink, index } = options;
  const safeName = name.replace(/[<>&"]/g, '').slice(0, 28);
  const safeCat = category.replace(/[<>&"]/g, '').slice(0, 24);
  const variant = index % 3;

  const shape =
    variant === 0
      ? `<circle cx="300" cy="210" r="88" fill="${accent}" opacity="0.22"/><circle cx="300" cy="210" r="54" fill="none" stroke="${accent}" stroke-width="2.5"/>`
      : variant === 1
      ? `<rect x="215" y="125" width="170" height="170" rx="18" fill="${accent}" opacity="0.2"/><rect x="242" y="152" width="116" height="116" rx="10" fill="none" stroke="${accent}" stroke-width="2"/>`
      : `<polygon points="300,115 390,275 210,275" fill="${accent}" opacity="0.22"/><polygon points="300,145 360,255 240,255" fill="none" stroke="${accent}" stroke-width="2"/>`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="${surface}"/>
      <rect x="24" y="24" width="552" height="402" rx="12" fill="none" stroke="${ink}" stroke-opacity="0.1" stroke-width="1.5"/>
      ${shape}
      <text x="48" y="368" fill="${ink}" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600">${safeName}</text>
      <text x="48" y="394" fill="${ink}" font-family="system-ui, -apple-system, sans-serif" font-size="13" opacity="0.6">${safeCat}</text>
    </svg>
  `;
  return encodeSvgDataUrl(svg);
}

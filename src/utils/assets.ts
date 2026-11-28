import { BrandingAssets } from '../types/report';

export const DEFAULT_PUNJAB_EMBLEM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 280" width="320" height="280">
  <circle cx="160" cy="118" r="96" fill="#ffffff" stroke="#047857" stroke-width="9"/>
  <path d="M168 38 A26 26 0 1 1 138 78 A21 21 0 1 0 168 38 Z" fill="#047857"/>
  <polygon points="146,35 149,44 158,44 151,49 154,58 146,53 138,58 141,49 134,44 143,44" fill="#047857"/>
  <g fill="none" stroke="#047857" stroke-width="6.5" stroke-linecap="round">
    <path d="M74 110 Q96 98 118 110 T160 110 T202 110 T246 110"/>
    <path d="M70 126 Q94 114 118 126 T160 126 T202 126 T250 126"/>
    <path d="M72 142 Q95 130 118 142 T160 142 T202 142 T248 142"/>
    <path d="M79 158 Q100 146 121 158 T160 158 T199 158 T241 158"/>
    <path d="M92 174 Q110 163 128 174 T160 174 T192 174 T228 174"/>
  </g>
  <text x="160" y="201" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#047857">GOVT. OF PUNJAB</text>
  <g fill="none" stroke="#047857" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M158 242 C100 242 42 200 32 126"/>
    <ellipse cx="46" cy="144" rx="12" ry="5" transform="rotate(-55 46 144)" fill="#d1fae5"/>
    <ellipse cx="55" cy="170" rx="13" ry="5.5" transform="rotate(-45 55 170)" fill="#d1fae5"/>
    <ellipse cx="70" cy="194" rx="14" ry="5.5" transform="rotate(-35 70 194)" fill="#d1fae5"/>
    <ellipse cx="92" cy="215" rx="14" ry="5.5" transform="rotate(-22 92 215)" fill="#d1fae5"/>
    <ellipse cx="118" cy="230" rx="13" ry="5.5" transform="rotate(-10 118 230)" fill="#d1fae5"/>
    <path d="M162 242 C220 242 278 200 288 126"/>
    <ellipse cx="274" cy="144" rx="12" ry="5" transform="rotate(55 274 144)" fill="#d1fae5"/>
    <ellipse cx="265" cy="170" rx="13" ry="5.5" transform="rotate(45 265 170)" fill="#d1fae5"/>
    <ellipse cx="250" cy="194" rx="14" ry="5.5" transform="rotate(35 250 194)" fill="#d1fae5"/>
    <ellipse cx="228" cy="215" rx="14" ry="5.5" transform="rotate(22 228 215)" fill="#d1fae5"/>
    <ellipse cx="202" cy="230" rx="13" ry="5.5" transform="rotate(10 202 230)" fill="#d1fae5"/>
    <path d="M126 254 Q160 232 194 254" stroke-width="5"/>
    <path d="M138 240 L182 256 M182 240 L138 256" stroke-width="4"/>
  </g>
</svg>
`.trim();

export function createPortraitPlaceholderSvg(label: string): string {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="pGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ecfdf5"/>
      <stop offset="100%" stop-color="#a7f3d0"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="100" fill="url(#pGrad)"/>
  <circle cx="100" cy="76" r="34" fill="#34d399"/>
  <path d="M38 176 C48 132 152 132 162 176 Z" fill="#10b981"/>
  <text x="100" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#064e3b">${label}</text>
</svg>
  `.trim();
}

export function svgToDataUrl(svgStr: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
}

export function getLeftPortraitSrc(branding: BrandingAssets): string {
  return branding.leftPortrait || svgToDataUrl(createPortraitPlaceholderSvg('Left Portrait'));
}

export function getRightPortraitSrc(branding: BrandingAssets): string {
  return branding.rightPortrait || svgToDataUrl(createPortraitPlaceholderSvg('Right Portrait'));
}

export function getCenterEmblemSrc(branding: BrandingAssets): string {
  return branding.centerEmblem || svgToDataUrl(DEFAULT_PUNJAB_EMBLEM_SVG);
}

import { BrandingAssets } from '../types/report';

const baseUrl = import.meta.env.BASE_URL || '/';
const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

export const DEFAULT_LEFT_PORTRAIT_URL = `${normalizedBase}assets/aistudio/nawaz-sharif-pic_4ba005ac.jpg`;
export const DEFAULT_RIGHT_PORTRAIT_URL = `${normalizedBase}assets/aistudio/maryam-pic_770c3cd3.jpg`;
export const DEFAULT_CENTER_EMBLEM_URL = `${normalizedBase}assets/aistudio/punjab-logo_96e211f3.png`;

export function getLeftPortraitSrc(branding: BrandingAssets): string {
  return branding.leftPortrait || DEFAULT_LEFT_PORTRAIT_URL;
}

export function getRightPortraitSrc(branding: BrandingAssets): string {
  return branding.rightPortrait || DEFAULT_RIGHT_PORTRAIT_URL;
}

export function getCenterEmblemSrc(branding: BrandingAssets): string {
  return branding.centerEmblem || DEFAULT_CENTER_EMBLEM_URL;
}

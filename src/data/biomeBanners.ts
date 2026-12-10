import atlasZoneAutumnUrl from '../assets/images/atlas_zone_autumn_1796874980360.jpg';
import atlasZoneElectricUrl from '../assets/images/atlas_zone_electric_1796874979547.jpg';
import atlasZoneGhostUrl from '../assets/images/atlas_zone_ghost_1796874981249.jpg';
import atlasZonePsychicUrl from '../assets/images/atlas_zone_psychic_1796874980066.jpg';
import atlasZoneVolcanicUrl from '../assets/images/atlas_zone_volcanic_1796874980780.jpg';
import atlasZoneWaterUrl from '../assets/images/atlas_zone_water_1796874979655.jpg';
import hudBannerBlizzardUrl from '../assets/images/hud_banner_blizzard_1795939466525.jpg';
import hudBannerMeadowUrl from '../assets/images/hud_banner_meadow_1795939468077.jpg';
import { ElementType, HuntZoneDef } from './gameTypes';

export const BIOME_FRONT_BANNERS: Record<HuntZoneDef['biome'], string> = {
  meadow: hudBannerMeadowUrl,
  village: hudBannerBlizzardUrl,
  ice: hudBannerBlizzardUrl,
  arctic: hudBannerBlizzardUrl,
  volcanic: atlasZoneVolcanicUrl,
  water: atlasZoneWaterUrl,
  electric: atlasZoneElectricUrl,
  autumn: atlasZoneAutumnUrl,
  psychic: atlasZonePsychicUrl,
  ghost: atlasZoneGhostUrl,
};

export function resolveFrontBiomeBanner(
  biome?: HuntZoneDef['biome'],
  fallbackElement?: ElementType
): string {
  if (biome && BIOME_FRONT_BANNERS[biome]) {
    return BIOME_FRONT_BANNERS[biome];
  }
  switch (fallbackElement) {
    case 'FUEGO':
    case 'ROCA':
    case 'TIERRA':
    case 'DRAGÓN':
      return atlasZoneVolcanicUrl;
    case 'AGUA':
      return atlasZoneWaterUrl;
    case 'ELÉCTRICO':
    case 'ACERO':
      return atlasZoneElectricUrl;
    case 'HIELO':
      return hudBannerBlizzardUrl;
    case 'PSÍQUICO':
    case 'HADA':
      return atlasZonePsychicUrl;
    case 'FANTASMA':
    case 'SINIESTRO':
    case 'VENENO':
      return atlasZoneGhostUrl;
    case 'LUCHA':
      return atlasZoneAutumnUrl;
    default:
      return hudBannerMeadowUrl;
  }
}

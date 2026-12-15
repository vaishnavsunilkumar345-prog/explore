import { WonderMaterialLibrary } from './wonderTextures';
import { WonderDioramaRuntime } from './wonders/shared';
import { buildColosseum, buildTajMahal } from './wonders/tajMahalAndColosseum';
import { buildChichenItza, buildPetra } from './wonders/petraAndChichen';
import {
  buildChristRedeemer,
  buildGreatWall,
  buildMachuPicchu,
} from './wonders/machuWallAndChrist';

export type { WonderDioramaRuntime };

export function buildWonderDiorama(
  wonderId: string,
  mats: WonderMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  switch (wonderId) {
    case 'taj-mahal':
      return buildTajMahal(mats, isSoftwareGl);
    case 'colosseum':
      return buildColosseum(mats, isSoftwareGl);
    case 'petra':
      return buildPetra(mats, isSoftwareGl);
    case 'machu-picchu':
      return buildMachuPicchu(mats, isSoftwareGl);
    case 'chichen-itza':
      return buildChichenItza(mats, isSoftwareGl);
    case 'great-wall':
      return buildGreatWall(mats, isSoftwareGl);
    case 'christ-redeemer':
    default:
      return buildChristRedeemer(mats, isSoftwareGl);
  }
}

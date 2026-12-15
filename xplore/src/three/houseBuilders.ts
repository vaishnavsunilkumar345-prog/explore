import { HouseMaterialLibrary } from './houseTextures';
import { WonderDioramaRuntime } from './wonders/shared';
import {
  buildPalloza,
  buildSwissChalet,
  buildTrulliHouse,
} from './houses/alpineAndEuropeanHouses';
import {
  buildIgloo,
  buildTeepee,
  buildYurtGer,
} from './houses/polarPlainsAndSteppeHouses';
import {
  buildMinka,
  buildPalafitos,
  buildTongkonan,
  buildZuluBeehiveHut,
} from './houses/coastalSavannaAndAsiaHouses';

export function buildHouseDiorama(
  houseId: string,
  mats: HouseMaterialLibrary,
  isSoftwareGl: boolean
): WonderDioramaRuntime {
  switch (houseId) {
    case 'teepee':
      return buildTeepee(mats, isSoftwareGl);
    case 'igloo':
      return buildIgloo(mats, isSoftwareGl);
    case 'palloza':
      return buildPalloza(mats, isSoftwareGl);
    case 'swiss-chalet':
      return buildSwissChalet(mats, isSoftwareGl);
    case 'trulli':
      return buildTrulliHouse(mats, isSoftwareGl);
    case 'palafitos':
      return buildPalafitos(mats, isSoftwareGl);
    case 'zulu-hut':
      return buildZuluBeehiveHut(mats, isSoftwareGl);
    case 'yurt-ger':
      return buildYurtGer(mats, isSoftwareGl);
    case 'minka':
      return buildMinka(mats, isSoftwareGl);
    case 'tongkonan':
    default:
      return buildTongkonan(mats, isSoftwareGl);
  }
}

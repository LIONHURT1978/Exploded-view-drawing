import type { ModelSpec } from '@/src/types/exploded';
import { buildAk47Assembly } from './ak47';
import { buildAirplaneAssembly } from './airplane';
import { buildCarAssembly } from './car';
import { BuildContext, BuiltAssembly } from './helpers';
import { buildCameraAssembly, buildJetEngineAssembly, buildWatchAssembly } from './more';
import { buildParametricAssembly } from './parametric';
import { buildTankAssembly } from './tank';
import { buildTrainAssembly } from './train';
import { buildTvAssembly } from './tv';

export function buildModelAssembly(model: ModelSpec, ctx: BuildContext): BuiltAssembly {
  if (model.parametric) {
    return buildParametricAssembly(ctx, model.parametric);
  }
  switch (model.id) {
    case 'car':
      return buildCarAssembly(ctx);
    case 'airplane':
      return buildAirplaneAssembly(ctx);
    case 'train':
      return buildTrainAssembly(ctx);
    case 'television':
      return buildTvAssembly(ctx);
    case 'tank':
      return buildTankAssembly(ctx);
    case 'ak47':
      return buildAk47Assembly(ctx);
    case 'jet_engine':
      return buildJetEngineAssembly(ctx);
    case 'watch':
      return buildWatchAssembly(ctx);
    case 'camera':
      return buildCameraAssembly(ctx);
    default:
      return buildCarAssembly(ctx);
  }
}

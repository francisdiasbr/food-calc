import BaseService from '../../service/BaseService';
import { NutritionResult, ParsedLabel } from '../types';

export interface NutritionQuery {
  food: string;
  quantity?: string;
}

export type ParseLabelResult = { status: 'pending' } | (ParsedLabel & { status: 'done' });

/** Busca nutricional (cache → Edamam) e leitura de foto de tabela nutricional. */
class NutritionService extends BaseService {
  prefix = 'calories';
  // A leitura de foto é outra rota do backend, fora de /calories
  labelPrefix = 'parse-nutrition-label';

  /** POST, mas é uma leitura. Lança `ApiError` com a mensagem do backend (404 não encontrado, 429 rate limit). */
  load({ food, quantity }: NutritionQuery) {
    return this.post<NutritionResult>({ food, quantity: quantity || undefined });
  }

  loadParsedLabel(id: string) {
    return this.get<ParseLabelResult>(`${id}/result`, this.labelPrefix);
  }

  /** Envia a foto; o resultado é preenchido depois e lido com `loadParsedLabel`. */
  sendLabelPhoto(image: string, mimeType: string) {
    return this.post<{ id: string }>({ image, mimeType }, this.labelPrefix);
  }
}

export default new NutritionService();

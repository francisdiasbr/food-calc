import BaseService from '../../service/BaseService';
import { CreditEntry } from '../types';

const DEFAULT_DESCRIPTION = 'Vale Alimentação';

class CreditsService extends BaseService {
  prefix = 'credits';

  loadAll() {
    return this.get<CreditEntry[]>();
  }

  /** `date` no formato `yyyy-mm-dd` do input; vai como meia-noite local. */
  save(amount: number, date: string, description: string) {
    return this.post<CreditEntry>({
      amount,
      date: new Date(date + 'T00:00:00').toISOString(),
      description: description.trim() || DEFAULT_DESCRIPTION,
    });
  }
}

export default new CreditsService();

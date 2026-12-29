import BaseService from '../../service/BaseService';
import { Period } from '../types';

class PeriodsService extends BaseService {
  prefix = 'periods';

  loadAll() {
    return this.get<Period[]>();
  }

  /** Datas em `yyyy-mm-dd`; repetir o início corrige o registro. */
  save(start: string, end: string) {
    return this.post<Period>({ end, start });
  }
}

export default new PeriodsService();

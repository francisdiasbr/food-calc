import BaseService from '../../service/BaseService';
import { Period } from '../types';

export interface MealPhoto {
  _id: string;
  date: string;
  image: string;
  period: Period;
}

class MealPhotosService extends BaseService {
  prefix = 'meal-photos';

  loadByDate(date: string) {
    return this.search<MealPhoto[]>({ date });
  }

  save(date: string, period: Period, image: string) {
    return this.post<MealPhoto>({ date, image, period });
  }
}

export default new MealPhotosService();

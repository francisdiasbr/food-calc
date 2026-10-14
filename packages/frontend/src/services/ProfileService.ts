import BaseService from './BaseService';
import { Profile } from '../utils/dvTargets';

class ProfileService extends BaseService {
  prefix = 'profile';

  load() {
    return this.get<Profile | null>(undefined, this.prefix, { cache: true });
  }

  save(profile: Profile) {
    return this.put<Profile>(profile);
  }
}

export default new ProfileService();

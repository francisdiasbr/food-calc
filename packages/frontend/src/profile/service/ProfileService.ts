import BaseService from '../../service/BaseService';
import { Profile } from '../dvTargets';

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

import { createContext, useContext, useCallback, ReactNode } from 'react';
import { useLoadData } from '../hooks/useLoadData';
import profileService from '../services/ProfileService';
import { Profile, computeDvMap, DEFAULT_DV_MAP } from '../utils/dvTargets';

interface DvContextValue {
  dvMap: Record<string, number>;
  profile: Profile | null;
  saveProfile: (profile: Profile) => Promise<void>;
}

const DvContext = createContext<DvContextValue>({
  dvMap: DEFAULT_DV_MAP,
  profile: null,
  saveProfile: async () => {},
});

export function DvProvider({ children }: { children: ReactNode }) {
  // Sem perfil (ou sem rede e sem cache), segue nos valores padrão
  const { data: profile, setData: setProfile } = useLoadData({ initial: null as Profile | null, loadData: () => profileService.load() });

  const saveProfile = useCallback(async (next: Profile) => {
    setProfile(await profileService.save(next));
  }, []);

  return (
    <DvContext.Provider value={{ dvMap: computeDvMap(profile), profile, saveProfile }}>
      {children}
    </DvContext.Provider>
  );
}

// Valores de referência efetivos (perfil do usuário, ou os padrões)
export function useDvMap() {
  return useContext(DvContext).dvMap;
}

export function useProfile() {
  const { profile, saveProfile } = useContext(DvContext);
  return { profile, saveProfile };
}

import { createContext, ReactNode, useCallback, useContext, useMemo } from 'react';
import { useLoadData } from '../app/hooks/useLoadData';
import { computeDvMap, Profile } from './dvTargets';
import profileService from './service/ProfileService';

interface ProfileContextValue {
  /** Alvo diário de cada nutriente: do perfil (sexo, idade, medidas, metas) ou os padrões, sem perfil. */
  dvMap: Record<string, number>;
  profile: Profile | null;
  saveProfile: (profile: Profile) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

/** Perfil do usuário e os alvos de %VD que ele define; montado no main, lido por quase todas as telas. */
export function ProfileProvider({ children }: { children: ReactNode }) {
  // Sem perfil (ou sem rede e sem cache), segue nos valores padrão
  const { data: profile, setData: setProfile } = useLoadData({ initial: null as Profile | null, loadData: () => profileService.load() });

  const saveProfile = useCallback(async (next: Profile) => {
    setProfile(await profileService.save(next));
  }, []);

  // O mapa só muda com o perfil; recalcular a cada render daria um objeto novo a todos os consumidores
  const dvMap = useMemo(() => computeDvMap(profile), [profile]);
  const value = useMemo(() => ({ dvMap, profile, saveProfile }), [dvMap, profile, saveProfile]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

function useProfileContext(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile/useDvMap fora do ProfileProvider');
  return ctx;
}

/** Alvos efetivos de %VD (perfil do usuário, ou os padrões). */
export function useDvMap() {
  return useProfileContext().dvMap;
}

export function useProfile() {
  const { profile, saveProfile } = useProfileContext();
  return { profile, saveProfile };
}

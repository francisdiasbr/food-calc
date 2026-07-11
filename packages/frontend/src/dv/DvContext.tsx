import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { API_BASE } from '../utils/apiBase';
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
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/profile`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => { if (data) setProfile(data); })
      .catch(() => { /* sem perfil, segue nos valores padrão */ });
  }, []);

  const saveProfile = useCallback(async (next: Profile) => {
    const res = await fetch(`${API_BASE}/api/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    if (!res.ok) throw new Error('Failed to save profile');
    setProfile(await res.json());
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

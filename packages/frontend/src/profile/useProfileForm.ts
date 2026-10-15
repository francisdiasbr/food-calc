import { useEffect, useState } from 'react';
import { useProfile } from './ProfileContext';
import { computeDvMap, DEFAULT_MACRO_SPLIT, Profile, SPLIT_KEYS } from './dvTargets';

const EMPTY_PROFILE: Profile = {
  activityLevel: 'moderado',
  birthDate: '1990-01-01',
  goal: 'manter',
  heightCm: 175,
  macroSplit: DEFAULT_MACRO_SPLIT,
  overrides: {},
  sex: 'M',
  weightKg: 75,
};

/**
 * Formulário do perfil: dados pessoais, divisão de macros e alvos sobrescritos (`overrides`).
 * Os alvos efetivos (`dvMap`) são recalculados a cada mudança, antes de salvar.
 */
export function useProfileForm() {
  const { profile, saveProfile } = useProfile();
  const [form, setForm] = useState<Profile>(profile ?? EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  // Valor vazio, inválido ou ≤ 0 remove o override — volta ao calculado
  const setOverride = (key: string, raw: string) => {
    const value = parseFloat(raw);
    setForm(prev => {
      const overrides = { ...prev.overrides };
      if (!raw.trim() || isNaN(value) || value <= 0) delete overrides[key];
      else overrides[key] = value;
      return { ...prev, overrides };
    });
    setSaved(false);
  };

  const clearOverride = (key: string) => setOverride(key, '');

  const splitSum = form.macroSplit.protein + form.macroSplit.carbs + form.macroSplit.fat;

  const save = async () => {
    if (Math.round(splitSum) !== 100) {
      setError('A divisão de macros precisa somar 100%.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      // A divisão vive em macroSplit; overrides dessas chaves seriam resquício
      const overrides = { ...form.overrides };
      for (const key of SPLIT_KEYS) delete overrides[key];
      await saveProfile({ ...form, overrides });
      setSaved(true);
    } catch {
      setError('Erro ao salvar o perfil.');
    } finally {
      setSaving(false);
    }
  };

  return { clearOverride, dvMap: computeDvMap(form), error, form, save, saved, saving, set, setOverride, splitSum };
}

export type ProfileForm = ReturnType<typeof useProfileForm>;

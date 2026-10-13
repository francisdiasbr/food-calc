import { useState, useEffect } from 'react';
import { NUTRIENT_DEF_BY_KEY, NUTRIENT_SECTIONS } from '../../nutrientDefs';
import { useProfile } from '../../dv/DvContext';
import {
  ACTIVITY_FACTORS,
  ACTIVITY_LABELS,
  ACTIVITY_LEVELS,
  ActivityLevel,
  DEFAULT_MACRO_SPLIT,
  GOAL_LABELS,
  GOALS,
  Goal,
  MacroSplit,
  Profile as ProfileData,
  SPLIT_KEYS,
  Sex,
  ageFrom,
  basalMetabolicRate,
  estimatedBasalRate,
  calorieTarget,
  computeDvMap,
} from '../../utils/dvTargets';
import * as S from './styles';

const EMPTY_PROFILE: ProfileData = {
  activityLevel: 'moderado',
  birthDate: '1990-01-01',
  goal: 'manter',
  heightCm: 175,
  macroSplit: DEFAULT_MACRO_SPLIT,
  overrides: {},
  sex: 'M',
  weightKg: 75,
};

// Alvos definidos acima (calorias e divisão em %) — não entram na grade de overrides
const HIDDEN_KEYS = new Set<string>(['bmr', 'calories', ...SPLIT_KEYS]);

const MACRO_LABELS: Record<keyof MacroSplit, string> = { carbs: 'Carboidratos', fat: 'Gordura', protein: 'Proteína' };

/** Ordem dos campos de divisão na tela */
const MACRO_ORDER: (keyof MacroSplit)[] = ['protein', 'carbs', 'fat'];

function Profile() {
  const { profile, saveProfile } = useProfile();
  const [form, setForm] = useState<ProfileData>(profile ?? EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const set = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const dvMap = computeDvMap(form);
  const caloriesOverridden = form.overrides.calories != null;
  const bmrOverridden = form.overrides.bmr != null;
  const splitSum = form.macroSplit.protein + form.macroSplit.carbs + form.macroSplit.fat;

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

  // Campo vazio remove o override — volta ao valor calculado
  const clearOverride = (key: string) => setOverride(key, '');

  const handleSave = async () => {
    if (Math.round(splitSum) !== 100) {
      setError('A divisão de macros precisa somar 100%.');
      return;
    }
    setSaving(true);
    setError('');
    try {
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

  return (
    <S.Container>
      <S.Title>Perfil</S.Title>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.Section>
        <S.SectionTitle>Seus dados</S.SectionTitle>
        <S.FieldGrid>
          <S.Field>
            <span>Sexo</span>
            <select onChange={(e) => set('sex', e.target.value as Sex)} value={form.sex}>
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </S.Field>
          <S.Field>
            <span>Data de nascimento</span>
            <input onChange={(e) => set('birthDate', e.target.value)} type="date" value={form.birthDate} />
          </S.Field>
          <S.Field>
            <span>Altura (cm)</span>
            <input onChange={(e) => set('heightCm', Number(e.target.value))} type="number" value={form.heightCm} />
          </S.Field>
          <S.Field>
            <span>Peso (kg)</span>
            <input onChange={(e) => set('weightKg', Number(e.target.value))} type="number" value={form.weightKg} />
          </S.Field>
          <S.Field>
            <span>Nível de atividade</span>
            <select onChange={(e) => set('activityLevel', e.target.value as ActivityLevel)} value={form.activityLevel}>
              {ACTIVITY_LEVELS.map(value => (
                <option key={value} value={value}>{ACTIVITY_LABELS[value]}</option>
              ))}
            </select>
          </S.Field>
          <S.Field>
            <span>Objetivo</span>
            <select onChange={(e) => set('goal', e.target.value as Goal)} value={form.goal}>
              {GOALS.map(value => (
                <option key={value} value={value}>{GOAL_LABELS[value]}</option>
              ))}
            </select>
          </S.Field>
        </S.FieldGrid>

        <S.SectionTitle>Meta calórica e divisão de macros</S.SectionTitle>
        <S.FieldGrid>
          <S.Field>
            <span>Metabolismo basal (kcal)</span>
            <input
              onChange={(e) => setOverride('bmr', e.target.value)}
              type="number"
              value={Math.round(basalMetabolicRate(form))}
            />
            <S.FieldHint>
              {bmrOverridden ? (
                <>
                  calculado: {Math.round(estimatedBasalRate(form))} kcal
                  <S.ResetButton onClick={() => clearOverride('bmr')} title="Voltar ao calculado">↺</S.ResetButton>
                </>
              ) : 'Mifflin-St Jeor pelos seus dados'}
            </S.FieldHint>
          </S.Field>
          <S.Field>
            <span>Calorias (kcal/dia)</span>
            <input
              onChange={(e) => setOverride('calories', e.target.value)}
              type="number"
              value={dvMap.calories}
            />
            <S.FieldHint>
              {caloriesOverridden ? (
                <>
                  calculado: {calorieTarget(form)} kcal
                  <S.ResetButton onClick={() => clearOverride('calories')} title="Voltar ao calculado">↺</S.ResetButton>
                </>
              ) : 'calculado pelos seus dados'}
            </S.FieldHint>
          </S.Field>
          {MACRO_ORDER.map(macro => (
            <S.Field key={macro}>
              <span>{MACRO_LABELS[macro]} (%)</span>
              <input
                onChange={(e) => set('macroSplit', { ...form.macroSplit, [macro]: Number(e.target.value) })}
                type="number"
                value={form.macroSplit[macro]}
              />
              <S.FieldHint>= {dvMap[macro]} g</S.FieldHint>
            </S.Field>
          ))}
        </S.FieldGrid>
        {Math.round(splitSum) !== 100 && (
          <S.HelpText>A soma dos três é {splitSum}% — precisa dar 100% para salvar.</S.HelpText>
        )}

        <S.Computed>
          <S.ComputedItem>
            <S.ComputedLabel>Idade</S.ComputedLabel>
            <S.ComputedValue>{ageFrom(form.birthDate)} anos</S.ComputedValue>
          </S.ComputedItem>
          <S.ComputedItem>
            <S.ComputedLabel>Gasto diário</S.ComputedLabel>
            <S.ComputedValue>{Math.round(basalMetabolicRate(form) * ACTIVITY_FACTORS[form.activityLevel])} kcal</S.ComputedValue>
          </S.ComputedItem>
          <S.ComputedItem>
            <S.ComputedLabel>Fibra</S.ComputedLabel>
            <S.ComputedValue>{dvMap.fiber} g</S.ComputedValue>
          </S.ComputedItem>
        </S.Computed>
      </S.Section>

      {NUTRIENT_SECTIONS.map(section => (
        <S.Section key={section.title}>
          <S.SectionTitle>{section.title}</S.SectionTitle>
          {section.title !== 'Macronutrientes' && (
            <S.HelpText>
              Recomendação (RDA/AI) para o seu sexo e idade. Sódio e colesterol são limites, não metas. Editar aqui sobrescreve.
            </S.HelpText>
          )}
          <S.NutrientGrid>
            {section.keys.map(key => {
              const def = NUTRIENT_DEF_BY_KEY.get(key);
              if (!def || def.dv === 0 || HIDDEN_KEYS.has(key)) return null;
              const overridden = form.overrides[key] != null;
              const value = overridden ? form.overrides[key] : dvMap[key];
              return (
                <S.NutrientRow key={key} $overridden={overridden}>
                  <S.NutrientLabel title={def.label}>{def.label}</S.NutrientLabel>
                  <S.NutrientInput
                    onChange={(e) => setOverride(key, e.target.value)}
                    type="number"
                    value={value}
                  />
                  <S.NutrientUnit>{def.unit}</S.NutrientUnit>
                  {overridden && (
                    <S.ResetButton onClick={() => clearOverride(key)} title="Voltar ao padrão">↺</S.ResetButton>
                  )}
                </S.NutrientRow>
              );
            })}
          </S.NutrientGrid>
        </S.Section>
      ))}

      <S.SaveBar>
        <S.SaveButton disabled={saving} onClick={handleSave}>
          {saving ? 'Salvando...' : 'Salvar perfil'}
        </S.SaveButton>
        {saved && <S.SavedNote>✓ Perfil salvo — os percentuais do app já usam seus valores.</S.SavedNote>}
      </S.SaveBar>
    </S.Container>
  );
}

export default Profile;

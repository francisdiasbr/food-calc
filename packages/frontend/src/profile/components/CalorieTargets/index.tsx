import {
  ACTIVITY_FACTORS, ageFrom, basalMetabolicRate, calorieTarget, estimatedBasalRate, MacroSplit,
} from '../../dvTargets';
import * as S from './styles';
import { ProfileForm } from '../../useProfileForm';

const MACRO_LABELS: Record<keyof MacroSplit, string> = { carbs: 'Carboidratos', fat: 'Gordura', protein: 'Proteína' };

/** Ordem dos campos de divisão na tela */
const MACRO_ORDER: (keyof MacroSplit)[] = ['protein', 'carbs', 'fat'];

/** Metabolismo basal e calorias (calculados ou sobrescritos), divisão de macros e o resumo calculado. */
export function CalorieTargets({ profile: { clearOverride, dvMap, form, set, setOverride, splitSum } }: { profile: ProfileForm }) {
  const caloriesOverridden = form.overrides.calories != null;
  const bmrOverridden = form.overrides.bmr != null;

  return (
    <>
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
    </>
  );
}

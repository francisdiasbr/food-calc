import { ACTIVITY_LABELS, ACTIVITY_LEVELS, ActivityLevel, Goal, GOAL_LABELS, GOALS, Sex } from '../../dvTargets';
import * as S from '../../styles';
import { ProfileForm } from '../../useProfileForm';

/** Sexo, nascimento, altura, peso, nível de atividade e objetivo. */
export function PersonalDataFields({ profile: { form, set } }: { profile: ProfileForm }) {
  return (
    <>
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
    </>
  );
}

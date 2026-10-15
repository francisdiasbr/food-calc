import { NUTRIENT_DEF_BY_KEY, NUTRIENT_SECTIONS } from '../../../nutrition/nutrientDefs';
import { SPLIT_KEYS } from '../../dvTargets';
import * as S from './styles';
import { ProfileForm } from '../../useProfileForm';

// Alvos definidos acima (calorias e divisão em %) — não entram na grade de overrides
const HIDDEN_KEYS = new Set<string>(['bmr', 'calories', ...SPLIT_KEYS]);

/** Alvo de cada nutriente por seção (RDA/AI do perfil), editável; editar sobrescreve. */
export function NutrientTargets({ profile: { clearOverride, dvMap, form, setOverride } }: { profile: ProfileForm }) {
  return (
    <>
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
    </>
  );
}

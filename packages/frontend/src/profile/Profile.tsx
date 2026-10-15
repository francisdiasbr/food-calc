import { CalorieTargets } from './components/CalorieTargets';
import { NutrientTargets } from './components/NutrientTargets';
import { PersonalDataFields } from './components/PersonalDataFields';
import * as S from './styles';
import { useProfileForm } from './useProfileForm';

/** Aba Perfil: dados pessoais, meta calórica e macros, e os alvos de cada nutriente. */
function Profile() {
  const profile = useProfileForm();

  return (
    <S.Container>
      <S.Title>Perfil</S.Title>
      {profile.error && <S.ErrorText>{profile.error}</S.ErrorText>}

      <S.Section>
        <PersonalDataFields profile={profile} />
        <CalorieTargets profile={profile} />
      </S.Section>

      <NutrientTargets profile={profile} />

      <S.SaveBar>
        <S.SaveButton disabled={profile.saving} onClick={profile.save}>
          {profile.saving ? 'Salvando...' : 'Salvar perfil'}
        </S.SaveButton>
        {profile.saved && <S.SavedNote>✓ Perfil salvo — os percentuais do app já usam seus valores.</S.SavedNote>}
      </S.SaveBar>
    </S.Container>
  );
}

export default Profile;

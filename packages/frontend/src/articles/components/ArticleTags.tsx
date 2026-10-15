import * as S from '../styles';

/** Linha de tags no topo de cada artigo. */
export function ArticleTags({ tags }: { tags: string[] }) {
  return (
    <S.ArticleTagRow>
      {tags.map(t => <S.Tag key={t}>{t}</S.Tag>)}
    </S.ArticleTagRow>
  );
}

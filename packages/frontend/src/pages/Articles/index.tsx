import { lazy, Suspense } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as S from './styles';

type ArticleId = 'nutriscore' | 'ind' | 'nova' | 'vitamins' | 'vitamin-structures' | 'macrominerais' | 'microminerais' | 'manga' | 'quantities' | 'decocao';

// Cada artigo é um chunk à parte: só o que for aberto é baixado.
const ArticleNutriScore = lazy(() => import('./articles/NutriScore').then(m => ({ default: m.ArticleNutriScore })));
const ArticleIND = lazy(() => import('./articles/IND').then(m => ({ default: m.ArticleIND })));
const ArticleVitamins = lazy(() => import('./articles/Vitamins').then(m => ({ default: m.ArticleVitamins })));
const ArticleVitaminStructures = lazy(() => import('./articles/VitaminStructures').then(m => ({ default: m.ArticleVitaminStructures })));
const ArticleMacrominerais = lazy(() => import('./articles/Minerals').then(m => ({ default: m.ArticleMacrominerais })));
const ArticleMicrominerais = lazy(() => import('./articles/Minerals').then(m => ({ default: m.ArticleMicrominerais })));
const ArticleNOVA = lazy(() => import('./articles/NOVA').then(m => ({ default: m.ArticleNOVA })));
const ArticleManga = lazy(() => import('./articles/Manga').then(m => ({ default: m.ArticleManga })));
const ArticleDecocao = lazy(() => import('./articles/Decocao').then(m => ({ default: m.ArticleDecocao })));
const ArticleQuantities = lazy(() => import('./articles/Quantities').then(m => ({ default: m.ArticleQuantities })));

const ARTICLES = [
  {
    id: 'nutriscore' as ArticleId,
    slug: 'nutriscore',
    icon: '🏷️',
    title: 'Nutri-Score',
    subtitle: 'Como classificar alimentos industrializados',
    description: 'Entenda o sistema europeu de pontuação nutricional A–E e como ele é calculado a partir de energia, gorduras saturadas, açúcares, sódio, fibras e proteínas.',
    tags: ['Industrializado', 'Fast Food', 'Doces', 'Bebidas'],
    readTime: '4 min',
  },
  {
    id: 'ind' as ArticleId,
    slug: 'ind',
    icon: '🥦',
    title: 'IND — Índice de Densidade Nutricional',
    subtitle: 'Como comparar alimentos in natura',
    description: 'Descubra como medir a concentração de vitaminas e minerais por caloria — o método ideal para diferenciar brócolis de banana ou espinafre de alface.',
    tags: ['In Natura', 'Frutas', 'Vegetais', 'Cereais'],
    readTime: '3 min',
  },
  {
    id: 'nova' as ArticleId,
    slug: 'nova',
    icon: '🔍',
    title: 'Nutri-Score ou IND?',
    subtitle: 'Como escolher a categoria certa',
    description: 'Ricota é industrializada mas não ultraprocessada. Saiba como a classificação NOVA define qual score usar — e a regra rápida para decidir olhando a lista de ingredientes.',
    tags: ['NOVA', 'Categorização', 'Laticínios', 'Industrializado'],
    readTime: '2 min',
  },
  {
    id: 'vitamins' as ArticleId,
    slug: 'vitaminas',
    icon: '💊',
    title: 'Vitaminas',
    subtitle: 'IDR, dose máxima e melhores fontes',
    description: 'Guia completo das 13 vitaminas essenciais: quanto seu corpo precisa por dia, quanto consegue aproveitar — e quais alimentos entregam mais por porção.',
    tags: ['Vitaminas', 'Suplementos', 'Micronutrientes', 'IDR'],
    readTime: '6 min',
  },
  {
    id: 'vitamin-structures' as ArticleId,
    slug: 'estrutura-quimica-vitaminas',
    icon: '⚗️',
    title: 'Estrutura Química das Vitaminas',
    subtitle: 'Moléculas, síntese biológica e industrial',
    description: 'As 13 vitaminas essenciais desenhadas como fórmulas esqueléticas 2D — com a explicação do que cada grupo funcional faz e como cada molécula é sintetizada pela natureza e pela indústria.',
    tags: ['Química', 'Moléculas', 'Síntese', 'Bioquímica'],
    readTime: '12 min',
  },
  {
    id: 'macrominerais' as ArticleId,
    slug: 'macrominerais',
    icon: '🦴',
    title: 'Macrominerais',
    subtitle: 'Cálcio, Fósforo, Magnésio e Potássio',
    description: 'Guia prático dos 4 macrominerais essenciais: cálcio, fósforo, magnésio e potássio — com as melhores fontes alimentares, IDR, limite superior e como maximizar a absorção.',
    tags: ['Macrominerais', 'Cálcio', 'Magnésio', 'IDR'],
    readTime: '5 min',
  },
  {
    id: 'microminerais' as ArticleId,
    slug: 'microminerais',
    icon: '🔬',
    title: 'Microminerais',
    subtitle: 'Ferro, Zinco, Selênio, Iodo, Cobre e Manganês',
    description: 'Guia prático dos principais oligoelementos: ferro, zinco, selênio, iodo, cobre e manganês — com as melhores fontes, IDR, sinergias e antagonismos essenciais.',
    tags: ['Microminerais', 'Ferro', 'Zinco', 'IDR'],
    readTime: '5 min',
  },
  {
    id: 'manga' as ArticleId,
    slug: 'manga',
    icon: '🥭',
    title: 'Variedades de Manga',
    subtitle: 'Macros e vitaminas por 200 g',
    description: 'Tommy Atkins, Palmer, Haden ou Kent? Compare macronutrientes e vitaminas das quatro variedades mais populares no Brasil e saiba qual escolher conforme seu objetivo.',
    tags: ['Frutas', 'Manga', 'Vitaminas', 'Comparativo'],
    readTime: '4 min',
  },
  {
    id: 'quantities' as ArticleId,
    slug: 'quantidades',
    icon: '⚖️',
    title: 'Como funciona a alteração de quantidade',
    subtitle: 'Regras de escalonamento proporcional de nutrientes',
    description: 'Entenda como o food-calc recalcula nutrientes ao alterar a quantidade de um favorito — e por que misturar unidades (g com "1 unidade") produz resultados incorretos.',
    tags: ['Quantidades', 'Nutrientes', 'Escalonamento'],
    readTime: '2 min',
  },
  {
    id: 'decocao' as ArticleId,
    slug: 'decocao',
    icon: '🫖',
    title: 'Decocção',
    subtitle: 'Raízes, cascas, sementes e cogumelos medicinais',
    description: 'Guia completo dos elementos usados em decocção: raízes, cascas, sementes, rizomas, frutos secos, madeiras e cogumelos medicinais — com tempo de preparo, benefícios e combinações clássicas.',
    tags: ['Fitoterapia', 'Raízes', 'Adaptógenos'],
    readTime: '8 min',
  },
];

function renderArticleBySlug(slug: string) {
  switch (slug) {
    case 'nutriscore': return <ArticleNutriScore />;
    case 'ind': return <ArticleIND />;
    case 'nova': return <ArticleNOVA />;
    case 'vitaminas': return <ArticleVitamins />;
    case 'estrutura-quimica-vitaminas': return <ArticleVitaminStructures />;
    case 'macrominerais': return <ArticleMacrominerais />;
    case 'microminerais': return <ArticleMicrominerais />;
    case 'manga': return <ArticleManga />;
    case 'quantidades': return <ArticleQuantities />;
    case 'decocao': return <ArticleDecocao />;
    default: return null;
  }
}

function Articles() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const articleContent = slug ? renderArticleBySlug(slug) : null;

  if (articleContent) {
    return (
      <div>
        <S.BackButton onClick={() => navigate('/artigos')}>
          ← Todos os artigos
        </S.BackButton>
        <div style={{ marginTop: 20 }}>
          <Suspense fallback={null}>{articleContent}</Suspense>
        </div>
      </div>
    );
  }

  return (
    <S.Container>
      <S.ArticleGrid>
        {ARTICLES.map(a => (
          <S.ArticleCard key={a.id} onClick={() => navigate(`/artigos/${a.slug}`)}>
            <S.CardHeader>
              <S.CardIcon>{a.icon}</S.CardIcon>
              <S.CardMeta>
                <S.CardTitle>{a.title}</S.CardTitle>
                <S.CardReadTime>{a.readTime} de leitura</S.CardReadTime>
              </S.CardMeta>
            </S.CardHeader>
            <S.CardDescription>{a.description}</S.CardDescription>
            <S.TagRow>
              {a.tags.map(t => <S.Tag key={t}>{t}</S.Tag>)}
            </S.TagRow>
            <S.CardArrow>Ler artigo →</S.CardArrow>
          </S.ArticleCard>
        ))}
      </S.ArticleGrid>
    </S.Container>
  );
}

export default Articles;

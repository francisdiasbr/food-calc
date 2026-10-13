import { ComponentType, lazy, Suspense } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as S from './styles';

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

interface ArticleMeta {
  Component: ComponentType;
  description: string;
  icon: string;
  readTime: string;
  slug: string;
  /** Não exibido hoje — o card mostra título e descrição */
  subtitle: string;
  tags: string[];
  title: string;
}

const ARTICLES: ArticleMeta[] = [
  {
    Component: ArticleNutriScore,
    description: 'Entenda o sistema europeu de pontuação nutricional A–E e como ele é calculado a partir de energia, gorduras saturadas, açúcares, sódio, fibras e proteínas.',
    icon: '🏷️',
    readTime: '4 min',
    slug: 'nutriscore',
    subtitle: 'Como classificar alimentos industrializados',
    tags: ['Industrializado', 'Fast Food', 'Doces', 'Bebidas'],
    title: 'Nutri-Score',
  },
  {
    Component: ArticleIND,
    description: 'Descubra como medir a concentração de vitaminas e minerais por caloria — o método ideal para diferenciar brócolis de banana ou espinafre de alface.',
    icon: '🥦',
    readTime: '3 min',
    slug: 'ind',
    subtitle: 'Como comparar alimentos in natura',
    tags: ['In Natura', 'Frutas', 'Vegetais', 'Cereais'],
    title: 'IND — Índice de Densidade Nutricional',
  },
  {
    Component: ArticleNOVA,
    description: 'Ricota é industrializada mas não ultraprocessada. Saiba como a classificação NOVA define qual score usar — e a regra rápida para decidir olhando a lista de ingredientes.',
    icon: '🔍',
    readTime: '2 min',
    slug: 'nova',
    subtitle: 'Como escolher a categoria certa',
    tags: ['NOVA', 'Categorização', 'Laticínios', 'Industrializado'],
    title: 'Nutri-Score ou IND?',
  },
  {
    Component: ArticleVitamins,
    description: 'Guia completo das 13 vitaminas essenciais: quanto seu corpo precisa por dia, quanto consegue aproveitar — e quais alimentos entregam mais por porção.',
    icon: '💊',
    readTime: '6 min',
    slug: 'vitaminas',
    subtitle: 'IDR, dose máxima e melhores fontes',
    tags: ['Vitaminas', 'Suplementos', 'Micronutrientes', 'IDR'],
    title: 'Vitaminas',
  },
  {
    Component: ArticleVitaminStructures,
    description: 'As 13 vitaminas essenciais desenhadas como fórmulas esqueléticas 2D — com a explicação do que cada grupo funcional faz e como cada molécula é sintetizada pela natureza e pela indústria.',
    icon: '⚗️',
    readTime: '12 min',
    slug: 'estrutura-quimica-vitaminas',
    subtitle: 'Moléculas, síntese biológica e industrial',
    tags: ['Química', 'Moléculas', 'Síntese', 'Bioquímica'],
    title: 'Estrutura Química das Vitaminas',
  },
  {
    Component: ArticleMacrominerais,
    description: 'Guia prático dos 4 macrominerais essenciais: cálcio, fósforo, magnésio e potássio — com as melhores fontes alimentares, IDR, limite superior e como maximizar a absorção.',
    icon: '🦴',
    readTime: '5 min',
    slug: 'macrominerais',
    subtitle: 'Cálcio, Fósforo, Magnésio e Potássio',
    tags: ['Macrominerais', 'Cálcio', 'Magnésio', 'IDR'],
    title: 'Macrominerais',
  },
  {
    Component: ArticleMicrominerais,
    description: 'Guia prático dos principais oligoelementos: ferro, zinco, selênio, iodo, cobre e manganês — com as melhores fontes, IDR, sinergias e antagonismos essenciais.',
    icon: '🔬',
    readTime: '5 min',
    slug: 'microminerais',
    subtitle: 'Ferro, Zinco, Selênio, Iodo, Cobre e Manganês',
    tags: ['Microminerais', 'Ferro', 'Zinco', 'IDR'],
    title: 'Microminerais',
  },
  {
    Component: ArticleManga,
    description: 'Tommy Atkins, Palmer, Haden ou Kent? Compare macronutrientes e vitaminas das quatro variedades mais populares no Brasil e saiba qual escolher conforme seu objetivo.',
    icon: '🥭',
    readTime: '4 min',
    slug: 'manga',
    subtitle: 'Macros e vitaminas por 200 g',
    tags: ['Frutas', 'Manga', 'Vitaminas', 'Comparativo'],
    title: 'Variedades de Manga',
  },
  {
    Component: ArticleQuantities,
    description: 'Entenda como o food-calc recalcula nutrientes ao alterar a quantidade de um favorito — e por que misturar unidades (g com "1 unidade") produz resultados incorretos.',
    icon: '⚖️',
    readTime: '2 min',
    slug: 'quantidades',
    subtitle: 'Regras de escalonamento proporcional de nutrientes',
    tags: ['Quantidades', 'Nutrientes', 'Escalonamento'],
    title: 'Como funciona a alteração de quantidade',
  },
  {
    Component: ArticleDecocao,
    description: 'Guia completo dos elementos usados em decocção: raízes, cascas, sementes, rizomas, frutos secos, madeiras e cogumelos medicinais — com tempo de preparo, benefícios e combinações clássicas.',
    icon: '🫖',
    readTime: '8 min',
    slug: 'decocao',
    subtitle: 'Raízes, cascas, sementes e cogumelos medicinais',
    tags: ['Fitoterapia', 'Raízes', 'Adaptógenos'],
    title: 'Decocção',
  },
];

function Articles() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const article = slug ? ARTICLES.find(a => a.slug === slug) : undefined;

  if (article) {
    return (
      <div>
        <S.BackButton onClick={() => navigate('/artigos')}>
          ← Todos os artigos
        </S.BackButton>
        <div style={{ marginTop: 20 }}>
          <Suspense fallback={null}><article.Component /></Suspense>
        </div>
      </div>
    );
  }

  return (
    <S.Container>
      <S.ArticleGrid>
        {ARTICLES.map(a => (
          <S.ArticleCard key={a.slug} onClick={() => navigate(`/artigos/${a.slug}`)}>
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

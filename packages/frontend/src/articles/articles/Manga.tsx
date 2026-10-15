import * as S from '../styles';
import { ArticleTags } from '../components/ArticleTags';

const VARIETIES = ['Tommy Atkins', 'Palmer', 'Haden', 'Kent'];

/** Valores na ordem de VARIETIES */
interface ComparisonRow {
  label: string;
  values: number[];
}

interface MacroRow extends ComparisonRow {
  /** Qual extremo é o melhor; null = nenhum destaque */
  mode: 'max' | 'min' | null;
}

interface VitaminRow extends ComparisonRow {
  idr: string;
}

const MACROS: MacroRow[] = [
  { label: 'Energia (kcal)',   mode: null,  values: [130,  122,  126,  120] },
  { label: 'Carboidratos (g)', mode: null,  values: [34.0, 31.8, 32.8, 31.2] },
  { label: 'Açúcares (g)',     mode: 'min', values: [29.6, 27.4, 29.0, 28.0] },
  { label: 'Fibras (g)',       mode: 'max', values: [3.6,  1.8,  2.8,  1.6] },
  { label: 'Proteínas (g)',    mode: 'max', values: [1.0,  1.2,  1.0,  0.8] },
  { label: 'Gorduras (g)',     mode: null,  values: [0.5,  0.8,  0.5,  0.4] },
];

// Vitaminas: o maior valor é sempre o destaque
const VITAMINS: VitaminRow[] = [
  { idr: '75–90',   label: 'Vitamina C (mg)',    values: [73,   64,   86,   78] },
  { idr: '700–900', label: 'Vitamina A (µg RE)', values: [108,  96,   118,  88] },
  { idr: '15',      label: 'Vitamina E (mg)',    values: [1.8,  1.6,  2.0,  1.6] },
  { idr: '90–120',  label: 'Vitamina K (µg)',    values: [8.4,  6.0,  6.4,  5.6] },
  { idr: '400',     label: 'Folato — B9 (µg)',   values: [28,   24,   30,   22] },
  { idr: '1,3',     label: 'Vitamina B6 (mg)',   values: [0.24, 0.20, 0.22, 0.18] },
];

const BEST_STYLE = { color: '#2e7d32', fontWeight: 700 };

/** Uma célula por variedade, com o melhor valor em verde */
function ValueCells({ best, values }: { best: number | null; values: number[] }) {
  return (
    <>
      {values.map((v, i) => (
        <td key={i} style={best !== null && v === best ? BEST_STYLE : undefined}>
          {v}
        </td>
      ))}
    </>
  );
}

export function ArticleManga() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Variedades de Manga: comparativo nutricional por 200 g</S.ArticleTitle>
      <ArticleTags tags={['Frutas', 'Manga', 'Vitaminas', 'Comparativo']} />

      <S.Section>
        <S.H2>Por que o tipo de manga importa?</S.H2>
        <S.P>
          As variedades modernas de manga não surgiram por acaso — foram criadas por <strong>seleção e hibridização</strong> ao longo do século XX para atender às exigências do mercado: casca resistente ao transporte, aparência atraente e sabor mais adocicado. O resultado prático é que as variedades comerciais foram ficando cada vez mais doces e com <strong>menos fibras</strong> do que as variedades ancestrais. A Haden (1910) foi a primeira cultivar florida de grande impacto; a Tommy Atkins cresceu de uma de suas sementes e foi selecionada não pelo sabor, mas pela dureza e longa vida de prateleira; a Kent e a Palmer vieram depois, com menos fibras e polpa mais cremosa — exatamente o que o mercado pedia.
        </S.P>
        <S.P>
          O Brasil é um dos maiores produtores mundiais de manga, mas a fruta que chega ao prato raramente é identificada pela variedade. Tommy Atkins, Palmer, Haden e Kent têm perfis nutricionais distintos — diferenças que vão de fibras a vitamina C — e entender essas diferenças ajuda a escolher melhor.
        </S.P>
        <S.P>
          Os valores abaixo correspondem a <strong>200 g de polpa</strong> (aproximadamente meia manga grande), com base em dados do USDA e TACO.
        </S.P>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Perfil das variedades</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Variedade</th>
              <th>Origem</th>
              <th>Destaque</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Tommy Atkins</strong></td>
              <td>EUA (Flórida, anos 1940)</td>
              <td>A mais comercializada do mundo — resistente ao transporte, polpa fibrosa</td>
            </tr>
            <tr>
              <td><strong>Palmer</strong></td>
              <td>EUA, cultivada no Brasil</td>
              <td>A favorita dos brasileiros: cremosa, menos fibras, longa vida útil</td>
            </tr>
            <tr>
              <td><strong>Haden</strong></td>
              <td>EUA (Flórida, 1910)</td>
              <td>Mãe da Tommy Atkins — aroma intenso e maior vitamina C entre as quatro</td>
            </tr>
            <tr>
              <td><strong>Kent</strong></td>
              <td>EUA (Flórida, anos 1940)</td>
              <td>A menos fibrosa de todas — muito suculenta, ideal para sucos e smoothies</td>
            </tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Macronutrientes — 200 g de polpa</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Nutriente</th>
              {VARIETIES.map(v => <th key={v}>{v}</th>)}
            </tr>
          </thead>
          <tbody>
            {MACROS.map(row => {
              const best = row.mode === 'max' ? Math.max(...row.values)
                         : row.mode === 'min' ? Math.min(...row.values)
                         : null;
              return (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <ValueCells best={best} values={row.values} />
                </tr>
              );
            })}
          </tbody>
        </S.Table>
        <S.Callout>
          Os valores em <strong style={{ color: '#2e7d32' }}>verde</strong> indicam o melhor resultado para cada nutriente: máximo para fibras e proteínas, mínimo para açúcares. Tommy Atkins lidera em fibras (3,6 g) — boa para saciedade. Kent e Palmer, com menos fibras, são mais fáceis de digerir.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Vitaminas — 200 g de polpa</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Vitamina</th>
              {VARIETIES.map(v => <th key={v}>{v}</th>)}
              <th>IDR adulto</th>
            </tr>
          </thead>
          <tbody>
            {VITAMINS.map(row => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <ValueCells best={Math.max(...row.values)} values={row.values} />
                <td style={{ color: '#888' }}>{row.idr}</td>
              </tr>
            ))}
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Vitamina C:</strong> Haden lidera com 86 mg por 200 g — cobre 100% da IDR feminina (75 mg) e 95% da masculina (90 mg). Kent (78 mg) e Tommy (73 mg) ficam próximas. Palmer, com 64 mg, é a mais baixa entre as quatro.
        </S.Callout>
        <S.Callout $color="#e3f2fd">
          <strong>Vitamina A:</strong> Haden lidera com 118 µg RE (13–17% da IDR), seguida de Tommy com 108 µg. O betacaroteno responsável pela cor laranja da polpa atua como antioxidante e pró-vitamina A — quanto mais intensa a cor, maior a concentração disponível.
        </S.Callout>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Qual variedade escolher?</S.H2>
        <S.Table>
          <thead>
            <tr>
              <th>Objetivo</th>
              <th>Melhor escolha</th>
              <th>Por quê</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Maior dose de vitamina C</td>
              <td><strong>Haden</strong></td>
              <td>86 mg por 200 g — cobre praticamente toda a IDR diária</td>
            </tr>
            <tr>
              <td>Mais fibras e saciedade</td>
              <td><strong>Tommy Atkins</strong></td>
              <td>3,6 g de fibras, maior entre as quatro</td>
            </tr>
            <tr>
              <td>Digestão fácil</td>
              <td><strong>Kent</strong></td>
              <td>Menos fibras e sem fios na polpa</td>
            </tr>
            <tr>
              <td>Sabor equilibrado e disponibilidade</td>
              <td><strong>Palmer</strong></td>
              <td>A mais vendida no Brasil, safra de novembro a março</td>
            </tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#fff9c4">
          Na prática, todas as variedades são excelentes fontes de vitamina C, betacaroteno e potássio — com diferenças de 10–20% entre si. O fator que mais impacta o valor nutricional não é a variedade, mas o <strong>ponto de maturação</strong>: mangas mais maduras têm mais açúcar e mais betacaroteno biodisponível.
        </S.Callout>
      </S.Section>
    </S.ArticleWrapper>
  );
}

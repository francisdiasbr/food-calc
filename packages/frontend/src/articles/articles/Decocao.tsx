import { Fragment } from 'react';
import * as S from '../styles';
import { ArticleTags } from '../components/ArticleTags';

/* ============================================================
   Decocção Article
   ============================================================ */

interface DecocElement {
  benefits: string;
  latin: string;
  name: string;
  note?: string;
  part: string;
  time: string;
}

interface DecocCategory {
  category: string;
  description: string;
  elements: DecocElement[];
  icon: string;
}

const DECOC_CATEGORIES: DecocCategory[] = [
  {
    category: 'Raízes',
    description: 'A parte mais dura da planta — exige fervura prolongada para liberar os compostos ativos. Proporção típica: 1–2 col. sopa por 500 ml, 20–40 min.',
    elements: [
      { benefits: 'Anti-inflamatório, digestivo, antiemético, termogênico', latin: 'Zingiber officinale', name: 'Gengibre', note: 'Cortar em rodelas finas acelera a extração. Combina bem com canela e cúrcuma.', part: 'Rizoma fresco ou seco', time: '10–15 min' },
      { benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', latin: 'Curcuma longa', name: 'Cúrcuma', note: 'Adicionar pimenta-preta aumenta a biodisponibilidade da curcumina em ~2.000%.', part: 'Rizoma fresco ou em pó', time: '15–20 min' },
      { benefits: 'Expectorante, anti-inflamatório, gastroprotetor, adoçante natural', latin: 'Glycyrrhiza glabra', name: 'Alcaçuz', note: 'Contraindicado em hipertensão — a glicirrizina retém sódio. Limite: 3–5 g/dia.', part: 'Raiz seca', time: '15–20 min' },
      { benefits: 'Sedativo suave, ansiolítico, melhora a qualidade do sono', latin: 'Valeriana officinalis', name: 'Valeriana', note: 'Eficácia acumulativa — efeito pleno após 2–4 semanas de uso regular.', part: 'Raiz e rizoma secos', time: '15 min' },
      { benefits: 'Imunoestimulante, antiviral, reduz duração de resfriados', latin: 'Echinacea purpurea / angustifolia', name: 'Equinácea', note: 'Usar no início dos sintomas por no máximo 10 dias. Evitar em doenças autoimunes.', part: 'Raiz seca', time: '20–25 min' },
      { benefits: 'Adaptógeno, imunomodulador, antienvelhecimento (telômeros)', latin: 'Astragalus membranaceus', name: 'Astragalus', note: 'Raiz muito dura — fervura longa é essencial. Popular na medicina chinesa como Huang Qi.', part: 'Raiz seca em fatias', time: '30–40 min' },
      { benefits: 'Anti-inflamatório articular, analgésico, reduz dor lombar', latin: 'Harpagophytum procumbens', name: 'Garra-do-diabo', note: 'Contraindicado em úlceras gástricas (estimula secreção ácida). Origem: sul da África.', part: 'Raiz secundária seca', time: '20–30 min' },
      { benefits: 'Depurativo, diurético, antimicrobiano, melhora acne e psoríase', latin: 'Arctium lappa', name: 'Bardana', note: 'Muito comum na fitoterapia brasileira para "purificar o sangue". Também consumida como alimento no Japão (gobo).', part: 'Raiz fresca ou seca', time: '20 min' },
      { benefits: 'Carminativa, digestiva, espasmolítica, expectorante', latin: 'Angelica archangelica', name: 'Angélica', note: 'Fotossensibilizante — evitar exposição solar após uso prolongado. Contraindicada na gravidez.', part: 'Raiz seca', time: '15–20 min' },
      { benefits: 'Adaptógeno, reduz fadiga, melhora performance cognitiva e física', latin: 'Eleutherococcus senticosus', name: 'Eleutero', note: 'Chamado de "ginseng siberiano" (sem ser ginseng verdadeiro). Não usar por mais de 3 meses sem pausa.', part: 'Raiz seca', time: '25–30 min' },
      { benefits: 'Colerético, diurético, depurativo hepático, prebiótico (inulina)', latin: 'Taraxacum officinale', name: 'Dente-de-leão', note: 'A raiz torrada faz um chá com aroma similar ao café — usada como substituto sem cafeína.', part: 'Raiz torrada ou seca', time: '15–20 min' },
      { benefits: 'Tônico nervoso, afrodisíaco, estimulante cognitivo, anti-fadiga', latin: 'Ptychopetalum olacoides', name: 'Marapuama', note: 'Planta nativa da Amazônia, usada há séculos por povos indígenas. Também chamada de "potency wood".', part: 'Raiz e casca', time: '30–40 min' },
    ],
    icon: '🌿',
  },
  {
    category: 'Cascas',
    description: 'Cascas de tronco e galhos contêm taninos, alcaloides e óleos essenciais em concentração alta. Proporção: 1–2 col. sopa por 500 ml, 20–35 min.',
    elements: [
      { benefits: 'Hipoglicemiante, digestiva, antimicrobiana, carminativa, termogênica', latin: 'Cinnamomum verum', name: 'Canela-do-ceilão', note: 'Preferir canela-do-ceilão (C. verum) à canela-da-china (C. cassia) — a cassia tem mais cumarina, hepatotóxica em doses altas.', part: 'Casca em pau ou em raspas', time: '15–20 min' },
      { benefits: 'Antifúngico, antimicrobiano, imunoestimulante, anti-inflamatório', latin: 'Tabebuia impetiginosa', name: 'Pau-d\'arco / Ipê-roxo', note: 'Planta nativa da América do Sul. A casca interna (alburno) é a parte medicinal — evitar a externa.', part: 'Casca interna (alburno)', time: '20–30 min' },
      { benefits: 'Analgésico (salicina = precursor da aspirina), anti-inflamatório, antipirético', latin: 'Salix alba', name: 'Salgueiro-branco', note: 'Contraindicado em alergia à aspirina e em crianças (risco de síndrome de Reye). A salicina tem efeito mais suave e prolongado que o ácido acetilsalicílico.', part: 'Casca seca', time: '20–30 min' },
      { benefits: 'Expectorante, anti-inflamatório, cicatrizante, balsâmico', latin: 'Anadenanthera colubrina', name: 'Angico', note: 'Muito usado na medicina popular do Nordeste brasileiro. Rico em taninos.', part: 'Casca do tronco', time: '15–20 min' },
      { benefits: 'Estimulante do sistema nervoso, afrodisíaco, antidepressivo leve', latin: 'Trichilia catigua / Erythroxylum catuaba', name: 'Catuaba', note: 'Existem várias espécies vendidas como "catuaba" no Brasil. A Trichilia catigua é a espécie com mais evidências científicas.', part: 'Casca', time: '20–30 min' },
      { benefits: 'Cardiotônico, reduz pressão arterial, antiarrítmico leve, ansiolítico', latin: 'Crataegus monogyna / laevigata', name: 'Espinheiro-branco', note: 'Uso cardiovascular bem documentado na medicina europeia. Não suspender medicamentos cardíacos sem orientação médica.', part: 'Casca e galhos jovens', time: '20–25 min' },
      { benefits: 'Demulcente, gastroprotetor, anti-inflamatório gastrointestinal, tosse seca', latin: 'Ulmus rubra', name: 'Olmo-escorregadio', note: 'A mucilagem se libera com temperatura moderada — não ferver excessivamente. Muito usado para gastrite e refluxo.', part: 'Casca interna em pó', time: '10–15 min' },
      { benefits: 'Anti-inflamatório, imunomodulador, antiviral, antiartrítico', latin: 'Uncaria tomentosa', name: 'Uncaria (Unha-de-gato)', note: 'Planta da Amazônia peruana. Rica em alcaloides oxindólicos. Contraindicada na gravidez e durante transplantes.', part: 'Casca', time: '30–40 min' },
    ],
    icon: '🪵',
  },
  {
    category: 'Sementes',
    description: 'Sementes duras precisam de fervura para liberar óleos voláteis e compostos fenólicos. Macerar ou levemente amassar antes de decoctar acelera a extração.',
    elements: [
      { benefits: 'Carminativo, digestivo, antioxidante, antimicrobiano, afrodisíaco', latin: 'Elettaria cardamomum', name: 'Cardamomo', note: 'Amassar levemente as cápsulas antes de adicionar à água para abrir o aroma. Uma das especiarias mais caras do mundo.', part: 'Cápsulas e sementes', time: '10–12 min' },
      { benefits: 'Hipoglicemiante, galactagogo (aumenta leite materno), anti-inflamatório, hipolipemiante', latin: 'Trigonella foenum-graecum', name: 'Feno-grego', note: 'Pode causar odor característico no suor e urina (solatona). Evitar em gravidez por estimular contrações.', part: 'Sementes inteiras ou trituradas', time: '15–20 min' },
      { benefits: 'Carminativa, antiespasmódica, expectorante, galactagoga', latin: 'Pimpinella anisum', name: 'Erva-doce (sementes)', note: 'Diferente do funcho (Foeniculum vulgare) — similar em sabor, mas plantas distintas. Ambas servem para decocção.', part: 'Sementes', time: '10–15 min' },
      { benefits: 'Digestivo, carminativo, antidiabético, antimicrobiano, anti-flatulência', latin: 'Cuminum cyminum', name: 'Cominho', note: 'Torrar levemente as sementes antes da decocção intensifica o sabor e a extração dos terpenos.', part: 'Sementes', time: '10–12 min' },
      { benefits: 'Carminativo, digestivo, hipoglicemiante, ansiolítico leve, antioxidante', latin: 'Coriandrum sativum', name: 'Coentro (sementes)', note: 'As sementes têm perfil fitoquímico muito diferente das folhas frescas. Levemente amadeirado e cítrico.', part: 'Sementes', time: '10–15 min' },
      { benefits: 'Digestiva, termogênica, aumenta biodisponibilidade de curcumina, antimicrobiana', latin: 'Piper nigrum', name: 'Pimenta-preta', note: 'A piperina inibe enzimas hepáticas (CYP3A4) — pode elevar concentração de alguns medicamentos. Sempre combinar com cúrcuma.', part: 'Grãos inteiros ou quebrados', time: '10–15 min' },
      { benefits: 'Expectorante, antiviral (shikimato → oseltamivir), carminativo, antimicrobiano', latin: 'Illicium verum', name: 'Anis-estrelado', note: 'Fonte original do ácido shikímico usado na síntese do Tamiflu. Não confundir com anis-estrelado japonês (Illicium anisatum), tóxico.', part: 'Estrelas secas com sementes', time: '15 min' },
      { benefits: 'Estimulante (cafeína + teobromina), melhora foco, reduz fadiga, antioxidante', latin: 'Paullinia cupana', name: 'Guaraná', note: 'Tem 2–3× mais cafeína que o café em peso. Contraindicado em hipertensão, arritmia e insônia.', part: 'Semente em pó ou bastão', time: '10–15 min' },
    ],
    icon: '🌱',
  },
  {
    category: 'Rizomas e Bulbos',
    description: 'Estruturas subterrâneas ricas em óleos essenciais, amidos medicinais e alcaloides. Cortar em fatias finas antes da decocção.',
    elements: [
      { benefits: 'Digestivo, anti-inflamatório, antimicrobiano, antiemético, carminativo', latin: 'Alpinia galanga', name: 'Galangal', note: 'Prima do gengibre, muito usada na culinária e medicina do Sudeste Asiático. Sabor mais picante e amadeirado que o gengibre.', part: 'Rizoma fresco ou seco', time: '15–20 min' },
      { benefits: 'Digestivo, calmante, anticonvulsivante leve, expectorante', latin: 'Acorus calamus', name: 'Cálamo-aromático', note: 'A variedade com 4 cromossomos (tetraploide, típica da Índia) contém β-asarona, potencialmente carcinogênica. Usar com cautela e por períodos curtos.', part: 'Rizoma seco', time: '15–20 min' },
      { benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', latin: 'Curcuma longa', name: 'Açafrão-da-terra (Cúrcuma)', note: 'Classificado tanto como raiz quanto como rizoma. O rizoma fresco é mais aromático que o pó seco.', part: 'Rizoma (ver também em Raízes)', time: '15–20 min' },
    ],
    icon: '🧅',
  },
  {
    category: 'Frutas e Cálices Secos',
    description: 'Cálices, bagas e frutos secos liberam antocianinas, vitamina C e ácidos orgânicos com fervura curta a moderada. Temperatura alta demais destrói alguns compostos.',
    elements: [
      { benefits: 'Anti-hipertensivo, diurético, hepatoprotetor, rico em antocianinas e vitamina C', latin: 'Hibiscus sabdariffa', name: 'Hibisco', note: 'Estudos clínicos mostram redução de 7–10 mmHg na pressão sistólica. Pode interagir com hidroxicloroquina.', part: 'Cálices secos', time: '10–15 min' },
      { benefits: 'Antiviral, imunoestimulante, anti-inflamatório, rico em antocianinas', latin: 'Sambucus nigra', name: 'Sabugueiro (frutos)', note: 'NUNCA usar bagas cruas ou ramos — contêm sambunigrina (cianogênica). Fervura destrói a toxina. Sementes devem ser coadas.', part: 'Bagas maduras frescas ou secas', time: '15–20 min' },
      { benefits: 'Cardiotônico, vasodilatador coronariano, ansiolítico, antioxidante', latin: 'Crataegus monogyna', name: 'Espinheiro (frutos)', note: 'Os frutos e as flores têm ação complementar. Uso cardíaco bem documentado na Europa.', part: 'Frutos (maçãs vermelhas) secos', time: '20–25 min' },
      { benefits: 'Rico em vitamina C (20× a laranja), anti-inflamatório, antioxidante, imunoestimulante', latin: 'Rosa canina', name: 'Rosa-mosqueta', note: 'Coar bem — as sementes têm pelos irritantes. A vitamina C é parcialmente destruída acima de 90°C.', part: 'Quadris (pseudo-frutos) secos', time: '15–20 min' },
      { benefits: 'Antipirética, antidiabética, hipolipemiante, antioxidante', latin: 'Morus nigra', name: 'Amora-preta', note: 'As folhas da amoreira também são usadas para diabetes tipo 2 (inibição da α-glucosidase).', part: 'Frutos e galhos', time: '15–20 min' },
      { benefits: 'Adaptógeno, hepatoprotetor, melhora performance cognitiva, antifadiga', latin: 'Schisandra chinensis', name: 'Schisandra', note: 'Chamada "baya de los cinco sabores" — apresenta simultaneamente azedo, amargo, doce, picante e salgado. Muito usada na MTC.', part: 'Bagas secas', time: '20–25 min' },
    ],
    icon: '🍒',
  },
  {
    category: 'Madeiras e Paus',
    description: 'Fragmentos de madeira, galhos e nós de plantas medicinais. Exigem o maior tempo de fervura — entre 30 e 60 minutos.',
    elements: [
      { benefits: 'Antifúngico (lapachol, β-lapachona), antimicrobiano, imunoestimulante', latin: 'Tabebuia impetiginosa', name: 'Lapacho / Pau-d\'arco', note: 'O cavacos (chips) de madeira são mais potentes que a casca em pó. Evitar em gravidez — pode ser abortivo em doses altas.', part: 'Cavacos da madeira interna', time: '30–45 min' },
      { benefits: 'Anti-inflamatório urinário, antimicrobiano (cistite), calmante, antisséptico', latin: 'Santalum album', name: 'Sândalo', note: 'O sândalo branco indiano é protegido por lei — verificar procedência sustentável.', part: 'Raspas e fragmentos', time: '20–30 min' },
      { benefits: 'Anti-inflamatório articular, diurético, depurativo, antirreumático', latin: 'Guaiacum officinale', name: 'Guayaco', note: 'Usado há séculos para artrite e gota na medicina europeia e indígena. Risco de hepatotoxicidade em uso crônico.', part: 'Resina e madeira', time: '30–40 min' },
    ],
    icon: '🪨',
  },
  {
    category: 'Algas e Cogumelos Medicinais',
    description: 'Cogumelos medicinais são resistentes e exigem fervura prolongada para liberar beta-glucanos e polissacarídeos ativos.',
    elements: [
      { benefits: 'Imunomodulador, adaptógeno, hepatoprotetor, anti-inflamatório, ansiolítico', latin: 'Ganoderma lucidum', name: 'Reishi', note: 'Sabor muito amargo. A decocção dupla (duas fervuras do mesmo material) é recomendada para máxima extração de triterpenóides.', part: 'Corpo de frutificação seco fatiado', time: '45–60 min' },
      { benefits: 'Antioxidante (ORAC altíssimo), imunomodulador, adaptógeno, anti-inflamatório', latin: 'Inonotus obliquus', name: 'Chaga', note: 'Parasita de bétulas — não é um cogumelo convencional. Pode interferir com anticoagulantes (rico em beta-glucanos).', part: 'Esclerótico seco fragmentado', time: '30–60 min' },
      { benefits: 'Imunomodulador (lentinana), hipolipemiante, antiviral, vitamina D2', latin: 'Lentinula edodes', name: 'Shiitake', note: 'Os talos são mais ricos em polissacarídeos que os chapéus — incluir na decocção.', part: 'Cogumelo seco inteiro ou em fatias', time: '20–30 min' },
      { benefits: 'Neuroprotetor (NGF), melhora memória e foco, anti-inflamatório intestinal', latin: 'Hericium erinaceus', name: 'Juba-de-leão', note: 'Uma das poucas substâncias naturais que estimula o fator de crescimento nervoso (NGF). Pesquisado para Alzheimer e neuropatia.', part: 'Corpo de frutificação seco', time: '20–30 min' },
    ],
    icon: '🍄',
  },
];

export function ArticleDecocao() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Decocção: elementos, técnica e usos</S.ArticleTitle>
      <ArticleTags tags={['Chás', 'Fitoterapia', 'Raízes', 'Cascas', 'Cogumelos', 'Adaptógenos']} />

      <S.Section>
        <S.H2>O que é decocção?</S.H2>
        <S.P>
          Decocção é o método de preparo em que as partes <strong>duras</strong> de uma planta — raízes, cascas, sementes, rizomas e madeiras — são <strong>fervidas em água</strong> por tempo prolongado para extrair compostos ativos que não se solubilizam com o simples contato com água quente.
        </S.P>
        <S.P>
          É a técnica indicada quando a matéria-prima é resistente o suficiente para suportar a fervura sem destruir seus princípios medicinais. Folhas, flores e ervas delicadas — que perdem os compostos voláteis com o calor excessivo — são mais bem preparadas por <strong>infusão</strong> (água quente sem fervura).
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Critério</th><th>Decocção</th><th>Infusão</th></tr>
          </thead>
          <tbody>
            <tr><td>Temperatura</td><td>90–100 °C (fervura)</td><td>70–90 °C (água quente)</td></tr>
            <tr><td>Tempo</td><td>10–60 minutos</td><td>3–10 minutos</td></tr>
            <tr><td>Partes da planta</td><td>Raízes, cascas, sementes, rizomas, madeiras, cogumelos</td><td>Folhas, flores, partes aéreas</td></tr>
            <tr><td>Por quê</td><td>Partes duras exigem mais energia para liberar compostos</td><td>Compostos voláteis evaporam com fervura</td></tr>
            <tr><td>Exemplos</td><td>Gengibre, canela, bardana, reishi</td><td>Camomila, hortelã, melissa, lavanda</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Como fazer uma decocção</S.H2>
        <S.Table>
          <thead>
            <tr><th>Passo</th><th>O que fazer</th><th>Por quê</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>1. Preparar</strong></td><td>Cortar raízes em fatias, esmagar sementes, quebrar cascas em pedaços</td><td>Aumenta a superfície de contato com a água</td></tr>
            <tr><td><strong>2. Proporção</strong></td><td>1–2 colheres de sopa (5–10 g) por 500 ml de água fria</td><td>Concentração padrão para uso medicinal diário</td></tr>
            <tr><td><strong>3. Partir do frio</strong></td><td>Adicionar o material à água fria e levar ao fogo junto</td><td>Extrai mais compostos do que adicionar à água quente</td></tr>
            <tr><td><strong>4. Ferver</strong></td><td>Levar à fervura e reduzir para fogo baixo</td><td>Fervura suave evita evaporação excessiva</td></tr>
            <tr><td><strong>5. Tempo</strong></td><td>Manter por 15–45 minutos conforme o material (ver tabelas abaixo)</td><td>Cada material tem um tempo ideal de extração</td></tr>
            <tr><td><strong>6. Coar</strong></td><td>Coar ainda quente e armazenar em vidro por até 24h</td><td>Evita fermentação e contaminação</td></tr>
          </tbody>
        </S.Table>
        <S.Callout $color="#e8f5e9">
          <strong>Decocção dupla (dupla extração):</strong> usada para cogumelos medicinais como reishi e chaga. Ferve-se o material duas vezes — a primeira extração libera polissacarídeos hidrossolúveis; a segunda, com álcool ou fervura mais longa, libera triterpenóides lipossolúveis. As duas extrações são combinadas ao final.
        </S.Callout>
      </S.Section>

      <S.Divider />

      {DECOC_CATEGORIES.map(cat => (
        <S.Section key={cat.category}>
          <S.H2>{cat.icon} {cat.category}</S.H2>
          <S.P>{cat.description}</S.P>
          <S.Table>
            <thead>
              <tr>
                <th>Elemento</th>
                <th>Nome científico</th>
                <th>Parte usada</th>
                <th>Benefícios principais</th>
                <th>Tempo de decocção</th>
              </tr>
            </thead>
            <tbody>
              {cat.elements.map(el => (
                <Fragment key={el.name}>
                  <tr>
                    <td><strong>{el.name}</strong></td>
                    <td><em>{el.latin}</em></td>
                    <td>{el.part}</td>
                    <td>{el.benefits}</td>
                    <td>{el.time}</td>
                  </tr>
                  {el.note && (
                    <tr>
                      <td colSpan={5} style={{ background: '#fafafa', color: '#666', fontSize: '0.82em', fontStyle: 'italic' }}>
                        ↳ {el.note}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </S.Table>
          <S.Divider />
        </S.Section>
      ))}

      <S.Section>
        <S.H2>Combinações clássicas</S.H2>
        <S.Table>
          <thead>
            <tr><th>Combinação</th><th>Elementos</th><th>Indicação</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Anti-inflamatória dourada</strong></td>
              <td>Cúrcuma + Gengibre + Pimenta-preta + Canela</td>
              <td>Dores articulares, inflamação crônica, recuperação pós-treino</td>
            </tr>
            <tr>
              <td><strong>Imunidade amazônica</strong></td>
              <td>Pau-d'arco + Equinácea + Astragalus</td>
              <td>Prevenção de infecções virais, pós-gripe, imunoestimulação</td>
            </tr>
            <tr>
              <td><strong>Sono e relaxamento</strong></td>
              <td>Valeriana + Espinheiro + Alcaçuz</td>
              <td>Insônia, ansiedade leve, tensão nervosa</td>
            </tr>
            <tr>
              <td><strong>Digestiva completa</strong></td>
              <td>Gengibre + Cardamomo + Erva-doce + Cominho</td>
              <td>Dispepsia, flatulência, digestão lenta, náusea</td>
            </tr>
            <tr>
              <td><strong>Adaptogênica andina</strong></td>
              <td>Astragalus + Eleutero + Schisandra</td>
              <td>Fadiga crônica, estresse, performance cognitiva e física</td>
            </tr>
            <tr>
              <td><strong>Cogumelos da longevidade</strong></td>
              <td>Reishi + Chaga + Juba-de-leão</td>
              <td>Imunomodulação, proteção neurológica, adaptação ao estresse</td>
            </tr>
            <tr>
              <td><strong>Cardiovascular</strong></td>
              <td>Espinheiro (frutos + casca) + Hibisco + Salgueiro</td>
              <td>Hipertensão leve, circulação, proteção cardíaca</td>
            </tr>
            <tr>
              <td><strong>Depurativa hepática</strong></td>
              <td>Dente-de-leão + Bardana + Alcaçuz</td>
              <td>Suporte hepático, pele, depuração</td>
            </tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      <S.Section>
        <S.H2>Cuidados gerais</S.H2>
        <S.Callout $color="#ffcdd2">
          <strong>Plantas medicinais são biologicamente ativas.</strong> Consulte um profissional de saúde antes de usar decocções para condições médicas específicas, especialmente se você:
          <ul style={{ marginTop: 8, paddingLeft: 20 }}>
            <li>Usa medicamentos de uso contínuo (risco de interações)</li>
            <li>Está grávida ou amamentando</li>
            <li>Tem doenças hepáticas, renais ou autoimunes</li>
            <li>Pretende usar por mais de 3–4 semanas consecutivas</li>
          </ul>
        </S.Callout>
        <S.Table>
          <thead>
            <tr><th>Interação importante</th><th>Planta</th><th>Medicamento</th></tr>
          </thead>
          <tbody>
            <tr><td>Potencializa anticoagulação</td><td>Chaga, espinheiro, salgueiro</td><td>Warfarina, aspirina, heparinas</td></tr>
            <tr><td>Retém sódio / eleva pressão</td><td>Alcaçuz (dose alta)</td><td>Anti-hipertensivos</td></tr>
            <tr><td>Reduz glicemia (cautela com insulina)</td><td>Feno-grego, canela, amora</td><td>Insulina, hipoglicemiantes orais</td></tr>
            <tr><td>Estimula sistema imune (cuidado em autoimunes)</td><td>Equinácea, astragalus</td><td>Imunossupressores (transplantados, lúpus)</td></tr>
            <tr><td>Inibe CYP3A4 (eleva nível de fármacos)</td><td>Pimenta-preta (piperina)</td><td>Estatinas, antifúngicos, antirretrovirais</td></tr>
          </tbody>
        </S.Table>
      </S.Section>
    </S.ArticleWrapper>
  );
}

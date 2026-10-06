import * as S from '../styles';

/* ============================================================
   Decocção Article
   ============================================================ */

interface DecocElement {
  name: string;
  latin: string;
  part: string;
  benefits: string;
  time: string;
  note?: string;
}

interface DecocCategory {
  category: string;
  icon: string;
  description: string;
  elements: DecocElement[];
}

const DECOC_CATEGORIES: DecocCategory[] = [
  {
    category: 'Raízes',
    icon: '🌿',
    description: 'A parte mais dura da planta — exige fervura prolongada para liberar os compostos ativos. Proporção típica: 1–2 col. sopa por 500 ml, 20–40 min.',
    elements: [
      { name: 'Gengibre', latin: 'Zingiber officinale', part: 'Rizoma fresco ou seco', benefits: 'Anti-inflamatório, digestivo, antiemético, termogênico', time: '10–15 min', note: 'Cortar em rodelas finas acelera a extração. Combina bem com canela e cúrcuma.' },
      { name: 'Cúrcuma', latin: 'Curcuma longa', part: 'Rizoma fresco ou em pó', benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', time: '15–20 min', note: 'Adicionar pimenta-preta aumenta a biodisponibilidade da curcumina em ~2.000%.' },
      { name: 'Alcaçuz', latin: 'Glycyrrhiza glabra', part: 'Raiz seca', benefits: 'Expectorante, anti-inflamatório, gastroprotetor, adoçante natural', time: '15–20 min', note: 'Contraindicado em hipertensão — a glicirrizina retém sódio. Limite: 3–5 g/dia.' },
      { name: 'Valeriana', latin: 'Valeriana officinalis', part: 'Raiz e rizoma secos', benefits: 'Sedativo suave, ansiolítico, melhora a qualidade do sono', time: '15 min', note: 'Eficácia acumulativa — efeito pleno após 2–4 semanas de uso regular.' },
      { name: 'Equinácea', latin: 'Echinacea purpurea / angustifolia', part: 'Raiz seca', benefits: 'Imunoestimulante, antiviral, reduz duração de resfriados', time: '20–25 min', note: 'Usar no início dos sintomas por no máximo 10 dias. Evitar em doenças autoimunes.' },
      { name: 'Astragalus', latin: 'Astragalus membranaceus', part: 'Raiz seca em fatias', benefits: 'Adaptógeno, imunomodulador, antienvelhecimento (telômeros)', time: '30–40 min', note: 'Raiz muito dura — fervura longa é essencial. Popular na medicina chinesa como Huang Qi.' },
      { name: 'Garra-do-diabo', latin: 'Harpagophytum procumbens', part: 'Raiz secundária seca', benefits: 'Anti-inflamatório articular, analgésico, reduz dor lombar', time: '20–30 min', note: 'Contraindicado em úlceras gástricas (estimula secreção ácida). Origem: sul da África.' },
      { name: 'Bardana', latin: 'Arctium lappa', part: 'Raiz fresca ou seca', benefits: 'Depurativo, diurético, antimicrobiano, melhora acne e psoríase', time: '20 min', note: 'Muito comum na fitoterapia brasileira para "purificar o sangue". Também consumida como alimento no Japão (gobo).' },
      { name: 'Angélica', latin: 'Angelica archangelica', part: 'Raiz seca', benefits: 'Carminativa, digestiva, espasmolítica, expectorante', time: '15–20 min', note: 'Fotossensibilizante — evitar exposição solar após uso prolongado. Contraindicada na gravidez.' },
      { name: 'Eleutero', latin: 'Eleutherococcus senticosus', part: 'Raiz seca', benefits: 'Adaptógeno, reduz fadiga, melhora performance cognitiva e física', time: '25–30 min', note: 'Chamado de "ginseng siberiano" (sem ser ginseng verdadeiro). Não usar por mais de 3 meses sem pausa.' },
      { name: 'Dente-de-leão', latin: 'Taraxacum officinale', part: 'Raiz torrada ou seca', benefits: 'Colerético, diurético, depurativo hepático, prebiótico (inulina)', time: '15–20 min', note: 'A raiz torrada faz um chá com aroma similar ao café — usada como substituto sem cafeína.' },
      { name: 'Marapuama', latin: 'Ptychopetalum olacoides', part: 'Raiz e casca', benefits: 'Tônico nervoso, afrodisíaco, estimulante cognitivo, anti-fadiga', time: '30–40 min', note: 'Planta nativa da Amazônia, usada há séculos por povos indígenas. Também chamada de "potency wood".' },
    ],
  },
  {
    category: 'Cascas',
    icon: '🪵',
    description: 'Cascas de tronco e galhos contêm taninos, alcaloides e óleos essenciais em concentração alta. Proporção: 1–2 col. sopa por 500 ml, 20–35 min.',
    elements: [
      { name: 'Canela-do-ceilão', latin: 'Cinnamomum verum', part: 'Casca em pau ou em raspas', benefits: 'Hipoglicemiante, digestiva, antimicrobiana, carminativa, termogênica', time: '15–20 min', note: 'Preferir canela-do-ceilão (C. verum) à canela-da-china (C. cassia) — a cassia tem mais cumarina, hepatotóxica em doses altas.' },
      { name: 'Pau-d\'arco / Ipê-roxo', latin: 'Tabebuia impetiginosa', part: 'Casca interna (alburno)', benefits: 'Antifúngico, antimicrobiano, imunoestimulante, anti-inflamatório', time: '20–30 min', note: 'Planta nativa da América do Sul. A casca interna (alburno) é a parte medicinal — evitar a externa.' },
      { name: 'Salgueiro-branco', latin: 'Salix alba', part: 'Casca seca', benefits: 'Analgésico (salicina = precursor da aspirina), anti-inflamatório, antipirético', time: '20–30 min', note: 'Contraindicado em alergia à aspirina e em crianças (risco de síndrome de Reye). A salicina tem efeito mais suave e prolongado que o ácido acetilsalicílico.' },
      { name: 'Angico', latin: 'Anadenanthera colubrina', part: 'Casca do tronco', benefits: 'Expectorante, anti-inflamatório, cicatrizante, balsâmico', time: '15–20 min', note: 'Muito usado na medicina popular do Nordeste brasileiro. Rico em taninos.' },
      { name: 'Catuaba', latin: 'Trichilia catigua / Erythroxylum catuaba', part: 'Casca', benefits: 'Estimulante do sistema nervoso, afrodisíaco, antidepressivo leve', time: '20–30 min', note: 'Existem várias espécies vendidas como "catuaba" no Brasil. A Trichilia catigua é a espécie com mais evidências científicas.' },
      { name: 'Espinheiro-branco', latin: 'Crataegus monogyna / laevigata', part: 'Casca e galhos jovens', benefits: 'Cardiotônico, reduz pressão arterial, antiarrítmico leve, ansiolítico', time: '20–25 min', note: 'Uso cardiovascular bem documentado na medicina europeia. Não suspender medicamentos cardíacos sem orientação médica.' },
      { name: 'Olmo-escorregadio', latin: 'Ulmus rubra', part: 'Casca interna em pó', benefits: 'Demulcente, gastroprotetor, anti-inflamatório gastrointestinal, tosse seca', time: '10–15 min', note: 'A mucilagem se libera com temperatura moderada — não ferver excessivamente. Muito usado para gastrite e refluxo.' },
      { name: 'Uncaria (Unha-de-gato)', latin: 'Uncaria tomentosa', part: 'Casca', benefits: 'Anti-inflamatório, imunomodulador, antiviral, antiartrítico', time: '30–40 min', note: 'Planta da Amazônia peruana. Rica em alcaloides oxindólicos. Contraindicada na gravidez e durante transplantes.' },
    ],
  },
  {
    category: 'Sementes',
    icon: '🌱',
    description: 'Sementes duras precisam de fervura para liberar óleos voláteis e compostos fenólicos. Macerar ou levemente amassar antes de decoctar acelera a extração.',
    elements: [
      { name: 'Cardamomo', latin: 'Elettaria cardamomum', part: 'Cápsulas e sementes', benefits: 'Carminativo, digestivo, antioxidante, antimicrobiano, afrodisíaco', time: '10–12 min', note: 'Amassar levemente as cápsulas antes de adicionar à água para abrir o aroma. Uma das especiarias mais caras do mundo.' },
      { name: 'Feno-grego', latin: 'Trigonella foenum-graecum', part: 'Sementes inteiras ou trituradas', benefits: 'Hipoglicemiante, galactagogo (aumenta leite materno), anti-inflamatório, hipolipemiante', time: '15–20 min', note: 'Pode causar odor característico no suor e urina (solatona). Evitar em gravidez por estimular contrações.' },
      { name: 'Erva-doce (sementes)', latin: 'Pimpinella anisum', part: 'Sementes', benefits: 'Carminativa, antiespasmódica, expectorante, galactagoga', time: '10–15 min', note: 'Diferente do funcho (Foeniculum vulgare) — similar em sabor, mas plantas distintas. Ambas servem para decocção.' },
      { name: 'Cominho', latin: 'Cuminum cyminum', part: 'Sementes', benefits: 'Digestivo, carminativo, antidiabético, antimicrobiano, anti-flatulência', time: '10–12 min', note: 'Torrar levemente as sementes antes da decocção intensifica o sabor e a extração dos terpenos.' },
      { name: 'Coentro (sementes)', latin: 'Coriandrum sativum', part: 'Sementes', benefits: 'Carminativo, digestivo, hipoglicemiante, ansiolítico leve, antioxidante', time: '10–15 min', note: 'As sementes têm perfil fitoquímico muito diferente das folhas frescas. Levemente amadeirado e cítrico.' },
      { name: 'Pimenta-preta', latin: 'Piper nigrum', part: 'Grãos inteiros ou quebrados', benefits: 'Digestiva, termogênica, aumenta biodisponibilidade de curcumina, antimicrobiana', time: '10–15 min', note: 'A piperina inibe enzimas hepáticas (CYP3A4) — pode elevar concentração de alguns medicamentos. Sempre combinar com cúrcuma.' },
      { name: 'Anis-estrelado', latin: 'Illicium verum', part: 'Estrelas secas com sementes', benefits: 'Expectorante, antiviral (shikimato → oseltamivir), carminativo, antimicrobiano', time: '15 min', note: 'Fonte original do ácido shikímico usado na síntese do Tamiflu. Não confundir com anis-estrelado japonês (Illicium anisatum), tóxico.' },
      { name: 'Guaraná', latin: 'Paullinia cupana', part: 'Semente em pó ou bastão', benefits: 'Estimulante (cafeína + teobromina), melhora foco, reduz fadiga, antioxidante', time: '10–15 min', note: 'Tem 2–3× mais cafeína que o café em peso. Contraindicado em hipertensão, arritmia e insônia.' },
    ],
  },
  {
    category: 'Rizomas e Bulbos',
    icon: '🧅',
    description: 'Estruturas subterrâneas ricas em óleos essenciais, amidos medicinais e alcaloides. Cortar em fatias finas antes da decocção.',
    elements: [
      { name: 'Galangal', latin: 'Alpinia galanga', part: 'Rizoma fresco ou seco', benefits: 'Digestivo, anti-inflamatório, antimicrobiano, antiemético, carminativo', time: '15–20 min', note: 'Prima do gengibre, muito usada na culinária e medicina do Sudeste Asiático. Sabor mais picante e amadeirado que o gengibre.' },
      { name: 'Cálamo-aromático', latin: 'Acorus calamus', part: 'Rizoma seco', benefits: 'Digestivo, calmante, anticonvulsivante leve, expectorante', time: '15–20 min', note: 'A variedade com 4 cromossomos (tetraploide, típica da Índia) contém β-asarona, potencialmente carcinogênica. Usar com cautela e por períodos curtos.' },
      { name: 'Açafrão-da-terra (Cúrcuma)', latin: 'Curcuma longa', part: 'Rizoma (ver também em Raízes)', benefits: 'Anti-inflamatório (curcumina), antioxidante, hepatoprotetor', time: '15–20 min', note: 'Classificado tanto como raiz quanto como rizoma. O rizoma fresco é mais aromático que o pó seco.' },
    ],
  },
  {
    category: 'Frutas e Cálices Secos',
    icon: '🍒',
    description: 'Cálices, bagas e frutos secos liberam antocianinas, vitamina C e ácidos orgânicos com fervura curta a moderada. Temperatura alta demais destrói alguns compostos.',
    elements: [
      { name: 'Hibisco', latin: 'Hibiscus sabdariffa', part: 'Cálices secos', benefits: 'Anti-hipertensivo, diurético, hepatoprotetor, rico em antocianinas e vitamina C', time: '10–15 min', note: 'Estudos clínicos mostram redução de 7–10 mmHg na pressão sistólica. Pode interagir com hidroxicloroquina.' },
      { name: 'Sabugueiro (frutos)', latin: 'Sambucus nigra', part: 'Bagas maduras frescas ou secas', benefits: 'Antiviral, imunoestimulante, anti-inflamatório, rico em antocianinas', time: '15–20 min', note: 'NUNCA usar bagas cruas ou ramos — contêm sambunigrina (cianogênica). Fervura destrói a toxina. Sementes devem ser coadas.' },
      { name: 'Espinheiro (frutos)', latin: 'Crataegus monogyna', part: 'Frutos (maçãs vermelhas) secos', benefits: 'Cardiotônico, vasodilatador coronariano, ansiolítico, antioxidante', time: '20–25 min', note: 'Os frutos e as flores têm ação complementar. Uso cardíaco bem documentado na Europa.' },
      { name: 'Rosa-mosqueta', latin: 'Rosa canina', part: 'Quadris (pseudo-frutos) secos', benefits: 'Rico em vitamina C (20× a laranja), anti-inflamatório, antioxidante, imunoestimulante', time: '15–20 min', note: 'Coar bem — as sementes têm pelos irritantes. A vitamina C é parcialmente destruída acima de 90°C.' },
      { name: 'Amora-preta', latin: 'Morus nigra', part: 'Frutos e galhos', benefits: 'Antipirética, antidiabética, hipolipemiante, antioxidante', time: '15–20 min', note: 'As folhas da amoreira também são usadas para diabetes tipo 2 (inibição da α-glucosidase).' },
      { name: 'Schisandra', latin: 'Schisandra chinensis', part: 'Bagas secas', benefits: 'Adaptógeno, hepatoprotetor, melhora performance cognitiva, antifadiga', time: '20–25 min', note: 'Chamada "baya de los cinco sabores" — apresenta simultaneamente azedo, amargo, doce, picante e salgado. Muito usada na MTC.' },
    ],
  },
  {
    category: 'Madeiras e Paus',
    icon: '🪨',
    description: 'Fragmentos de madeira, galhos e nós de plantas medicinais. Exigem o maior tempo de fervura — entre 30 e 60 minutos.',
    elements: [
      { name: 'Lapacho / Pau-d\'arco', latin: 'Tabebuia impetiginosa', part: 'Cavacos da madeira interna', benefits: 'Antifúngico (lapachol, β-lapachona), antimicrobiano, imunoestimulante', time: '30–45 min', note: 'O cavacos (chips) de madeira são mais potentes que a casca em pó. Evitar em gravidez — pode ser abortivo em doses altas.' },
      { name: 'Sândalo', latin: 'Santalum album', part: 'Raspas e fragmentos', benefits: 'Anti-inflamatório urinário, antimicrobiano (cistite), calmante, antisséptico', time: '20–30 min', note: 'O sândalo branco indiano é protegido por lei — verificar procedência sustentável.' },
      { name: 'Guayaco', latin: 'Guaiacum officinale', part: 'Resina e madeira', benefits: 'Anti-inflamatório articular, diurético, depurativo, antirreumático', time: '30–40 min', note: 'Usado há séculos para artrite e gota na medicina europeia e indígena. Risco de hepatotoxicidade em uso crônico.' },
    ],
  },
  {
    category: 'Algas e Cogumelos Medicinais',
    icon: '🍄',
    description: 'Cogumelos medicinais são resistentes e exigem fervura prolongada para liberar beta-glucanos e polissacarídeos ativos.',
    elements: [
      { name: 'Reishi', latin: 'Ganoderma lucidum', part: 'Corpo de frutificação seco fatiado', benefits: 'Imunomodulador, adaptógeno, hepatoprotetor, anti-inflamatório, ansiolítico', time: '45–60 min', note: 'Sabor muito amargo. A decocção dupla (duas fervuras do mesmo material) é recomendada para máxima extração de triterpenóides.' },
      { name: 'Chaga', latin: 'Inonotus obliquus', part: 'Esclerótico seco fragmentado', benefits: 'Antioxidante (ORAC altíssimo), imunomodulador, adaptógeno, anti-inflamatório', time: '30–60 min', note: 'Parasita de bétulas — não é um cogumelo convencional. Pode interferir com anticoagulantes (rico em beta-glucanos).' },
      { name: 'Shiitake', latin: 'Lentinula edodes', part: 'Cogumelo seco inteiro ou em fatias', benefits: 'Imunomodulador (lentinana), hipolipemiante, antiviral, vitamina D2', time: '20–30 min', note: 'Os talos são mais ricos em polissacarídeos que os chapéus — incluir na decocção.' },
      { name: 'Juba-de-leão', latin: 'Hericium erinaceus', part: 'Corpo de frutificação seco', benefits: 'Neuroprotetor (NGF), melhora memória e foco, anti-inflamatório intestinal', time: '20–30 min', note: 'Uma das poucas substâncias naturais que estimula o fator de crescimento nervoso (NGF). Pesquisado para Alzheimer e neuropatia.' },
    ],
  },
];

export function ArticleDecocao() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Decocção: elementos, técnica e usos</S.ArticleTitle>
      <S.ArticleTagRow>
        {['Chás', 'Fitoterapia', 'Raízes', 'Cascas', 'Cogumelos', 'Adaptógenos'].map(t => (
          <S.Tag key={t}>{t}</S.Tag>
        ))}
      </S.ArticleTagRow>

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
                <>
                  <tr key={el.name}>
                    <td><strong>{el.name}</strong></td>
                    <td><em>{el.latin}</em></td>
                    <td>{el.part}</td>
                    <td>{el.benefits}</td>
                    <td>{el.time}</td>
                  </tr>
                  {el.note && (
                    <tr key={el.name + '-note'}>
                      <td colSpan={5} style={{ fontSize: '0.82em', color: '#666', background: '#fafafa', fontStyle: 'italic' }}>
                        ↳ {el.note}
                      </td>
                    </tr>
                  )}
                </>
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

import { useEffect, useRef } from 'react';
import * as S from '../styles';
import { ArticleTags } from '../components/ArticleTags';

/* ============================================================
   Vitamin Structures Article
   ============================================================ */

function MoleculeCanvas({ height = 260, smiles, width = 400 }: { height?: number; smiles: string; width?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let live = true;
    import('smiles-drawer').then((mod) => {
      if (!live || !canvasRef.current) return;
      const SD = mod.default;
      const drawer = new SD.Drawer({ compactDrawing: false, height, width });
      SD.parse(smiles, (tree) => {
        if (live && canvasRef.current) drawer.draw(tree, canvasRef.current, 'light', false);
      }, () => {});
    });
    return () => { live = false; };
  }, [smiles, width, height]);

  return (
    <S.MoleculeWrap>
      <canvas ref={canvasRef} height={height} width={width} />
    </S.MoleculeWrap>
  );
}

interface VitaminChem {
  bioSynth: string;
  canvasHeight?: number;
  curiosity?: string;
  feature: string;
  formula: string;
  id: string;
  indSynth: string;
  mw: string;
  name: string;
  smiles: string | null;
  smilesNote?: string;
}

interface VitaminGroup {
  group: string;
  vitamins: VitaminChem[];
}

const VITAMIN_CHEM: VitaminGroup[] = [
  {
    group: 'Lipossolúveis',
    vitamins: [
      {
        bioSynth: 'Humanos NÃO sintetizam de novo. Rota animal: retinol direto (fígado, gema). Rota vegetal: a enzima BCO1 (β-caroteno-15,15′-dioxigenase) cliva o β-caroteno oxidativamente no enterócito → 2 retinal → retinol + esterificação → ésteres de retinila (armazenamento hepático).',
        curiosity: 'Primeira vitamina isolada e cristalizada (1937). Sob deficiência, o 11-cis-retinal não é regenerado → cegueira noturna. Excesso de suplemento de retinol causa hipertensão intracraniana — o β-caroteno de vegetais não tem esse risco.',
        feature: 'Anel ciclo-hexeno com dois grupos metila + cadeia polienóica com 4 duplas conjugadas (cromóforo). A conjugação permite a isomerização 11-cis → all-trans que dispara o impulso nervoso na visão.',
        formula: 'C₂₀H₃₀O',
        id: 'A',
        indSynth: 'Síntese total de Roche/BASF a partir de β-ionona (C₁₃) + unidades C₅ isopreno via condensação aldólica + reação de Wittig. Rendimento industrial acima de 80 %. Produção mundial: ~5.000 t/ano.',
        mw: '286,45 g/mol',
        name: 'Vitamina A — Retinol',
        smiles: 'OCC=C(C)C=CC=C(C)C=CC1=C(C)CCCC1(C)C',
      },
      {
        bioSynth: '7-desidrocolesterol (pele) —UV→ pré-D₃ —calor→ colecalciferol → fígado: 25-hidroxilação (CYP2R1) → 25(OH)D₃ → rim: 1α-hidroxilação (CYP27B1) → calcitriol. Cada etapa é regulada hormonalmente (PTH, FGF23, Ca²⁺).',
        curiosity: 'Tecnicamente é um hormônio, não uma vitamina: sintetizado endogenamente e age via receptores nucleares (VDR) em >30 tecidos. Deficiência é epidêmica em populações de baixa exposição solar e está associada a raquitismo, osteoporose, imunossupressão e risco cardiovascular.',
        feature: 'Único nutriente sintetizado pelo próprio corpo via luz solar. É um secosteróide: o anel B do 7-desidrocolesterol é clivado por UV (290–315 nm), gerando uma triene aberta. A forma ativa, calcitriol [1,25(OH)₂D₃], tem dois OH adicionais nos carbonos C-1α e C-25.',
        formula: 'C₂₇H₄₄O',
        id: 'D3',
        indSynth: 'Irradiação UV de 7-desidrocolesterol extraído de lanolina de lã. D₃ vegana: extrato de líquen Cladonia rangiferina ou ergosterol de levedura irradiado (gera D₂/ergocalciferol). GMOs de Saccharomyces cerevisiae produtores de 7-DHC são pesquisados.',
        mw: '384,64 g/mol',
        name: 'Vitamina D₃ — Colecalciferol',
        smiles: 'C[C@H](CCCC(C)C)[C@H]1CCC2=CC(=C/C=C3\\C[C@@H](O)CCC3=C)[C@@]2(C)C1',
        smilesNote: 'Secosteróide: anel B do esqueleto esteroidal aberto por fotólise UV. Abaixo: anel A com OH (C-3) e metileno exo (C-10=CH₂); triene conjugado; anéis C+D intactos; cadeia lateral isopropílica.',
      },
      {
        bioSynth: 'EXCLUSIVAMENTE sintetizada por plantas e algas em cloroplastos. Via: tirosina → ácido homogentísico (HGA) + fitil-PP (via MEP, de plastídio) → MPBQ → tocoferol (tocoferol ciclase VTE1 fecha o anel). Animais carecem dessa via.',
        curiosity: 'Um α-tocoferol pode neutralizar até 1.000 radicais peroxila de lipídios antes de ser oxidado — e é então regenerado pela vitamina C (ácido ascórbico reduz o radical tocoferoxila de volta a tocoferol). Esse ciclo redox vitamina E ↔ C explica a sinergia entre as duas vitaminas.',
        feature: 'Anel cromanol (benzeno + diidranopirano com OH fenólico) + cadeia fitila saturada de 16 C. O H do OH fenólico é o doador de elétron ao radical peroxila de lipídios de membrana — mecanismo da antioxidação. Produz radical tocoferoxila estável, regenerado pela vitamina C.',
        formula: 'C₂₉H₅₀O₂',
        id: 'E',
        indSynth: 'Condensação de trimetil-hidroquinona (TMHQ) com isofitol → α-tocoferol racêmico (all-rac). O produto natural RRR-α é 1,36× mais potente que o sintético. Fermentação com GMOs de levedura é pesquisada para produção de RRR.',
        mw: '430,71 g/mol',
        name: 'Vitamina E — α-Tocoferol',
        smiles: 'Cc1c(C)c2c(c(C)c1O)CCC(C)(CCCC(C)CCCC(C)CCCC(C)C)O2',
      },
      {
        bioSynth: 'K₁ em plantas: cadeia fitil via mevalonato + núcleo naftoquinona via o-succinilbenzoato (metabolismo do corismato). K₂ (menaquinona-n): bactérias intestinais (Bacteroides, Bifidobacterium) sintetizam via cadeia poli-isoprenil-PP. Humanos convertem K₁→MK-4 (K₂) em tecidos via geranil-geranil-PP.',
        curiosity: 'Warfarina (rodenticida/anticoagulante) bloqueia a VKOR (vitamina K epóxido redutase), travando o ciclo. Por isso pacientes em warfarina devem manter ingestão de K₁ estável — não zero, mas constante — para estabilizar o INR.',
        feature: 'Núcleo 2-metil-1,4-naftoquinona (menadiona) + cadeia fitil em C-3. O grupo quinona passa por ciclo redox: quinona → hidroquinona (KH₂) → epóxido de vitamina K → quinona novamente. Esse ciclo, acoplado à carboxilase GGCX, γ-carboxila resíduos de Glu em fatores II, VII, IX e X da coagulação.',
        formula: 'C₃₁H₄₆O₂',
        id: 'K',
        indSynth: 'K₁: condensação de menadiol com fitol (acilação de Friedel-Crafts). MK-4: síntese a partir de menadiona + álcool geranil-geraniol. MK-7: fermentação com Bacillus subtilis natto (≥1 mg/g natto seco). Produção global: ~150 t/ano.',
        mw: '450,70 g/mol',
        name: 'Vitamina K₁ — Filoquinona',
        smiles: 'CC1=CC(=O)c2ccccc2C1=O',
        smilesNote: 'Exibindo o núcleo naftoquinona (menadiona/K₃) — a K₁ completa tem cadeia fitil C₂₀ saturada na posição C-3.',
      },
    ],
  },
  {
    group: 'Hidrossolúveis',
    vitamins: [
      {
        bioSynth: 'Maioria dos mamíferos: glucose-6-P → D-glucuronato → L-gulonato → L-gulonolactona → L-ascorbato (L-gulonolactona oxidase, GULO). HUMANOS, primatas e cobaias têm o gene GULO como pseudogene (mutação ~61 Ma, Eoceno médio). Cabras produzem 13 g/dia; humanos precisam de 75–90 mg/dia via dieta.',
        curiosity: 'James Lind demonstrou em 1747 que cítricos curavam escorbuto — sem saber que era vitamina C. A vitamina C é necessária para hidroxilar as prolinase lisinas do pró-colágeno; sem ela, o colágeno é instável → vasos, gengivas e feridas colapsam.',
        feature: 'γ-Butirolactona com sistema enediol em C-2/C-3 (pKa₁ = 4,17). O enediol ioniza em pH fisiológico → ascorbato. A oxidação de dois elétrons gera desidroascorbato (reversível). Cofator das 8 prolil/lisil-hidroxilases que estabilizam o colágeno, da dopamina β-hidroxilase, e de três dioxigenases mitocondriais.',
        formula: 'C₆H₈O₆',
        id: 'C',
        indSynth: 'Processo Reichstein (1933 — ainda dominante): glucose → sorbitol (hidrogenação Ni) → L-sorbose (Gluconobacter oxydans, fermentação) → diacetona-sorbose (acetona/H₂SO₄) → ácido 2-ceto-L-gulônico → L-ascorbato (lactonização ácida). Processo moderno de 2 fermentações (Ketogulonicigenium + Bacillus megaterium) reduz etapas químicas.',
        mw: '176,12 g/mol',
        name: 'Vitamina C — Ácido Ascórbico',
        smiles: 'OCC(O)C1OC(=O)C(O)=C1O',
      },
      {
        bioSynth: 'Plantas, fungos e bactérias sintetizam; animais não. Em bactérias (E. coli): HMP-PP (derivado de AIR, intermediário das purinas, via ThiC) + HET-P (de gliceraldeído-3-P + piruvato, via DXP/ThiGH) → tiamina monofosfato (ThiE) → tiamina (fosfatase ThiD). Fungos e plantas têm vias homólogas divergentes.',
        curiosity: 'Deficiência severa = beribéri (paralisia periférica + insuficiência cardíaca) ou síndrome de Wernicke-Korsakoff em alcóolicos (encefalopatia aguda + amnésia crônica). O álcool inibe a absorção intestinal de B₁ e a ativação hepática de tiamina → TPP.',
        feature: 'Dois heterociclos unidos por CH₂: pirimidina (aminada em C-4) + tiazólio (N⁺ quaternário com S). O C-2 do tiazólio (pKa ≈ 18) forma o ílion tiamínico que ataca grupos carbonila. Forma ativa: TPP (tiamina pirofosfato), coenzima de piruvato desidrogenase, α-cetoglutarato desidrogenase e transcetolase.',
        formula: 'C₁₂H₁₇N₄OS⁺',
        id: 'B1',
        indSynth: 'Síntese química total: cianoguanidina + acetilacetona → pirimidinamina (anel esquerdo); bromopentanona + tioformamida → tiazol (anel direito); acoplamento Maillard + HBr → cloreto de tiamina (5–6 etapas). Produção: ~5.000 t/ano; China responde por >90 %.',
        mw: '265,35 g/mol',
        name: 'Vitamina B1 — Tiamina',
        smiles: 'Cc1ncc(C[n+]2csc(N)c2C)c(N)n1',
      },
      {
        bioSynth: 'Plantas, fungos e bactérias via GTP: GTP-cicloidrolase II abre o anel guanosídico → DHBP + formiamida → DMRL → araboflanosil-PP → ribitol → riboflavina. O N-1 do anel pteridínico provém do N-1 do GTP — insight mecanístico fundamental.',
        curiosity: 'Urina amarelo-intenso após suplemento de B₂ é riboflavina livre excretada — completamente inofensivo. O intestino absorve no máximo ~27 mg por dose via transportador saturável; doses maiores vão para a urina sem aproveitamento.',
        feature: 'Sistema tricíclico isoaloxazínico: xileno + pirazina + pirimidinadiona. N-1 e N-5 formam o par redox FAD/FADH₂ e FMN/FMNH₂ — transportadores de 2e⁻ essenciais na cadeia respiratória mitocondrial. O ribitol (N-10) ancora a molécula ao sítio ativo das flavoproteínas.',
        formula: 'C₁₇H₂₀N₄O₆',
        id: 'B2',
        indSynth: 'Fermentação industrial: Ashbya gossypii (fungo ascomiceto superprodutor natural, >25 g/L), Bacillus subtilis GMO (>20 g/L) e Candida famata. Substituiu a síntese química quase completamente desde os anos 1990. Riboflavina = corante alimentar E101 (amarelo natural).',
        mw: '376,36 g/mol',
        name: 'Vitamina B2 — Riboflavina',
        smiles: 'Cc1cc2nc3c(=O)[nH]c(=O)nc3n(CC(O)CO)c2cc1C',
      },
      {
        bioSynth: 'Humanos convertem triptofano → quinurenina → ácido 3-OH-antranílico → ácido quinolínico → NAMN → NAD⁺ (taxa: 60 mg Trp ≈ 1 mg niacina equivalente). Bactérias sintetizam de novo via aspartato + DHAP → ácido quinolínico (via diferente). Dependência alimentar persiste pois a conversão humana é ineficiente.',
        curiosity: 'Deficiência provoca pelagra (4D: Dermatite, Diarreia, Demência, Morte) — endêmica em populações dependentes de milho sem nixtamalização. O milho tem niacitina (niacina ligada a polissacarídeos), biologicamente insolúvel; a cal (Ca(OH)₂) da nixtamalização hidrolisa esse vínculo e libera a vitamina.',
        feature: 'Anel piridínico com grupo carboxila em C-3 — a vitamina com menor massa molecular. A nicotinamida (amida da niacina) forma o grupo funcional redox de NAD⁺ e NADP⁺: o N do anel piridínico aceita H⁻ (íon hidreto) em >400 reações redox celulares (glicólise, β-oxidação, ciclo de Krebs).',
        formula: 'C₆H₅NO₂',
        id: 'B3',
        indSynth: 'Oxidação catalítica de 3-metilpiridina (β-picoline) com V₂O₅/H₂SO₄ a 300 °C. Processo Lonza: hidrólise alcalina de 3-cianopiriridina (obtida de propileno + NH₃). Produção: >35.000 t/ano — a vitamina de maior produção industrial.',
        mw: '123,11 g/mol',
        name: 'Vitamina B3 — Niacina / Ácido Nicotínico',
        smiles: 'OC(=O)c1cccnc1',
      },
      {
        bioSynth: 'Plantas e microorganismos: cetoisovalerato (de valina) → ácido pantoico (pantoato metiltransferase) + β-alanina (aspartato α-descarboxilase de aspartato) → pantotenato (PanC). Animais não sintetizam — "panto" (πάντος, grego: em todo lugar) reflete a ubiquidade nos alimentos.',
        curiosity: 'É o nutriente mais difícil de deficientar em humanos — presente em praticamente todos os alimentos. O nome "pantotênico" foi dado por Roger J. Williams (1933, mesmo Williams que cunhou "nutrição individual"). Deficiência isolada documentada apenas em experimentos com antagonistas (ácido hopantenóico).',
        feature: 'Dois fragmentos unidos por amida: ácido pantoico (β-hidroxiácido com diol geminado terciário) + β-alanina. É a cadeia lateral do Coenzima A: pantotenato → 4-fosfopanteteína → CoA. O –SH terminal do CoA esterifica acil-grupos em toda a biossíntese de ácidos graxos, esteróides, acetil-CoA e isoprenóides.',
        formula: 'C₉H₁₇NO₅',
        id: 'B5',
        indSynth: 'Síntese química (processo dominante): isobutiraldeído + formaldeído + HCN → pantolactona racêmica → resolução óptica enzimática (lactonase ou aminoácido quiral) → D-pantotenato de cálcio + β-alanina → pantotenato de cálcio. Fermentação com E. coli GMO é alternativa crescente (>65 g/L).',
        mw: '219,23 g/mol',
        name: 'Vitamina B5 — Ácido Pantotênico',
        smiles: 'CC(C)(CO)C(O)C(=O)NCCC(=O)O',
      },
      {
        bioSynth: 'Plantas e microorganismos via DXP: 1-desoxi-D-xilulose-5-P + D-eritrose-4-P → PLP (enzima PdxST bifuncional em bactérias — sintetase de PLP). Em E. coli: via alternativa DXP-independente (Pdx1/Pdx2 em B. subtilis, plantas). Animais interconvertem PN, PL, PM via quinase (PNK) + oxidase (PNPOx), mas não sintetizam de novo.',
        curiosity: 'PLP é cofator na síntese de serotonina, dopamina, GABA, histamina e heme. Deficiência causa neuropatia e depressão. Paradoxo: doses >100 mg/dia (suplemento) causam neuropatia periférica sensorial reversível — "vitamina que trata e causa neuropatia dependendo da dose".',
        feature: 'Anel piridínico 2-metil com três substituintes oxigenados: OH em C-3, CH₂OH em C-4 e C-5. A forma ativa PLP (piridoxal-5-fosfato) tem aldeído em C-4 que forma base de Schiff com grupos ε-amino de lisinas de enzimas ou com α-amino de substratos. Mecanismo usado em >140 reações: transaminações, descarboxilações, racemizações, eliminações de aminoácidos.',
        formula: 'C₈H₁₁NO₃',
        id: 'B6',
        indSynth: 'Método Coor (síntese química): oxazola + acrilato → intermediário bicíclico → abertura → piridoxina (4–5 etapas a partir de acetilacetona + aminoácido). Produção: ~7.000 t/ano; China >85 %. Fermentação com E. coli GMO está em desenvolvimento.',
        mw: '169,18 g/mol',
        name: 'Vitamina B6 — Piridoxina',
        smiles: 'Cc1ncc(CO)c(CO)c1O',
      },
      {
        bioSynth: '7 enzimas (genes bioB-H em E. coli): pimeloil-CoA/ACP → 7-ceto-8-aminopelargonato (BioF) → 7,8-diaminopelargonato (BioA) → detiobiotina (BioD) → biotina (BioB — insere enxofre via radical SAM, usando um cluster [2Fe-2S] como doador de S; etapa mais complexa e estudada). Bactérias intestinais produzem biotina absorvida pelo cólon.',
        curiosity: 'Avidina (clara de ovo crua) liga biotina com Kd ~10⁻¹⁵ M — a mais forte interação não covalente da biologia. Ovos crus frequentes → deficiência de biotina (avidina inibe absorção intestinal). Cozinhar desnatura a avidina e resolve o problema. Streptavidina (Streptomyces avidinii) tem afinidade similar e é usada extensivamente em biotecnologia (ELISA, bead pull-down).',
        feature: 'Sistema bicíclico: anel imidazolidona (C=O, dois NH carbamilas) fundido com tetraidrotiofénico (S) + cadeia valerila em C-2 do tiofano. O N-1 do imidazolidona é o sítio de carboxilação: forma carboxibiotina (CO₂ fixado como carbamate N-CO₂⁻) transferido aos substratos das 4 carboxilases dependentes de biotina (acetil-CoA, piruvato, propionil-CoA carboxilases + β-metilcrotil-CoA).',
        formula: 'C₁₀H₁₆N₂O₃S',
        id: 'B7',
        indSynth: 'Síntese química total (8+ etapas, complexa): fumaronitrila → ácido meso-diaminossuccínico (resolução enzimática com acilase ou D-aminoácido oxidase) → anel tiofano → imidazolidona → biotina. Fermentação com Serratia marcescens GMO ou E. coli GMO (~300 mg/L) é alternativa. Produção: ~100 t/ano (nicho premium).',
        mw: '244,31 g/mol',
        name: 'Vitamina B7 — Biotina',
        smiles: 'O=C1NC(=O)[C@@H]2CS[C@@H](CCCCC(=O)O)[C@H]12',
      },
      {
        bioSynth: 'Plantas e microorganismos sintetizam de novo: GTP-cicloidrolase I → diidropteridina-PP + PABA (via corismato/shikimato → 4-amino-4-deoxicorismato → PABA) → diidropteroato (DHPS, alvo de sulfonamidas) + glutamato → diidrofolato (DHFS) → THF (DHFR). Humanos NÃO possuem DHPS — por isso antibióticos sulfonamidas matam bactérias sem afetar células humanas (mecanismo de seletividade histórico).',
        curiosity: 'Deficiência nas primeiras semanas de gestação (antes mesmo do diagnóstico da gravidez) causa defeitos do tubo neural (espinha bífida, anencefalia) — a suplementação periconcepcional de 400 mcg/dia reduz o risco em ~70 %. Muitos países fortif. farinha com ácido fólico desde os anos 1990; Brasil desde 2004.',
        feature: 'Três fragmentos ligados: pteridina bicíclica (análoga a purinas, N-2-aminada) + PABA (ácido p-aminobenzóico, ponte metileno) + L-glutamato. A forma ativa THF (tetrahidrofolato) carrega fragmentos C₁ (formil, metileno, metil) nos N-5 e/ou N-10. Essencial para síntese de purinas (C-2 e C-8), timidilato (CH₂-THF → dTMP) e metionina (CH₃-THF → homocisteína → Met).',
        formula: 'C₁₉H₁₉N₇O₆',
        id: 'B9',
        indSynth: 'Síntese química: 2,4,5-triaminopirimidina + glyoxaldeído → 2,4-diamino-6-formilpteridina; condensação com PABA + glutamato via cloração (cloreto de fosforila) + acilação → ácido fólico. Produção: >10.000 t/ano. Fermentação com Lactococcus lactis GMO é estudada para aplicações de alimentos funcionais.',
        mw: '441,40 g/mol',
        name: 'Vitamina B9 — Folato / Ácido Fólico',
        smiles: 'Nc1nc2ncc(CNc3ccc(cc3)C(=O)NC(CCC(=O)O)C(=O)O)nc2c(=O)[nH]1',
      },
      {
        bioSynth: 'APENAS bactérias e archeas sintetizam B₁₂ de novo — nenhuma planta, fungo ou animal. Via aeróbica (Pseudomonas denitrificans): uroporfirinogênio III → siroema → cobyrinato a,c-diamida (19 enzimas, inserção de Co aeróbica por CobNST) → cobinamida → cobalamina. Via anaeróbica (Propionibacterium, Salmonella): inserção de Co precoce (CbiK), antes da síntese do anel completo, sem O₂.',
        canvasHeight: 380,
        curiosity: 'Única vitamina com metal de transição (cobalto). Único nutriente essencial ausente de qualquer alimento vegetal não enriquecido — veganos estritos devem suplementar. Deficiência causa anemia megaloblástica e neuropatia desmielinizante (subaguda combinada da medula) irreversível se não tratada.',
        feature: 'Macrociclo corrínico (porfirina com um anel a menos) com Co(III) central e dois ligantes axiais: superior = CN⁻ (cianocobalamina), CH₃ (metilcobalamina) ou 5′-adenosil (adenosilcobalamina); inferior = dimetilbenzimidazol nucleotídeo ancorado ao anel D. São necessárias >30 enzimas e >20 intermediários para sua biossíntese.',
        formula: 'C₆₃H₈₈CoN₁₄O₁₄P',
        id: 'B12',
        indSynth: 'Fermentação industrial: Propionibacterium freudenreichii (via anaeróbica, ~150 mg/L de caldo) e Pseudomonas denitrificans GMO (via aeróbica, ~300 mg/L). A síntese química total de Woodward/Eschenmoser foi demonstrada em 1972 mas é economicamente inviável (91 etapas, Prêmio Nobel de Química de 1965 e 1975 foram parcialmente motivados por esse trabalho).',
        mw: '1.355,38 g/mol',
        name: 'Vitamina B12 — Cianocobalamina',
        smiles: 'CC1=CC2=C(C=C1C)N(C=N2)[C@@H]3[C@@H]([C@@H]([C@H](O3)CO)OP(=O)([O-])O[C@H](C)CNC(=O)CC[C@@]4([C@H]([C@@H]5[C@]6([C@@]([C@@H](/C(=C(/C7=N/C(=C\\C8=N/C(=C(\\C4=N5)/C)/[C@H](C8(C)C)CCC(=O)N)/[C@H]([C@]7(C)CC(=O)N)CCC(=O)N)\\C)/[N-]6)CCC(=O)N)(C)CC(=O)N)C)CC(=O)N)C)O.[C-]#N.[Co+3]',
        smilesNote: 'Macrociclo corrínico com Co³⁺ central + ligante CN⁻ + nucleotídeo benzimidazólico. Os N⁻ do anel corrínico e o Co³⁺ aparecem como fragmentos iônicos no SMILES — a representação 2D não captura os ligantes axiais acima/abaixo do plano do Co.',
      },
    ],
  },
];

export function ArticleVitaminStructures() {
  return (
    <S.ArticleWrapper>
      <S.ArticleTitle>Estrutura Química das Vitaminas</S.ArticleTitle>
      <ArticleTags tags={['Química', 'Moléculas', 'Síntese', 'Bioquímica']} />

      <S.Section>
        <S.H2>Como ler uma fórmula estrutural</S.H2>
        <S.P>
          As moléculas abaixo são exibidas em <strong>fórmula esquelética</strong> (skeletal formula): cada vértice e extremidade de segmento representa um átomo de carbono; H's ligados a C são omitidos; heteroátomos (N, O, S) aparecem explicitamente. Duplas ligações são traços paralelos; anéis aromáticos são hexágonos com círculo interno.
        </S.P>
        <S.Table>
          <thead>
            <tr><th>Símbolo na estrutura</th><th>Significado</th></tr>
          </thead>
          <tbody>
            <tr><td>Vértice / extremidade de segmento</td><td>Carbono (+ H's implícitos para completar valência = 4)</td></tr>
            <tr><td>N, O, S, P explícitos</td><td>Heteroátomos — mostrados sempre</td></tr>
            <tr><td>Traço duplo (=)</td><td>Dupla ligação</td></tr>
            <tr><td>Traçado tracejado (- - -) / cunha</td><td>Estereoquímica (abaixo/acima do plano)</td></tr>
            <tr><td>n+ entre colchetes ([n+])</td><td>Átomo carregado positivamente</td></tr>
          </tbody>
        </S.Table>
      </S.Section>

      <S.Divider />

      {VITAMIN_CHEM.map(grp => (
        <S.Section key={grp.group}>
          <S.H2>Vitaminas {grp.group}</S.H2>

          {grp.vitamins.map(v => (
            <S.VitaminCard key={v.id}>
              <S.H2>{v.name}</S.H2>

              <S.FormulaRow>
                <S.FormulaChip>{v.formula}</S.FormulaChip>
                <S.MWChip>{v.mw}</S.MWChip>
              </S.FormulaRow>

              {v.smiles
                ? <MoleculeCanvas height={v.canvasHeight} smiles={v.smiles} />
                : (
                  <S.MoleculePlaceholder>
                    {v.smilesNote}
                  </S.MoleculePlaceholder>
                )
              }

              {v.smilesNote && v.smiles && (
                <S.Callout $color="#fff9c4">
                  <strong>Nota:</strong> {v.smilesNote}
                </S.Callout>
              )}

              <S.P><strong>Característica estrutural:</strong> {v.feature}</S.P>

              <S.Callout $color="#e8f5e9">
                <strong>Síntese biológica:</strong> {v.bioSynth}
              </S.Callout>

              <S.Callout $color="#e3f2fd">
                <strong>Produção industrial:</strong> {v.indSynth}
              </S.Callout>

              {v.curiosity && (
                <S.Callout $color="#fff9c4">
                  <strong>Curiosidade:</strong> {v.curiosity}
                </S.Callout>
              )}
            </S.VitaminCard>
          ))}

          <S.Divider />
        </S.Section>
      ))}
    </S.ArticleWrapper>
  );
}

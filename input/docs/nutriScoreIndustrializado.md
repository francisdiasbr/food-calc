# Nutri-Score para Alimentos Industrializados

## Conceito

O **Nutri-Score** é um sistema europeu de rotulagem frontal que classifica alimentos de **A** (mais saudável) a **E** (menos saudável) com base na composição nutricional por 100g. Para industrializados, ele penaliza gordura saturada, açúcares e sódio, e bonifica fibras, proteínas e teor de frutas/vegetais.

**Fórmula:**
```
Score Final = Pontos Negativos (N) − Pontos Positivos (P)
```

---

## Pontos Negativos (N) — máx. 40

São calculados com base em 4 nutrientes desfavoráveis **por 100g**:

### 1. Energia (kcal)

| kcal / 100g | Pontos |
|-------------|--------|
| ≤ 80        | 0      |
| 81–160      | 1      |
| 161–240     | 2      |
| 241–320     | 3      |
| 321–400     | 4      |
| 401–480     | 5      |
| 481–560     | 6      |
| 561–640     | 7      |
| 641–720     | 8      |
| 721–800     | 9      |
| > 800       | 10     |

### 2. Gordura Saturada (g)

| Gordura Sat. / 100g | Pontos |
|---------------------|--------|
| ≤ 1,0               | 0      |
| 1,1–2,0             | 1      |
| 2,1–3,0             | 2      |
| 3,1–4,0             | 3      |
| 4,1–5,0             | 4      |
| 5,1–6,0             | 5      |
| 6,1–7,0             | 6      |
| 7,1–8,0             | 7      |
| 8,1–9,0             | 8      |
| 9,1–10,0            | 9      |
| > 10,0              | 10     |

### 3. Açúcares Totais (g)

| Açúcares / 100g | Pontos |
|-----------------|--------|
| ≤ 4,5           | 0      |
| 4,6–9,0         | 1      |
| 9,1–13,5        | 2      |
| 13,6–18,0       | 3      |
| 18,1–22,5       | 4      |
| 22,6–27,0       | 5      |
| 27,1–31,0       | 6      |
| 31,1–36,0       | 7      |
| 36,1–40,0       | 8      |
| 40,1–45,0       | 9      |
| > 45,0          | 10     |

### 4. Sódio (mg)

| Sódio / 100g | Pontos |
|--------------|--------|
| ≤ 90         | 0      |
| 91–180       | 1      |
| 181–270      | 2      |
| 271–360      | 3      |
| 361–450      | 4      |
| 451–540      | 5      |
| 541–630      | 6      |
| 631–720      | 7      |
| 721–810      | 8      |
| 811–900      | 9      |
| > 900        | 10     |

---

## Pontos Positivos (P) — máx. 15

São calculados com base em 3 componentes favoráveis **por 100g**:

### 1. Fibra Alimentar (g) — máx. 5 pontos

| Fibra / 100g | Pontos |
|--------------|--------|
| ≤ 0,9        | 0      |
| 0,9–1,9      | 1      |
| 1,9–2,8      | 2      |
| 2,8–3,7      | 3      |
| 3,7–4,7      | 4      |
| > 4,7        | 5      |

### 2. Proteína (g) — máx. 5 pontos

| Proteína / 100g | Pontos |
|-----------------|--------|
| ≤ 1,6           | 0      |
| 1,6–3,2         | 1      |
| 3,2–4,8         | 2      |
| 4,8–6,4         | 3      |
| 6,4–8,0         | 4      |
| > 8,0           | 5      |

> **Regra especial de proteína:** Se N ≥ 11 e o score de Frutas/Vegetais < 5, os pontos de proteína **não** são subtraídos do score final. Isso evita que alimentos processados com proteína alta (ex: hambúrguer ultraprocessado) recebam nota indevida.

### 3. Frutas, Vegetais, Leguminosas e Castanhas (%) — máx. 5 pontos

| % do peso total | Pontos |
|-----------------|--------|
| ≤ 40%           | 0      |
| 41–60%          | 1      |
| 61–80%          | 2      |
| > 80%           | 5      |

> Para industrializados sem declaração de teor de frutas/vegetais, este componente assume **0 pontos**.

---

## Fórmula Final

```
N = pts(energia) + pts(gordura_sat) + pts(açúcares) + pts(sódio)     [0–40]
P = pts(frutas_veg) + pts(fibra) + pts(proteína)                       [0–15]

Se N ≥ 11 e pts(frutas_veg) < 5:
    P = pts(frutas_veg) + pts(fibra)   [sem proteína]

Score = N − P
```

---

## Classificação por Letra

| Score Final | Nota |
|-------------|------|
| ≤ −1        | A    |
| 0 a 2       | B    |
| 3 a 10      | C    |
| 11 a 18     | D    |
| ≥ 19        | E    |

---

## Exemplos Esperados

| Alimento                   | Score aprox. | Nota |
|----------------------------|-------------|------|
| Peito de frango grelhado   | −2          | A    |
| Iogurte natural integral   | 1           | B    |
| Pão de forma               | 5           | C    |
| Pizza calabresa            | 13          | D    |
| Refrigerante / Salgadinho  | 20+         | E    |

---

## Normalização para 100g

Assim como o IND, o Nutri-Score deve ser calculado **sempre em base 100g**. Os dados armazenados no banco podem estar em qualquer quantidade — é necessário escalar todos os valores (`value * 100 / quantityG`) antes de aplicar as tabelas de pontuação.

> Para extrair `quantityG` do campo `quantity` (ex: `"50g"`, `"1 fatia (40g)"`), deve-se fazer parse da string buscando o primeiro número seguido de `g` entre parênteses ou no final.

---

## Campos do sistema utilizados

| Componente      | Key no sistema   | Unidade |
|-----------------|-----------------|---------|
| Energia         | `calories`       | kcal    |
| Gordura Saturada| `saturatedFat`   | g       |
| Açúcares        | `sugar`          | g       |
| Sódio           | `sodium`         | mg      |
| Fibra           | `fiber`          | g       |
| Proteína        | `protein`        | g       |

Todos os 6 campos necessários já estão disponíveis no array `nutrients[]` dos modelos `FavoriteFood` e `NutritionCache`.

---

## Diferença em relação ao IND (in natura)

| Critério        | IND (in natura)          | Nutri-Score (industrializado) |
|-----------------|--------------------------|-------------------------------|
| Base            | Densidade por caloria    | Score absoluto por 100g       |
| Resultado       | Número bruto (0–1000+)   | Letra A–E                     |
| Penaliza        | —                        | Gordura sat., açúcar, sódio   |
| Bonifica        | Vitaminas e minerais     | Fibra, proteína, frutas/veg   |
| Melhor para     | Comparar in natura       | Avaliar industrializados      |

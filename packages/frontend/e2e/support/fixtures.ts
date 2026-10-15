// Dados sintéticos servidos pela API simulada. Datas em torno de 15/10/2026 (relógio fixo dos testes).

const n = (key: string, label: string, value: number, unit: string, dv: number) =>
  ({ dv, key, label, percent: Math.round((value / dv) * 100), unit, value });

const nutrients = (calories: number, protein: number, carbs: number, fat: number) => [
  n('calories', 'Calorias', calories, 'kcal', 2000),
  n('protein', 'Proteína', protein, 'g', 50),
  n('carbs', 'Carboidratos', carbs, 'g', 275),
  n('fat', 'Gordura Total', fat, 'g', 78),
  n('vitaminC', 'Vitamina C', 8, 'mg', 90),
];

export const favorites = [
  { _id: 'fav-banana', category: 'Frutas Tropicais', createdAt: '2026-10-01T10:00:00.000Z', food: 'banana', foodKey: 'banana',
    nutrients: nutrients(89, 1.1, 23, 0.3), nutriScore: 92.7, quantity: '100g', quantityKey: '100g', source: 'edamam' },
  { _id: 'fav-batata', category: 'Industrializado', createdAt: '2026-10-05T10:00:00.000Z', food: 'batata palha', foodKey: 'batata_palha',
    nutrients: nutrients(144, 1.5, 13, 9.5), nutriScore: 10, nutriScoreGrade: 'E', quantity: '25g', quantityKey: '25g', source: 'manual' },
  { _id: 'fav-leite', category: 'Laticínios', createdAt: '2026-09-20T10:00:00.000Z', food: 'Leite Integral', foodKey: 'leite_integral',
    nutrients: nutrients(116, 6, 9.5, 6), nutriScore: 40, quantity: '200ml', quantityKey: '200ml', source: 'manual' },
];

export const profile = {
  _id: 'profile', activityLevel: 'moderado', birthDate: '1990-11-24', goal: 'manter', heightCm: 165,
  macroSplit: { carbs: 45, fat: 30, protein: 25 }, overrides: {}, sex: 'F', weightKg: 60,
};

const entry = (_id: string, date: string, period: string, fav: typeof favorites[number]) =>
  ({ _id, date, food: fav.food, nutrients: fav.nutrients, period, quantity: fav.quantity, source: 'alimento' });

export const dailyMeals = [
  entry('dm-1', '2026-10-14', 'noite', favorites[2]),
  entry('dm-2', '2026-10-15', 'manha', favorites[0]),
];

export const summary = [
  { date: '2026-10-14', nutrients: { calories: 1850, carbs: 230, fat: 62, protein: 95, vitaminC: 70 } },
  { date: '2026-10-15', nutrients: { calories: 2100, carbs: 260, fat: 70, protein: 110, vitaminC: 95 } },
];

export const recipes = [
  { _id: 'rec-arroz', category: 'Acompanhamentos', createdAt: '2026-09-01T10:00:00.000Z', image: null, instructions: 'Cozinhar.',
    ingredients: [{ calories: 720, food: 'arroz', nutrients: nutrients(720, 13, 158, 1), quantity: '200g' }],
    name: 'Arroz cozido', servings: 5, totalCalories: 720, totalNutrients: nutrients(720, 13, 158, 1) },
];

const product = (name: string, total: number) => ({ name, quantity: 1, total, unit: 'UN', unitPrice: total });

export const receipts = [
  { _id: 'nf-out', discount: 0, issuedAt: '2026-10-10T15:00:00.000Z', month: '2026-10', number: '1', paymentMethod: '',
    products: [product('LEITE INTEGRAL', 5.5), product('PAO FRANCES', 7)], series: '1',
    store: { address: 'Rua A, 1', cnpj: '00', name: 'MERCADO TESTE' }, total: 12.5, url: '' },
  { _id: 'nf-set', discount: 0, issuedAt: '2026-09-05T15:00:00.000Z', month: '2026-09', number: '2', paymentMethod: 'va',
    products: [product('CAFE', 20)], series: '1', store: { address: 'Rua B, 2', cnpj: '00', name: 'EMPORIO' }, total: 20, url: '' },
];

export const credits = [{ _id: 'cr-1', amount: 600, date: '2026-10-01T03:00:00.000Z', description: 'Vale Alimentação', month: '2026-10' }];

export const stock = [
  { _id: 'st-arroz', category: 'Grãos/Cereais', name: 'arroz', quantity: '5kg' },
  { _id: 'st-sal', name: 'sal', quantity: '1kg' },
];

export const shoppingList = [
  { _id: 'sh-banana', category: 'Hortifruti', checked: false, createdAt: '2026-10-10T10:00:00.000Z', name: 'banana', quantity: '6' },
  { _id: 'sh-queijo', category: 'Laticínios', checked: true, createdAt: '2026-10-10T10:01:00.000Z', name: 'queijo', quantity: '' },
];

export const calories = (food: string, quantity?: string) => ({
  favorited: false, food, foodKey: food.replace(/ /g, '_'), nutriScore: 92.7, nutrients: nutrients(89, 1.1, 23, 0.3),
  quantity: quantity || '100 gram (100g)', quantityKey: '', source: 'edamam',
});

export const compare = [{
  options: [{ link: null, name: 'LEITE 1L', price: 4.99, pricePerUnit: null }], receiptActualBase: null,
  receiptName: 'LEITE INTEGRAL', receiptPricePerUnit: null, receiptUnit: 'UN', receiptUnitPrice: 5.5,
}, {
  options: [{ link: null, name: 'PAO 50G', price: 0.8, pricePerUnit: null }], receiptActualBase: null,
  receiptName: 'PAO FRANCES', receiptPricePerUnit: null, receiptUnit: 'UN', receiptUnitPrice: 7,
}];

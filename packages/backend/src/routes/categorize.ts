import { Router, Request, Response } from 'express';

const router = Router();

const CATEGORIES = [
  'Frutas', 'Vegetais', 'Cereais', 'Refinados', 'Grãos', 'Proteínas', 'Laticínios',
  'Industrializado', 'Fast Food', 'Bebidas', 'Doces', 'Gorduras', 'Outros',
];

/**
 * Mapa de palavras-chave → categoria.
 * Ordem importa: categorias mais específicas primeiro.
 */
const KEYWORD_CATEGORIES: [string[], string][] = [
  // Fast Food
  [['hambúrguer', 'hamburger', 'pizza', 'hot dog', 'batata frita', 'nugget', 'coxinha', 'empada', 'pastel', 'esfiha', 'x-burguer', 'x-salada', 'x-tudo'], 'Fast Food'],
  // Bebidas
  [['suco', 'café', 'chá', 'cerveja', 'vinho', 'refrigerante', 'coca', 'guaraná', 'água', 'leite de coco', 'água de coco', 'smoothie', 'achocolatado', 'cappuccino', 'espresso'], 'Bebidas'],
  // Doces
  [['chocolate', 'sorvete', 'bolo', 'pudim', 'brigadeiro', 'paçoca', 'doce', 'torta', 'mousse', 'brownie', 'cookie', 'biscoito recheado', 'bombom', 'rapadura', 'goiabada', 'cocada', 'açaí'], 'Doces'],
  // Laticínios
  [['leite', 'queijo', 'iogurte', 'requeijão', 'cream cheese', 'manteiga', 'nata', 'creme de leite', 'cottage', 'mussarela', 'parmesão', 'ricota', 'coalhada'], 'Laticínios'],
  // Frutas
  [['banana', 'maçã', 'laranja', 'manga', 'morango', 'uva', 'abacaxi', 'melancia', 'melão', 'mamão', 'pera', 'pêssego', 'kiwi', 'limão', 'goiaba', 'maracujá', 'amora', 'framboesa', 'cereja', 'caqui', 'abacate', 'figo', 'romã', 'pitaya', 'lichia', 'tangerina', 'mexerica', 'jabuticaba', 'acerola', 'caju', 'damasco', 'nectarina', 'carambola', 'graviola'], 'Frutas'],
  // Proteínas
  [['frango', 'carne', 'peixe', 'ovo', 'salmão', 'atum', 'camarão', 'porco', 'bife', 'filé', 'picanha', 'alcatra', 'costela', 'linguiça', 'salsicha', 'presunto', 'bacon', 'peru', 'pato', 'sardinha', 'tilápia', 'bacalhau', 'lula', 'polvo', 'peito de frango', 'coxa', 'feijão', 'lentilha', 'grão de bico', 'grão-de-bico', 'soja', 'tofu', 'ervilha', 'proteína'], 'Proteínas'],
  // Vegetais
  [['alface', 'tomate', 'cenoura', 'brócolis', 'couve', 'espinafre', 'rúcula', 'pepino', 'pimentão', 'cebola', 'alho', 'beterraba', 'abobrinha', 'abóbora', 'berinjela', 'quiabo', 'vagem', 'repolho', 'agrião', 'milho', 'rabanete', 'nabo', 'aspargo', 'aipo', 'chuchu', 'jiló', 'maxixe', 'batata', 'batata doce', 'mandioca', 'inhame', 'mandioquinha', 'salada'], 'Vegetais'],
  // Cereais
  [['arroz', 'aveia', 'granola', 'cereal', 'centeio', 'cevada'], 'Cereais'],
  // Refinados
  [['pão', 'macarrão', 'espaguete', 'farinha', 'farofa', 'torrada', 'biscoito', 'bolacha', 'massa'], 'Refinados'],
  // Grãos
  [['quinoa', 'tapioca', 'cuscuz', 'trigo'], 'Grãos'],
  // Gorduras
  [['azeite', 'óleo', 'margarina', 'banha', 'gordura', 'castanha', 'amendoim', 'amêndoa', 'noz', 'semente', 'pasta de amendoim', 'chia', 'linhaça'], 'Gorduras'],
  // Industrializado
  [['miojo', 'macarrão instantâneo', 'enlatado', 'conserva', 'molho pronto', 'tempero pronto', 'salgadinho', 'chips', 'cereal matinal', 'barra de cereal', 'whey', 'suplemento'], 'Industrializado'],
];

function categorizeFood(food: string): string {
  const lower = food.toLowerCase();

  for (const [keywords, category] of KEYWORD_CATEGORIES) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return category;
      }
    }
  }

  return 'Outros';
}

router.post('/', async (req: Request<{}, {}, { food: string }>, res: Response) => {
  const { food } = req.body;

  if (!food) {
    res.status(400).json({ error: 'Food is required' });
    return;
  }

  const category = categorizeFood(food);
  res.json({ category });
});

export default router;

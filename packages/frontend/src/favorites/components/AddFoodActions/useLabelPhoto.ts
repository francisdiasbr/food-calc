import { useState } from 'react';
import nutritionService from '../../service/NutritionService';
import { ParsedLabel } from '../../types';

type Phase = 'parse' | 'result' | null;

const POLL_INTERVAL = 2000;
const POLL_TIMEOUT = 300_000;

const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve((reader.result as string).split(',')[1]);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

/**
 * Foto da tabela nutricional: envia, e espera o Claude Code devolver os valores lidos
 * (consulta a cada 2 s, até 5 min). `phase` diz em que etapa está; null = parado.
 */
export function useLabelPhoto({ onError, onParsed }: { onError: (message: string) => void; onParsed: (values: ParsedLabel) => void }) {
  const [phase, setPhase] = useState<Phase>(null);

  const select = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    onError('');
    setPhase('parse');
    const fail = (message: string) => { onError(message); setPhase(null); };

    try {
      const { id } = await nutritionService.sendLabelPhoto(await toBase64(file), file.type);
      setPhase('result');

      const deadline = Date.now() + POLL_TIMEOUT;
      const poll = async (): Promise<void> => {
        if (Date.now() > deadline) throw new Error('Tempo esgotado.');
        const data = await nutritionService.loadParsedLabel(id);
        if (data.status === 'pending') {
          await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
          return poll();
        }
        onParsed({ composition: data.composition, food: data.food, foodImage: data.foodImage, nutrients: data.nutrients, quantity: data.quantity });
        setPhase(null);
      };

      poll().catch(() => fail('Não foi possível processar a foto. Tente novamente.'));
    } catch {
      fail('Não foi possível enviar a imagem.');
    }
  };

  return { loading: phase !== null, phase, select };
}

import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Resolve pelo próprio arquivo para funcionar tanto da raiz quanto de packages/backend
dotenv.config({ path: path.join(__dirname, '../../.env') });

/** Scripts que gravam no banco são dry-run por padrão; `--apply` grava */
export const APPLY = process.argv.includes('--apply');

/** Projeção que deixa de fora as imagens em base64 (~100 MB se carregadas à toa) */
export const WITHOUT_IMAGES = { foodImage: 0, image: 0 };

export async function connectDb(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(uri);
}

export const disconnectDb = (): Promise<void> => mongoose.disconnect();

/** Executa o main de um script e encerra com código 1 em caso de erro */
export function run(main: () => Promise<void>): void {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

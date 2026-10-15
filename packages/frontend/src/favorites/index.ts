import { lazy } from 'react';

/** Entrada da rota: a tela vira um chunk próprio, carregado ao abrir. */
export default lazy(() => import('./FavoritesList'));

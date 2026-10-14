import { api, RequestOptions } from '../utils/api';

export type Params = Record<string, string>;

/**
 * Serviço-base de um recurso da API, no molde do BaseService do siga-front.
 *
 * Cada domínio estende, define `prefix` (o cliente da API acrescenta o `/api/`) e compõe sub-rotas passando
 * o prefixo como penúltimo argumento: `this.search(params, `${this.prefix}/image`)`.
 * O último argumento, `options`, declara o comportamento sem rede (cache, fila).
 * Só esta camada conhece as rotas; cada método do domínio declara seu tipo de retorno.
 */
export default class BaseService {
  api = api;
  prefix = '';

  /** DELETE no recurso com corpo (recursos sem id, identificados por chaves). */
  delete<R = void>(body: unknown = {}, prefix = this.prefix, options?: RequestOptions<R>) {
    return api.delete<R>(prefix, body, options);
  }

  /** GET `prefix` ou `prefix/id`. */
  get<R>(id?: string, prefix = this.prefix, options?: RequestOptions<R>) {
    return api.get<R>(id ? `${prefix}/${id}` : prefix, options);
  }

  patch<R>(id: string, body: unknown, prefix = this.prefix, options?: RequestOptions<R>) {
    return api.patch<R>(`${prefix}/${id}`, body, options);
  }

  post<R>(body: unknown, prefix = this.prefix, options?: RequestOptions<R>) {
    return api.post<R>(prefix, body, options);
  }

  /** PUT no recurso (substituição inteira, sem id). */
  put<R>(body: unknown, prefix = this.prefix, options?: RequestOptions<R>) {
    return api.put<R>(prefix, body, options);
  }

  remove(id: string, prefix = this.prefix, options?: RequestOptions<void>) {
    return api.delete(`${prefix}/${id}`, undefined, options);
  }

  /** GET `prefix?query`; `params` pode ser objeto ou a query já montada. */
  search<R>(params: Params | string = {}, prefix = this.prefix, options?: RequestOptions<R>) {
    const query = typeof params === 'string' ? params : new URLSearchParams(params).toString();
    return api.get<R>(query ? `${prefix}?${query}` : prefix, options);
  }
}

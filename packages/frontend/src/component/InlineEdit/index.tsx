import { ElementType, InputHTMLAttributes, ReactNode, useRef, useState } from 'react';
import { errorMessage } from '../../app/util/errors';

interface Props {
  /** Aceita gravar vazio (ex.: limpar a marca). */
  allowEmpty?: boolean;
  Button?: ElementType;
  /** Como o valor aparece fora da edição; `start` entra no modo de edição. */
  children: (start: () => void) => ReactNode;
  ErrorText?: ElementType;
  /** Com `Form` e `Button`, a edição ganha um botão OK; sem eles é só o campo. */
  Form?: ElementType;
  /** Componentes de estilo da tela (styled-components): `Input`, `Form`, `Button`, `ErrorText` */
  Input: ElementType;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  /**
   * Grava o novo valor (já sem espaços nas pontas). Devolver uma string mantém a
   * edição aberta e a exibe como erro; lançar exceção mostra a mensagem do erro.
   */
  onSubmit: (next: string) => Promise<string | void> | string | void;
  value: string;
}

/**
 * Texto que vira campo ao clicar. Enter, OK ou sair do campo gravam; Escape cancela.
 * Valor igual ao atual (ou vazio, sem `allowEmpty`) apenas fecha.
 */
export default function InlineEdit({ allowEmpty, Button, children, ErrorText, Form, Input, inputProps, onSubmit, value }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Enter dispara submit e, ao desmontar, o blur pode disparar de novo
  const busy = useRef(false);

  const start = () => { setDraft(value); setError(null); setEditing(true); };
  const close = () => { setEditing(false); setError(null); };

  const submit = async () => {
    if (busy.current) return;
    const next = draft.trim();
    if (next === value || (!next && !allowEmpty)) { close(); return; }
    busy.current = true;
    try {
      const problem = await onSubmit(next);
      if (typeof problem === 'string') setError(problem);
      else close();
    } catch (err) {
      setError(errorMessage(err, 'Não foi possível salvar.'));
    } finally {
      busy.current = false;
    }
  };

  if (!editing) return <>{children(start)}</>;

  const input = (
    <Input
      autoFocus
      type="text"
      {...inputProps}
      onBlur={submit}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setDraft(e.target.value); setError(null); }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Escape') close();
        if (e.key === 'Enter' && !Form) submit();
      }}
      value={draft}
    />
  );

  return (
    <>
      {Form && Button ? (
        <Form onSubmit={(e: React.FormEvent) => { e.preventDefault(); e.stopPropagation(); submit(); }}>
          {input}
          {/* preventDefault no mousedown: clicar em OK não tira o foco do campo antes do submit */}
          <Button onMouseDown={(e: React.MouseEvent) => e.preventDefault()} type="submit">OK</Button>
        </Form>
      ) : input}
      {error && ErrorText && <ErrorText>{error}</ErrorText>}
    </>
  );
}

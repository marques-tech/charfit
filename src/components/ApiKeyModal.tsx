import { useState } from 'react';
import { KeyRound, X } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  currentKey: string;
  hasEnvKey: boolean;
  onSave: (key: string) => void;
  onClose: () => void;
}

export function ApiKeyModal({
  isOpen,
  currentKey,
  hasEnvKey,
  onSave,
  onClose,
}: ApiKeyModalProps) {
  const [draft, setDraft] = useState(currentKey);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/35 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="charfit-api-title"
        className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-stone-600" />
            <h2 id="charfit-api-title" className="text-sm font-semibold text-stone-900">
              Google Gemini API Key
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-stone-500">
          Gere uma chave gratuita no{' '}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="underline text-stone-800 hover:text-stone-950"
          >
            Google AI Studio
          </a>
          . Ela fica salva apenas no <code className="font-mono-code">localStorage</code> do seu
          navegador.
          {hasEnvKey && (
            <span className="block mt-1 text-stone-600">
              Variável <code className="font-mono-code">VITE_GEMINI_API_KEY</code> detectada no
              ambiente (uma chave inserida aqui sobrescreve o padrão).
            </span>
          )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="AIza... ou AQ..."
            autoComplete="off"
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
          />

          <div className="flex items-center justify-end gap-2">
            {currentKey && (
              <button
                type="button"
                onClick={() => {
                  setDraft('');
                  onSave('');
                  onClose();
                }}
                className="mr-auto rounded-lg px-2.5 py-2 text-xs text-stone-500 hover:bg-stone-100 hover:text-stone-800 cursor-pointer"
              >
                Remover chave
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-medium text-stone-50 hover:bg-stone-800 cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

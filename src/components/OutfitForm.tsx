import { useEffect, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import {
  CHARACTER_SUGGESTIONS,
  OCCASION_SUGGESTIONS,
  STYLE_OPTIONS,
  type OutfitInputs,
  type StyleOption,
  type ThirdPieceMode,
} from '../types/outfit';

interface OutfitFormProps {
  syncedInputs?: OutfitInputs | null;
  onGenerate: (inputs: OutfitInputs) => void;
  isLoading: boolean;
}

const CUSTOM_VALUE = '__custom__';
const OCCASION_SET = new Set<string>(OCCASION_SUGGESTIONS);

const THIRD_PIECE_OPTIONS: Array<{ value: ThirdPieceMode; label: string }> = [
  { value: 'opcional', label: 'Opcional' },
  { value: 'sem', label: 'Sem jaqueta' },
  { value: 'com', label: 'Com jaqueta' },
];

export function OutfitForm({ syncedInputs, onGenerate, isLoading }: OutfitFormProps) {
  const [personagem, setPersonagem] = useState('');
  const [estilo, setEstilo] = useState<StyleOption>('Streetwear');
  const [terceiraPeca, setTerceiraPeca] = useState<ThirdPieceMode>('opcional');

  const [ocasiao1Select, setOcasiao1Select] = useState<string>('Dia a dia');
  const [ocasiao1Custom, setOcasiao1Custom] = useState('');

  const [ocasiao2Select, setOcasiao2Select] = useState<string>('Nenhuma');
  const [ocasiao2Custom, setOcasiao2Custom] = useState('');

  useEffect(() => {
    if (!syncedInputs) return;
    setPersonagem(syncedInputs.personagem);
    setEstilo(syncedInputs.estilo);
    setTerceiraPeca(syncedInputs.terceiraPeca ?? 'opcional');
    if (OCCASION_SET.has(syncedInputs.ocasiao1)) {
      setOcasiao1Select(syncedInputs.ocasiao1);
      setOcasiao1Custom('');
    } else {
      setOcasiao1Select(CUSTOM_VALUE);
      setOcasiao1Custom(syncedInputs.ocasiao1);
    }

    if (!syncedInputs.ocasiao2 || syncedInputs.ocasiao2 === 'Nenhuma') {
      setOcasiao2Select('Nenhuma');
      setOcasiao2Custom('');
    } else if (OCCASION_SET.has(syncedInputs.ocasiao2)) {
      setOcasiao2Select(syncedInputs.ocasiao2);
      setOcasiao2Custom('');
    } else {
      setOcasiao2Select(CUSTOM_VALUE);
      setOcasiao2Custom(syncedInputs.ocasiao2);
    }
  }, [syncedInputs]);

  const resolvedOcasiao1 =
    ocasiao1Select === CUSTOM_VALUE ? ocasiao1Custom.trim() : ocasiao1Select;
  const resolvedOcasiao2 =
    ocasiao2Select === CUSTOM_VALUE ? ocasiao2Custom.trim() || 'Nenhuma' : ocasiao2Select;

  const canSubmit = personagem.trim().length > 0 && resolvedOcasiao1.length > 0 && !isLoading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onGenerate({
      personagem: personagem.trim(),
      estilo,
      ocasiao1: resolvedOcasiao1,
      ocasiao2: resolvedOcasiao2,
      terceiraPeca,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)] space-y-6"
    >
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-400">
          Curadoria
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-900">
          Configurar Outfit
        </h2>
      </div>

      {/* 1. Personagem */}
      <div className="space-y-2">
        <label
          htmlFor="charfit-character"
          className="block text-xs font-medium uppercase tracking-wider text-stone-500"
        >
          Personagem & Obra <span className="text-stone-400">*</span>
        </label>
        <input
          id="charfit-character"
          type="text"
          required
          value={personagem}
          onChange={(e) => setPersonagem(e.target.value)}
          placeholder="Ex.: Toji Fushiguro - Jujutsu Kaisen"
          className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none transition"
        />
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {CHARACTER_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setPersonagem(suggestion)}
              className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] text-stone-500 hover:border-stone-400 hover:text-stone-800 transition cursor-pointer"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Estilo */}
      <div className="space-y-2.5">
        <span className="block text-xs font-medium uppercase tracking-wider text-stone-500">
          Estilo <span className="text-stone-400">*</span>
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Estilo do outfit">
          {STYLE_OPTIONS.map((option) => {
            const active = estilo === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setEstilo(option)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer border ${
                  active
                    ? 'border-stone-900 bg-stone-900 text-stone-50'
                    : 'border-stone-200 bg-stone-50/60 text-stone-600 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Ocasiões */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label
            htmlFor="charfit-occ1"
            className="block text-xs font-medium uppercase tracking-wider text-stone-500"
          >
            Ocasião 1 <span className="text-stone-400">*</span>
          </label>
          <select
            id="charfit-occ1"
            value={ocasiao1Select}
            onChange={(e) => setOcasiao1Select(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none transition"
          >
            {OCCASION_SUGGESTIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>Personalizada...</option>
          </select>
          {ocasiao1Select === CUSTOM_VALUE && (
            <input
              type="text"
              required
              value={ocasiao1Custom}
              onChange={(e) => setOcasiao1Custom(e.target.value)}
              placeholder="Digite a ocasião..."
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="charfit-occ2"
            className="block text-xs font-medium uppercase tracking-wider text-stone-500"
          >
            Ocasião 2 <span className="text-stone-400 font-normal normal-case">(opcional)</span>
          </label>
          <select
            id="charfit-occ2"
            value={ocasiao2Select}
            onChange={(e) => setOcasiao2Select(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none transition"
          >
            <option value="Nenhuma">Nenhuma</option>
            {OCCASION_SUGGESTIONS.map((occ) => (
              <option key={occ} value={occ}>
                {occ}
              </option>
            ))}
            <option value={CUSTOM_VALUE}>Personalizada...</option>
          </select>
          {ocasiao2Select === CUSTOM_VALUE && (
            <input
              type="text"
              value={ocasiao2Custom}
              onChange={(e) => setOcasiao2Custom(e.target.value)}
              placeholder="Segunda ocasião..."
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
            />
          )}
        </div>
      </div>

      {/* 4. Terceira peça / Jaqueta */}
      <div className="space-y-2">
        <span className="block text-xs font-medium uppercase tracking-wider text-stone-500">
          Terceira peça / Jaqueta
        </span>
        <div
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-stone-200 bg-stone-50/70 p-1"
          role="radiogroup"
          aria-label="Preferência de terceira peça"
        >
          {THIRD_PIECE_OPTIONS.map((opt) => {
            const active = terceiraPeca === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTerceiraPeca(opt.value)}
                className={`rounded-lg py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-stone-900 text-stone-50'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-stone-50 hover:bg-stone-800 active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Montando look...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Gerar Outfit</span>
          </>
        )}
      </button>
    </form>
  );
}

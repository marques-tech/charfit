import { useState } from 'react';
import {
  Check,
  Copy,
  Footprints,
  Layers,
  PanelBottom,
  RefreshCw,
  Shirt,
  Sparkles,
  Watch,
} from 'lucide-react';
import { formatOutfitAsText } from '../services/geminiOutfit';
import type { SavedOutfit } from '../types/outfit';

interface OutfitResultCardProps {
  entry: SavedOutfit | null;
  isLoading: boolean;
  onGenerateVariation: () => void;
}

function ResultSkeleton() {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-6 animate-pulse">
      <div className="space-y-2.5">
        <div className="h-3 w-28 rounded bg-stone-200" />
        <div className="h-8 w-3/4 rounded bg-stone-200" />
        <div className="h-4 w-full rounded bg-stone-100" />
        <div className="h-4 w-5/6 rounded bg-stone-100" />
      </div>
      <div className="flex gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 w-20 rounded-xl bg-stone-100" />
        ))}
      </div>
      <div className="space-y-3 pt-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-14 w-full rounded-xl bg-stone-100" />
        ))}
      </div>
    </div>
  );
}

export function OutfitResultCard({
  entry,
  isLoading,
  onGenerateVariation,
}: OutfitResultCardProps) {
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return <ResultSkeleton />;
  }

  if (!entry) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/50 p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
        <div className="h-11 w-11 rounded-full border border-stone-200 bg-white flex items-center justify-center text-stone-400 mb-4">
          <Shirt className="h-5 w-5" />
        </div>
        <h3 className="font-editorial text-2xl text-stone-800">
          Seu próximo look começa aqui
        </h3>
        <p className="mt-2 max-w-sm text-sm text-stone-500 leading-relaxed">
          Informe um personagem, escolha o estilo e a ocasião. A IA traduz a essência, paleta e
          silhueta para peças reais e fáceis de usar.
        </p>
      </div>
    );
  }

  const { inputs, outfit } = entry;
  const ocasioesLabel =
    inputs.ocasiao2 && inputs.ocasiao2 !== 'Nenhuma'
      ? `${inputs.ocasiao1} → ${inputs.ocasiao2}`
      : inputs.ocasiao1;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatOutfitAsText(entry));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const pieces = [
    { label: 'Parte de cima', value: outfit.pecas.parteDeCima, Icon: Shirt },
    ...(outfit.pecas.sobreposicao.trim()
      ? [{ label: 'Sobreposição', value: outfit.pecas.sobreposicao, Icon: Layers }]
      : []),
    { label: 'Parte de baixo', value: outfit.pecas.parteDeBaixo, Icon: PanelBottom },
    { label: 'Calçado', value: outfit.pecas.calcado, Icon: Footprints },
  ];

  return (
    <article className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-7 shadow-[0_1px_2px_rgba(28,25,23,0.03)] space-y-6">
      {/* Header: title, context tags, concept */}
      <header className="space-y-3 border-b border-stone-100 pb-5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-stone-500">
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-stone-700">
            {inputs.personagem}
          </span>
          <span className="rounded-full border border-stone-200 px-2.5 py-0.5">
            {inputs.estilo}
          </span>
          <span className="rounded-full border border-stone-200 px-2.5 py-0.5">
            {ocasioesLabel}
          </span>
        </div>

        <h2 className="font-editorial text-3xl sm:text-4xl leading-tight text-stone-900">
          {outfit.titulo}
        </h2>

        <p className="text-sm text-stone-600 leading-relaxed">{outfit.conceito}</p>
      </header>

      {/* Color Palette Swatches (the only color accent in the UI) */}
      <section aria-label="Paleta de cores" className="space-y-2.5">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-400">
          Paleta do Outfit
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {outfit.paleta.map((cor, idx) => (
            <div
              key={`${cor.hex}-${idx}`}
              className="flex items-center gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/60 p-2.5"
            >
              <span
                className="h-8 w-8 shrink-0 rounded-full border border-black/10 shadow-inner"
                style={{ backgroundColor: cor.hex }}
                title={cor.hex}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-stone-800">{cor.nome}</p>
                <p className="font-mono-code text-[10.5px] uppercase text-stone-400">
                  {cor.hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Garment List */}
      <section aria-label="Peças do look" className="space-y-2.5">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-400">
          Peças
        </h3>
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200/80 bg-stone-50/40">
          {pieces.map(({ label, value, Icon }) => (
            <li key={label} className="flex items-start gap-3.5 p-3.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                  {label}
                </p>
                <p className="mt-0.5 text-sm text-stone-800 leading-snug">{value}</p>
              </div>
            </li>
          ))}

          {outfit.pecas.acessorios.length > 0 && (
            <li className="flex items-start gap-3.5 p-3.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600">
                <Watch className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                  Acessórios
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {outfit.pecas.acessorios.map((acc, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-700"
                    >
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          )}
        </ul>
      </section>

      {/* Styling Tips */}
      {outfit.dicasDeStyling.length > 0 && (
        <section
          aria-label="Dicas de styling"
          className="rounded-xl border border-stone-200/80 bg-stone-100/60 p-4 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-700">
            <Sparkles className="h-3.5 w-3.5 text-stone-500" />
            <span>Dicas de Styling</span>
          </div>
          <ul className="space-y-1.5 text-sm text-stone-600">
            {outfit.dicasDeStyling.map((dica, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono-code text-xs text-stone-400 mt-0.5">
                  0{idx + 1}
                </span>
                <span>{dica}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Action Buttons */}
      <footer className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onGenerateVariation}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-stone-900 bg-stone-900 px-4 py-2.5 text-xs font-medium text-stone-50 hover:bg-stone-800 transition cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Gerar Variação</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-100 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copiar Look</span>
            </>
          )}
        </button>
      </footer>
    </article>
  );
}

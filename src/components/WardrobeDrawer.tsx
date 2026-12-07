import { useState } from 'react';
import { Plus, RotateCcw, Shirt, X } from 'lucide-react';
import {
  WARDROBE_SECTIONS,
  type WardrobeCategory,
  type WardrobeInventory,
} from '../types/outfit';

interface WardrobeDrawerProps {
  isOpen: boolean;
  wardrobe: WardrobeInventory;
  onAddItem: (category: WardrobeCategory, item: string) => void;
  onRemoveItem: (category: WardrobeCategory, index: number) => void;
  onReset: () => void;
  onClose: () => void;
}

export function WardrobeDrawer({
  isOpen,
  wardrobe,
  onAddItem,
  onRemoveItem,
  onReset,
  onClose,
}: WardrobeDrawerProps) {
  const [drafts, setDrafts] = useState<Record<WardrobeCategory, string>>({
    partesDeCima: '',
    jaquetas: '',
    partesDeBaixo: '',
    calcados: '',
    acessorios: '',
  });
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const totalCount = Object.values(wardrobe).reduce((sum, list) => sum + list.length, 0);

  const handleAdd = (e: React.FormEvent, category: WardrobeCategory) => {
    e.preventDefault();
    const text = drafts[category].trim();
    if (!text) return;
    onAddItem(category, text);
    setDrafts((prev) => ({ ...prev, [category]: '' }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/35 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmReset(false);
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Meu Guarda-Roupa"
        className="flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-stone-50 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Shirt className="h-4 w-4 text-stone-600" />
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Meu Guarda-Roupa ({totalCount})
              </h2>
              <p className="text-[11px] text-stone-400">
                A IA prioriza estas peças ao montar seus outfits
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Fechar guarda-roupa"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {WARDROBE_SECTIONS.map((section) => {
            const items = wardrobe[section.key];
            return (
              <section
                key={section.key}
                className="rounded-xl border border-stone-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                    {section.label}
                  </h3>
                  <span className="font-mono-code text-[11px] text-stone-400">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs italic text-stone-400">Nenhuma peça cadastrada.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((item, idx) => (
                      <span
                        key={`${item}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs text-stone-700"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(section.key, idx)}
                          aria-label={`Remover ${item}`}
                          className="text-stone-400 hover:text-stone-900 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAdd(e, section.key)}
                  className="flex items-center gap-1.5 pt-1"
                >
                  <input
                    type="text"
                    value={drafts[section.key]}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [section.key]: e.target.value }))
                    }
                    placeholder={section.placeholder}
                    className="flex-1 rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={`Adicionar em ${section.label}`}
                    className="inline-flex items-center justify-center rounded-lg bg-stone-900 p-1.5 text-stone-50 hover:bg-stone-800 transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>
              </section>
            );
          })}
        </div>

        <div className="border-t border-stone-200 bg-white p-4">
          {confirmReset ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-600">Restaurar peças padrão?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-50 hover:bg-stone-800 cursor-pointer"
                >
                  Confirmar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 py-2 text-xs font-medium text-stone-500 hover:border-stone-400 hover:text-stone-800 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restaurar guarda-roupa padrão</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

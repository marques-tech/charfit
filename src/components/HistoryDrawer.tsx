import { useState } from 'react';
import { Clock, Trash2, X } from 'lucide-react';
import type { SavedOutfit } from '../types/outfit';

interface HistoryDrawerProps {
  isOpen: boolean;
  items: SavedOutfit[];
  activeId: string | null;
  onSelect: (entry: SavedOutfit) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

function formatDateBr(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function HistoryDrawer({
  isOpen,
  items,
  activeId,
  onSelect,
  onDelete,
  onClearAll,
  onClose,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/35 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmClear(false);
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Histórico de outfits"
        className="flex h-full w-full max-w-sm flex-col border-l border-stone-200 bg-stone-50 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-stone-500" />
            <h2 className="text-sm font-semibold text-stone-900">
              Histórico ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Fechar histórico"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-xs text-stone-500">
              Nenhum outfit salvo ainda. Os looks gerados aparecerão automaticamente aqui.
            </div>
          ) : (
            items.map((item) => {
              const isSelected = item.id === activeId;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(item);
                      onClose();
                    }
                  }}
                  className={`group rounded-xl border p-3.5 transition cursor-pointer ${
                    isSelected
                      ? 'border-stone-900 bg-white'
                      : 'border-stone-200 bg-white/80 hover:border-stone-400 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-editorial text-lg leading-snug text-stone-900">
                        {item.outfit.titulo}
                      </p>
                      <p className="truncate text-xs text-stone-600 mt-0.5">
                        {item.inputs.personagem}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      aria-label={`Excluir ${item.outfit.titulo}`}
                      className="rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-800 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="flex -space-x-1">
                        {item.outfit.paleta.slice(0, 4).map((cor, i) => (
                          <span
                            key={i}
                            className="h-3.5 w-3.5 rounded-full border border-white"
                            style={{ backgroundColor: cor.hex }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-stone-500">{item.inputs.estilo}</span>
                    </div>
                    <span className="font-mono-code text-[10.5px] text-stone-400">
                      {formatDateBr(item.data)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white p-4">
            {confirmClear ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-stone-600">Limpar tudo?</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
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
                onClick={() => setConfirmClear(true)}
                className="w-full rounded-xl border border-stone-200 py-2 text-xs font-medium text-stone-500 hover:border-stone-400 hover:text-stone-800 transition cursor-pointer"
              >
                Limpar todo o histórico
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

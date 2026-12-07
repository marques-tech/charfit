import { useEffect, useState } from 'react';
import { Clock, KeyRound, Shirt } from 'lucide-react';
import { ApiKeyModal } from './components/ApiKeyModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { OutfitForm } from './components/OutfitForm';
import { OutfitResultCard } from './components/OutfitResultCard';
import { WardrobeDrawer } from './components/WardrobeDrawer';
import { generateOutfitWithGemini } from './services/geminiOutfit';
import {
  DEFAULT_WARDROBE,
  type OutfitInputs,
  type SavedOutfit,
  type WardrobeCategory,
  type WardrobeInventory,
} from './types/outfit';

const API_KEY_STORAGE = 'charfit_gemini_api_key_v1';
const HISTORY_STORAGE = 'charfit_history_v1';
const WARDROBE_STORAGE = 'charfit_wardrobe_v1';

function loadHistory(): SavedOutfit[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadWardrobe(): WardrobeInventory {
  try {
    const raw = localStorage.getItem(WARDROBE_STORAGE);
    if (!raw) return DEFAULT_WARDROBE;
    const parsed = JSON.parse(raw) as Partial<WardrobeInventory>;
    return {
      partesDeCima: Array.isArray(parsed.partesDeCima) ? parsed.partesDeCima : DEFAULT_WARDROBE.partesDeCima,
      jaquetas: Array.isArray(parsed.jaquetas) ? parsed.jaquetas : DEFAULT_WARDROBE.jaquetas,
      partesDeBaixo: Array.isArray(parsed.partesDeBaixo) ? parsed.partesDeBaixo : DEFAULT_WARDROBE.partesDeBaixo,
      calcados: Array.isArray(parsed.calcados) ? parsed.calcados : DEFAULT_WARDROBE.calcados,
      acessorios: Array.isArray(parsed.acessorios) ? parsed.acessorios : DEFAULT_WARDROBE.acessorios,
    };
  } catch {
    return DEFAULT_WARDROBE;
  }
}

export function App() {
  const envApiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? '';

  const [storedApiKey, setStoredApiKey] = useState<string>(
    () => localStorage.getItem(API_KEY_STORAGE) ?? '',
  );
  const [history, setHistory] = useState<SavedOutfit[]>(loadHistory);
  const [wardrobe, setWardrobe] = useState<WardrobeInventory>(loadWardrobe);
  const [activeEntry, setActiveEntry] = useState<SavedOutfit | null>(() => loadHistory()[0] ?? null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);

  const effectiveApiKey = storedApiKey.trim() || envApiKey;
  const wardrobeCount = Object.values(wardrobe).reduce((sum, list) => sum + list.length, 0);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE, JSON.stringify(history));
    } catch {
      // ignore quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(WARDROBE_STORAGE, JSON.stringify(wardrobe));
    } catch {
      // ignore quota errors
    }
  }, [wardrobe]);

  const handleSaveApiKey = (newKey: string) => {
    setStoredApiKey(newKey);
    if (newKey) {
      localStorage.setItem(API_KEY_STORAGE, newKey);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
    setErrorMessage(null);
  };

  const handleAddWardrobeItem = (category: WardrobeCategory, item: string) => {
    setWardrobe((prev) => ({
      ...prev,
      [category]: [...prev[category], item],
    }));
  };

  const handleRemoveWardrobeItem = (category: WardrobeCategory, index: number) => {
    setWardrobe((prev) => ({
      ...prev,
      [category]: prev[category].filter((_, idx) => idx !== index),
    }));
  };

  const handleResetWardrobe = () => {
    setWardrobe(DEFAULT_WARDROBE);
  };

  const runGeneration = async (inputs: OutfitInputs, previousTitle?: string) => {
    if (!effectiveApiKey) {
      setErrorMessage('Configure sua chave da API do Google Gemini para gerar outfits.');
      setIsApiModalOpen(true);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const outfit = await generateOutfitWithGemini(
        inputs,
        effectiveApiKey,
        wardrobe,
        previousTitle,
      );
      const saved: SavedOutfit = {
        id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        data: new Date().toISOString(),
        inputs,
        outfit,
      };
      setActiveEntry(saved);
      setHistory((prev) => [saved, ...prev]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro inesperado ao gerar o outfit.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeEntry?.id === id) {
      setActiveEntry(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveEntry(null);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <div className="flex items-baseline gap-2.5">
            <h1 className="font-editorial text-2xl sm:text-3xl tracking-tight text-stone-900">
              CharFit
            </h1>
            <span className="hidden md:inline text-xs text-stone-400">
              Outfits reais inspirados em personagens
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsWardrobeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-400 hover:text-stone-950 transition cursor-pointer"
            >
              <Shirt className="h-3.5 w-3.5 text-stone-500" />
              <span className="hidden sm:inline">Guarda-Roupa</span>
              <span className="font-mono-code rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-600">
                {wardrobeCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-400 hover:text-stone-950 transition cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5 text-stone-500" />
              <span className="hidden sm:inline">Histórico</span>
              {history.length > 0 && (
                <span className="font-mono-code rounded-full bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-600">
                  {history.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsApiModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-400 hover:text-stone-950 transition cursor-pointer"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  effectiveApiKey ? 'bg-stone-900' : 'bg-stone-300'
                }`}
              />
              <KeyRound className="h-3.5 w-3.5 text-stone-500" />
              <span className="hidden sm:inline">API Key</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-stone-300 bg-stone-100 px-4 py-3 text-xs text-stone-800"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-stone-500 hover:text-stone-900 underline cursor-pointer shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <OutfitForm
              syncedInputs={activeEntry?.inputs ?? null}
              onGenerate={(inputs) => {
                runGeneration(inputs);
                document
                  .getElementById('charfit-result')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              isLoading={isLoading}
            />
          </div>

          <div id="charfit-result" className="lg:col-span-7 scroll-mt-20">
            <OutfitResultCard
              entry={activeEntry}
              isLoading={isLoading}
              onGenerateVariation={() => {
                if (activeEntry) {
                  runGeneration(activeEntry.inputs, activeEntry.outfit.titulo);
                }
              }}
            />
          </div>
        </div>
      </main>

      <WardrobeDrawer
        isOpen={isWardrobeOpen}
        wardrobe={wardrobe}
        onAddItem={handleAddWardrobeItem}
        onRemoveItem={handleRemoveWardrobeItem}
        onReset={handleResetWardrobe}
        onClose={() => setIsWardrobeOpen(false)}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        items={history}
        activeId={activeEntry?.id ?? null}
        onSelect={(entry) => {
          setActiveEntry(entry);
          setErrorMessage(null);
          setIsLoading(false);
          setTimeout(() => {
            document
              .getElementById('charfit-result')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        }}
        onDelete={handleDeleteHistoryItem}
        onClearAll={handleClearHistory}
        onClose={() => setIsHistoryOpen(false)}
      />

      <ApiKeyModal
        isOpen={isApiModalOpen}
        currentKey={storedApiKey}
        hasEnvKey={Boolean(envApiKey)}
        onSave={handleSaveApiKey}
        onClose={() => setIsApiModalOpen(false)}
      />
    </div>
  );
}

export default App;

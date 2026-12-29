import { useState } from 'react';
import { Check, Languages, Plus, ShieldAlert } from 'lucide-react';
import type { DashboardSnapshot, TranslationResult } from '../../../shared/types.ts';
import { api } from '../api/client.ts';
import { stripLeadingEmoji } from '../utils/format.ts';

interface Props {
  snapshot: DashboardSnapshot;
  busy: boolean;
  onRefreshWithSnapshot: (snap: DashboardSnapshot, toastTitle: string, toastBody?: string) => void;
  onError: (msg: string) => void;
}

const SAMPLE_PHRASES = [
  'Fizemos deploy em produção na sexta, deu bug e quase tive burnout no home office.',
  'Levei ghosting no WhatsApp depois da reunião de alinhamento da sprint.',
  'Caramba! Esse captcha do PIX no Wi-Fi da nuvem é muito cringe.',
  'Participei de um hackathon de 1 hora com IA e virei meme nos stories!',
];

export function SteveNotebookView({ snapshot, busy, onRefreshWithSnapshot, onError }: Props) {
  const [inputText, setInputText] = useState(SAMPLE_PHRASES[0]!);
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [translating, setTranslating] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA'>('CULTURA');
  const [filter, setFilter] = useState<'TODOS' | 'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA'>('TODOS');

  const doneCount = snapshot.steveNotebook.filter((i) => i.completed).length;
  const totalCount = snapshot.steveNotebook.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const filteredItems =
    filter === 'TODOS'
      ? snapshot.steveNotebook
      : snapshot.steveNotebook.filter((i) => i.category === filter);

  const handleTranslate = async (textToUse?: string) => {
    const text = (textToUse ?? inputText).trim();
    if (text.length < 2) return;
    setTranslating(true);
    try {
      const res = await api.translate1943(text);
      setTranslation(res);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao traduzir frase.');
    } finally {
      setTranslating(false);
    }
  };

  const handleToggleItem = async (id: number) => {
    try {
      const res = await api.toggleNotebookItem(id);
      onRefreshWithSnapshot(
        res.snapshot,
        res.completed ? 'Referência compreendida' : 'Item reaberto no caderninho',
      );
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao atualizar caderninho.');
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 2) return;
    try {
      const res = await api.addNotebookItem({ title: newTitle.trim(), category: newCategory });
      setNewTitle('');
      onRefreshWithSnapshot(res.snapshot, 'Item adicionado ao caderninho');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Erro ao adicionar item.');
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="pb-5 border-b border-zinc-800/80 space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
          Arquivo 1943 · Sobrevivência Cultural do Capitão
        </h2>
        <p className="text-sm text-zinc-400">
          Decodifique termos contemporâneos para o vocabulário de Steve Rogers e gerencie o Caderninho Oficial.
        </p>
      </div>

      <div className="grid xl:grid-cols-12 gap-6 items-start">
        {/* Left: 1943 Field Translator */}
        <section className="xl:col-span-6 surface-card rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Decodificador 2026 → 1943</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Traduz gírias, jargão corporativo e termos de tecnologia.
              </p>
            </div>
            <Languages className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PHRASES.map((phrase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputText(phrase);
                  void handleTranslate(phrase);
                }}
                className="h-7 px-2.5 rounded-md border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-300 transition cursor-pointer"
              >
                Exemplo {idx + 1}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Digite uma frase com termos atuais (deploy, PIX, ghosting, captcha, daily, burnout...)"
              className="w-full p-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-sm text-zinc-100 resize-none leading-relaxed"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={translating || inputText.trim().length < 2}
                onClick={() => void handleTranslate()}
                className="h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition cursor-pointer disabled:opacity-40"
              >
                {translating ? 'Decodificando...' : 'Traduzir para 1943'}
              </button>
            </div>
          </div>

          {/* Archival 1943 Dispatch Card */}
          {translation && (
            <div className="memo-1943 rounded-lg p-5 space-y-4 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-400/70">
                <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-widest text-stone-700">
                  Despacho · Brooklyn · 1943
                </span>
                <span className="text-[11px] font-mono-tech font-semibold text-stone-800">
                  Confusão: {translation.confusionScore}%
                </span>
              </div>

              {translation.watchYourLanguage && (
                <div className="px-3 py-2 rounded border-2 border-red-800 bg-red-800/10 text-red-900 text-xs font-mono-tech font-bold uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Carimbo Moral: “Olha a língua, soldado!”</span>
                </div>
              )}

              <p className="font-editorial text-lg italic leading-relaxed text-stone-900">
                “{translation.translated}”
              </p>

              <div className="text-xs font-sans font-medium text-stone-800 bg-stone-900/[0.06] rounded-md px-3 py-2">
                {stripLeadingEmoji(translation.steveReaction)}
              </div>

              {translation.matches.length > 0 && (
                <div className="pt-3 border-t border-stone-400/60 space-y-2 font-sans">
                  <div className="text-[10px] font-mono-tech uppercase tracking-wider text-stone-600">
                    Termos Convertidos ({translation.matches.length})
                  </div>
                  <dl className="grid gap-1.5 text-xs">
                    {translation.matches.map((m, i) => (
                      <div key={i} className="grid grid-cols-[130px_1fr] gap-2">
                        <dt className="font-mono-tech font-semibold text-stone-900 truncate">
                          {m.modern}
                        </dt>
                        <dd className="text-stone-700">{m.vintage1943}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right: Captain's Field Notebook */}
        <section className="xl:col-span-6 surface-card rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-zinc-800/80 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">Caderninho Oficial do Capitão</h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {doneCount} de {totalCount} referências compreendidas
                </p>
              </div>
              <span className="font-mono-tech text-sm font-semibold text-zinc-100">{percent}%</span>
            </div>

            <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>

            {/* Filter & Add */}
            <div className="flex flex-wrap gap-1.5">
              {(['TODOS', 'CULTURA', 'TECNOLOGIA', 'SOBREVIVENCIA'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`h-7 px-2.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                    filter === cat
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {cat === 'TODOS'
                    ? 'Todos'
                    : cat === 'SOBREVIVENCIA'
                      ? 'Sobrevivência'
                      : cat.charAt(0) + cat.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddItem} className="flex flex-wrap sm:flex-nowrap gap-2">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Adicionar referência (ex.: Boleto vencido, Spotify...)"
                className="flex-1 min-w-[160px] h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-sky-500/70 focus:outline-none text-xs text-zinc-100"
              />
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as 'CULTURA' | 'TECNOLOGIA' | 'SOBREVIVENCIA')
                }
                className="h-9 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200"
              >
                <option value="CULTURA">Cultura</option>
                <option value="TECNOLOGIA">Tecnologia</option>
                <option value="SOBREVIVENCIA">Sobrevivência</option>
              </select>
              <button
                type="submit"
                disabled={busy || newTitle.trim().length < 2}
                className="h-9 px-3.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                Anotar
              </button>
            </form>
          </div>

          <div className="divide-y divide-zinc-800/70 max-h-[460px] overflow-y-auto">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={busy}
                onClick={() => void handleToggleItem(item.id)}
                className="w-full text-left px-5 py-3.5 hover:bg-zinc-900/55 transition flex items-start gap-3 cursor-pointer"
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                    item.completed
                      ? 'bg-emerald-500 border-emerald-500 text-zinc-950'
                      : 'border-zinc-700 bg-zinc-900'
                  }`}
                >
                  {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-medium ${
                        item.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="text-[10px] font-mono-tech uppercase text-zinc-500 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">“{item.steveComment}”</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

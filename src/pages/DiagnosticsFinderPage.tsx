import { useEffect, useState } from 'react';
import { Microscope, Search } from 'lucide-react';
import { SAMPLE_DIAGNOSTICS } from '../data/directory';
import { useApp } from '../context/AppContext';

const CATEGORIES = ['ALL', 'Blood Panel', 'Metabolic', 'Thyroid', 'Cardiac', 'Vitamins', 'Imaging'];

export function DiagnosticsFinderPage() {
  const { voiceFilters, clearVoiceFilters, addBooking, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    if (voiceFilters.diagnosticQuery !== undefined) {
      setQuery(voiceFilters.diagnosticQuery);
      clearVoiceFilters();
    }
  }, [voiceFilters.diagnosticQuery, clearVoiceFilters]);

  const filtered = SAMPLE_DIAGNOSTICS.filter((t) => {
    if (category !== 'ALL' && t.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
  });

  const handleBookLab = async (testName: string, providerName: string, price: number, slot: string) => {
    await addBooking({
      kind: 'diagnostic',
      targetName: `${testName} — ${providerName}`,
      detail: `Sample price ₹${price}`,
      preferredDate: new Date().toISOString().slice(0, 10),
      slot,
      status: 'requested',
      source: 'demo-directory',
      createdAt: new Date().toISOString(),
    });
    showToast(`Diagnostic request logged for ${testName}.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
          Diagnostic Test Finder
        </h1>
        <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
          Compare illustrative sample lab prices, fasting requirements, home collection options, and morning slots across providers.
        </p>
      </div>

      <div className="liquid-glass rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#756b6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search CBC, HbA1c, Thyroid, Vitamin D, X-Ray..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/[0.12] bg-white text-sm focus:outline-none focus:border-[#b91c1c]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === c ? 'bg-[#b91c1c] text-white' : 'bg-black/[0.04] text-[#3c3434] hover:bg-red-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((test) => (
          <div key={test.id} className="liquid-glass-subtle rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#756b6b]">
                  <Microscope className="w-3.5 h-3.5 text-[#b91c1c]" />
                  <span>{test.category}</span>
                  <span>·</span>
                  <span>{test.fastingRequired ? 'Fasting required' : 'No fasting'}</span>
                  <span>·</span>
                  <span>Report in {test.turnaround}</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#161212] mt-1">
                  {test.name}
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-[#756b6b] border-b border-black/[0.05]">
                    <th className="py-2 pr-3 font-medium">Lab Provider</th>
                    <th className="py-2 px-3 font-medium">Home Collection</th>
                    <th className="py-2 px-3 font-medium">Next Slot</th>
                    <th className="py-2 px-3 font-medium text-right">Sample Price</th>
                    <th className="py-2 pl-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {test.providers.map((p) => (
                    <tr key={p.name}>
                      <td className="py-3 pr-3 font-medium text-[#161212]">{p.name}</td>
                      <td className="py-3 px-3 text-xs text-[#5c5353]">
                        {p.homeCollection ? 'Available' : 'Centre visit'}
                      </td>
                      <td className="py-3 px-3 text-xs font-mono tabular-nums text-[#5c5353]">
                        {p.nextSlot}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#161212]">
                        ₹{p.priceInr}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleBookLab(test.name, p.name, p.priceInr, p.nextSlot)}
                          className="btn-glossy-white px-3 py-1.5 rounded-lg text-xs"
                        >
                          Request Slot
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

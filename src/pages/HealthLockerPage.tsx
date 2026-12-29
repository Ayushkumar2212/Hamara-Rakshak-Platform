import React, { useRef, useState } from 'react';
import { FolderLock, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { HealthDocument } from '../types/healthcare';

const CATS: Array<{ id: HealthDocument['category'] | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'prescription', label: 'Prescriptions' },
  { id: 'lab-report', label: 'Lab Reports' },
  { id: 'medicine', label: 'Medicines' },
  { id: 'imaging', label: 'Imaging' },
  { id: 'vaccine', label: 'Vaccines' },
  { id: 'discharge', label: 'Discharge' },
];

export function HealthLockerPage() {
  const { documents, addDocument, removeDocument, user } = useApp();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<HealthDocument['category'] | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HealthDocument['category']>('lab-report');
  const [summary, setSummary] = useState('');
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = documents.filter((d) => {
    if (cat !== 'all' && d.category !== cat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.fileName.toLowerCase().includes(q) ||
      d.aiSummary.toLowerCase().includes(q)
    );
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addDocument({
      title: title.trim(),
      category,
      fileName: pickedFile?.name || 'manual-record.txt',
      mimeType: pickedFile?.type || 'text/plain',
      fileSizeBytes: pickedFile?.size || 0,
      aiSummary: summary.trim() || 'Stored manually in Digital Health Locker.',
      uploadedAt: new Date().toISOString(),
    });
    setTitle('');
    setSummary('');
    setPickedFile(null);
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#161212]">
            Digital Health Locker
          </h1>
          <p className="text-sm text-[#5c5353] mt-1 max-w-[66ch]">
            Store structured document titles, categories, and AI scan summaries securely. {user ? 'Synced to your private Firestore vault.' : 'Currently saved locally in this browser.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="btn-glossy-red px-4 py-2.5 rounded-xl text-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Document
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleSave} className="liquid-glass rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-xs text-[#5c5353] space-y-1">
              <span>Document title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Annual Blood Panel December 2026"
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              />
            </label>
            <label className="text-xs text-[#5c5353] space-y-1">
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HealthDocument['category'])}
                className="w-full h-10 px-3 rounded-xl border border-black/[0.12] bg-white text-sm"
              >
                {CATS.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-xs text-[#5c5353] space-y-1">
            <span>Notes or clinical summary</span>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Key values, prescribing doctor, or follow-up reminder..."
              className="w-full p-3 rounded-xl border border-black/[0.12] bg-white text-sm"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <input
                ref={fileRef}
                type="file"
                onChange={(e) => setPickedFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn-glossy-white px-4 py-2 rounded-xl text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                {pickedFile ? pickedFile.name : 'Attach File Metadata'}
              </button>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-glossy-white px-4 py-2 rounded-xl text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-glossy-red px-5 py-2 rounded-xl text-xs">
                Save to Locker
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="liquid-glass rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#756b6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved documents or AI summaries..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/[0.12] bg-white text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                cat === c.id ? 'bg-[#b91c1c] text-white' : 'bg-black/[0.04] text-[#3c3434] hover:bg-red-50'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="liquid-glass-subtle rounded-2xl p-12 text-center space-y-2 text-[#756b6b]">
          <FolderLock className="w-9 h-9 mx-auto text-[#d0c8c8]" />
          <div className="text-sm font-medium text-[#3c3434]">Your Health Locker is empty</div>
          <p className="text-xs max-w-sm mx-auto">
            Add a record above or scan a prescription/report in AI Medical Scanner and save the extracted summary directly here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <div key={doc.id} className="liquid-glass-subtle rounded-2xl p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#991b1b] font-medium">
                    {doc.category} · {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#161212] mt-0.5 truncate">
                    {doc.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => removeDocument(doc.id)}
                  className="p-2 rounded-lg text-[#756b6b] hover:text-[#b91c1c] hover:bg-red-50 shrink-0"
                  aria-label="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-[#756b6b] font-mono truncate">
                {doc.fileName} {doc.fileSizeBytes > 0 ? `· ${(doc.fileSizeBytes / 1024).toFixed(0)} KB` : ''}
              </div>
              <p className="text-xs text-[#5c5353] leading-relaxed">{doc.aiSummary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

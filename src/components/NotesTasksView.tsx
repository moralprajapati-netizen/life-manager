import React, { useState } from 'react';
import { CheckSquare, Plus, Trash2, CheckCircle2, X } from 'lucide-react';
import { NoteTask } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface NotesTasksViewProps {
  notes: NoteTask[];
  language: Language;
  onAddNote: (note: Omit<NoteTask, 'id' | 'createdAt'>) => void;
  onToggleNote: (note: NoteTask) => void;
  onDeleteNote: (id: string) => void;
}

export const NotesTasksView: React.FC<NotesTasksViewProps> = ({
  notes,
  language,
  onAddNote,
  onToggleNote,
  onDeleteNote,
}) => {
  const t = TRANSLATIONS[language];
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddNote({
      title: title.trim(),
      content: content.trim(),
      isDone: false,
      tags: tags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setTitle('');
    setContent('');
    setTags('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
        <div>
          <span className="text-xs font-medium text-teal-200/80">
            {t.notes}
          </span>
          <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
            {notes.filter((n) => !n.isDone).length} {language === 'gu' ? 'બાકી કાર્યો' : 'Open Tasks'}
          </h2>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-teal-500 to-cyan-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          <span>{language === 'gu' ? 'નોંધ ઉમેરો' : 'Add Note'}</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {notes.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-stone-200">
            <CheckSquare className="w-8 h-8 mx-auto text-teal-500 mb-2" />
            <p className="text-stone-400 text-sm">{language === 'gu' ? 'કોઈ નોંધ નથી.' : 'No notes yet.'}</p>
          </div>
        ) : (
          notes.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-4 border transition flex items-start justify-between gap-2 ${
                n.isDone ? 'bg-stone-50 border-stone-100 opacity-70' : 'bg-white border-stone-200/80 shadow-sm'
              }`}
            >
              <div className="flex items-start space-x-3 min-w-0">
                <button onClick={() => onToggleNote(n)} className="mt-0.5 shrink-0">
                  {n.isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-600 fill-teal-100" />
                  ) : (
                    <span className="w-5 h-5 rounded-full border-2 border-stone-300 hover:border-teal-500 block" />
                  )}
                </button>
                <div className="min-w-0">
                  <h4 className={`text-sm font-bold ${n.isDone ? 'line-through text-stone-500' : 'text-stone-900'}`}>
                    {n.title}
                  </h4>
                  {n.content && <p className="text-xs text-stone-600 mt-1">{n.content}</p>}
                  {n.tags && n.tags.length > 0 && (
                    <p className="text-[11px] font-semibold text-teal-700 mt-1.5">
                      {n.tags.map((tag) => `#${tag}`).join(' · ')}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => onDeleteNote(n.id)}
                className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-3 max-h-[88dvh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-gray-900 text-base">{language === 'gu' ? 'નવી નોંધ / કાર્ય' : 'New Note / Task'}</h3>
              <button onClick={() => setIsAddOpen(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" required placeholder={t.title} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
              <textarea rows={3} placeholder={language === 'gu' ? 'વિગત...' : 'Details...'} value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
              <input type="text" placeholder={language === 'gu' ? 'ટૅગ્સ (અલ્પવિરામથી અલગ, દા.ત. ઘરકામ, દિવાળી)' : 'Tags (comma separated)'} value={tags} onChange={(e) => setTags(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-xs" />
              <div className="flex space-x-2 pt-2">
                <button type="button" onClick={() => setIsAddOpen(false)} className="flex-1 min-h-[44px] py-2 border rounded-xl text-xs font-bold">{t.cancel}</button>
                <button type="submit" className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-teal-500 to-cyan-600 text-white rounded-xl text-xs font-bold">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

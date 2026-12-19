/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { notesStorage, UltronNote } from '../services/notesStorage';
import { soundEffects } from '../services/soundEffects';
import {
  FileText,
  Plus,
  Pin,
  Trash2,
  Copy,
  Check,
  Search,
  Tag,
  Mic,
  Share2,
} from 'lucide-react';

interface NotesScreenProps {
  onQuickVoiceNote?: () => void;
}

export const NotesScreen: React.FC<NotesScreenProps> = ({ onQuickVoiceNote }) => {
  const [notes, setNotes] = useState<UltronNote[]>(notesStorage.getNotes());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<'general' | 'code' | 'voice' | 'task'>('general');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const refreshNotes = () => {
    setNotes(notesStorage.getNotes());
  };

  const handleSaveNewNote = () => {
    if (!newTitle.trim() && !newContent.trim()) return;
    soundEffects.playCommandSuccess();

    notesStorage.addNote({
      title: newTitle.trim() || 'Untitled Note',
      content: newContent.trim(),
      category: newCategory,
    });

    setNewTitle('');
    setNewContent('');
    setIsCreating(false);
    refreshNotes();
  };

  const handleDelete = (id: string) => {
    soundEffects.playClick();
    if (confirm('Delete this encrypted neural note?')) {
      notesStorage.deleteNote(id);
      refreshNotes();
    }
  };

  const handleTogglePin = (id: string) => {
    soundEffects.playClick();
    notesStorage.togglePin(id);
    refreshNotes();
  };

  const handleCopyNote = (id: string, text: string) => {
    soundEffects.playClick();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredNotes = notes.filter((n) => {
    const matchCategory = activeCategory === 'all' || n.category === activeCategory;
    const matchSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="flex flex-col gap-4 pb-24 max-w-4xl mx-auto px-4 pt-2">
      {/* Top Header & New Note Button */}
      <div className="flex items-center justify-between border-b border-red-950/60 pb-2">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-white uppercase">
            ENCRYPTED NEURAL MEMORY // OFFLINE NOTES
          </h2>
        </div>
        <button
          onClick={() => {
            soundEffects.playClick();
            setIsCreating(!isCreating);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-semibold uppercase shadow-[0_0_12px_#ff1a35] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Note Creation Form Drawer */}
      {isCreating && (
        <div className="bg-glass-card rounded-2xl p-4 sm:p-5 border border-red-600/50 shadow-[0_0_20px_rgba(255,26,53,0.2)] animate-in fade-in">
          <div className="flex items-center justify-between mb-3 text-xs font-mono text-red-400">
            <span>REGISTER NEW NOTE IN LOCAL STORAGE</span>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
              className="bg-black/60 border border-red-900 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none"
            >
              <option value="general">General</option>
              <option value="code">Code</option>
              <option value="voice">Voice</option>
              <option value="task">Task</option>
            </select>
          </div>

          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Note Title / Directive..."
            className="w-full bg-black/60 border border-red-950 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 mb-2 focus:outline-none focus:border-red-600"
          />

          <textarea
            rows={4}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Note content, code snippets, or voice transcripts..."
            className="w-full bg-black/60 border border-red-950 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 mb-3 focus:outline-none focus:border-red-600 font-mono"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setIsCreating(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveNewNote}
              className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-semibold uppercase shadow-md"
            >
              Save Note
            </button>
          </div>
        </div>
      )}

      {/* Search Bar & Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="flex-1 flex items-center bg-glass-card border border-red-950 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-red-400 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes or code archives..."
            className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full font-mono"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {['all', 'general', 'code', 'voice', 'task'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundEffects.playClick();
                setActiveCategory(cat);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-mono uppercase transition-colors shrink-0 ${
                activeCategory === cat
                  ? 'bg-red-900/60 text-white border border-red-700'
                  : 'bg-black/50 text-slate-400 border border-red-950 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className={`bg-glass-card rounded-2xl p-4 flex flex-col justify-between border transition-all ${
              note.pinned ? 'border-red-600/60 shadow-[0_0_15px_rgba(255,26,53,0.15)]' : 'border-red-950 hover:border-red-900'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono text-red-400 uppercase bg-red-950/40 px-2 py-0.5 rounded border border-red-900/40">
                  {note.category}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleTogglePin(note.id)}
                    className={`p-1 rounded hover:text-red-400 transition-colors ${
                      note.pinned ? 'text-red-500' : 'text-slate-500'
                    }`}
                    title={note.pinned ? 'Unpin Note' : 'Pin Note'}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleCopyNote(note.id, `${note.title}\n\n${note.content}`)}
                    className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors"
                    title="Copy Note Text"
                  >
                    {copiedId === note.id ? (
                      <Check className="w-3.5 h-3.5 text-red-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-bold text-white tracking-wide mb-1.5">{note.title}</h3>
              <p className="text-xs text-slate-300 font-mono leading-relaxed whitespace-pre-wrap line-clamp-4">
                {note.content}
              </p>
            </div>

            <div className="mt-4 pt-2 border-t border-red-950/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span>{new Date(note.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>100% OFFLINE</span>
            </div>
          </div>
        ))}

        {filteredNotes.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 font-mono text-xs">
            No notes found matching current query.
          </div>
        )}
      </div>
    </div>
  );
};

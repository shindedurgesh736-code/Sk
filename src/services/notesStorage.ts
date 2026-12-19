/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UltronNote {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  category: 'general' | 'code' | 'voice' | 'task';
  pinned?: boolean;
}

const STORAGE_KEY = 'ultron_offline_notes';

class NotesStorageService {
  private notes: UltronNote[] = [];

  constructor() {
    this.loadNotes();
  }

  private loadNotes() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.notes = JSON.parse(stored);
      } else {
        // Pre-seed with sample notes
        this.notes = [
          {
            id: 'note-01',
            title: 'Ultron Directives & Capabilities',
            content: '1. Autonomous offline neural responses enabled.\n2. Deep male vocal synthesis activated.\n3. Voice recognition in Hindi (hi-IN) and English (en-US).\n4. Mobile device intents for Camera, YouTube, and Web Search.',
            createdAt: Date.now() - 3600000,
            updatedAt: Date.now() - 3600000,
            category: 'general',
            pinned: true,
          },
          {
            id: 'note-02',
            title: 'Android Build Instructions',
            content: 'Package this application as a native APK using Capacitor or TWA. Run ./gradlew assembleDebug or export unsigned release APK via Android Studio.',
            createdAt: Date.now() - 7200000,
            updatedAt: Date.now() - 7200000,
            category: 'task',
            pinned: false,
          },
        ];
        this.saveNotes();
      }
    } catch {
      this.notes = [];
    }
  }

  private saveNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.notes));
    } catch {
      // ignore
    }
  }

  public getNotes(): UltronNote[] {
    return [...this.notes].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }

  public addNote(note: Omit<UltronNote, 'id' | 'createdAt' | 'updatedAt'>): UltronNote {
    const newNote: UltronNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      ...note,
    };
    this.notes.unshift(newNote);
    this.saveNotes();
    return newNote;
  }

  public updateNote(id: string, updates: Partial<Omit<UltronNote, 'id' | 'createdAt'>>): UltronNote | null {
    const idx = this.notes.findIndex((n) => n.id === id);
    if (idx === -1) return null;
    this.notes[idx] = {
      ...this.notes[idx],
      ...updates,
      updatedAt: Date.now(),
    };
    this.saveNotes();
    return this.notes[idx];
  }

  public deleteNote(id: string) {
    this.notes = this.notes.filter((n) => n.id !== id);
    this.saveNotes();
  }

  public togglePin(id: string) {
    const note = this.notes.find((n) => n.id === id);
    if (note) {
      note.pinned = !note.pinned;
      note.updatedAt = Date.now();
      this.saveNotes();
    }
  }
}

export const notesStorage = new NotesStorageService();


import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface Note {
  id: number;
  title: string;
  content: string;
  tags: string[];
}

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.sass'
})
export class NotesComponent {

  searchTerm = '';
  selectedTag = '';
  expandedNoteId: number | null = null;

  showForm = false;
  editingNoteId: number | null = null;

  newTag = '';

  availableTags: string[] = [
    'Personale',
    'Lavoro',
    'Idee',
    'Viaggi',
    'Libri',
    'Progetti'
  ];

  notes: Note[] = [
    {
      id: 1,
      title: 'Idee per il futuro',
      content: 'Raccogliere qui tutte le idee per i prossimi progetti personali.\n\nVorrei dedicare più tempo ai progetti creativi e imparare nuove competenze.',
      tags: ['Idee', 'Personale']
    },
    {
      id: 2,
      title: 'Libri da leggere',
      content: 'Lista dei libri che vorrei leggere:\n\n- Il nome della rosa\n- 1984\n- Il signore degli anelli\n- Il piccolo principe',
      tags: ['Libri', 'Personale']
    },
    {
      id: 3,
      title: 'Organizzazione viaggio',
      content: 'Preparare una lista delle cose da portare, controllare i documenti e organizzare gli spostamenti.',
      tags: ['Viaggi', 'Idee']
    },
    {
      id: 4,
      title: 'Progetti di lavoro',
      content: 'Annotare le attività da completare e le idee da discutere durante le prossime riunioni.',
      tags: ['Lavoro', 'Progetti']
    }
  ];

  newNote: Note = this.getEmptyNote();

  get filteredNotes(): Note[] {
    const search = this.searchTerm.toLowerCase().trim();

    return this.notes.filter(note => {
      const matchesSearch =
        note.title.toLowerCase().includes(search) ||
        note.content.toLowerCase().includes(search) ||
        note.tags.some(tag => tag.toLowerCase().includes(search));

      const matchesTag =
        !this.selectedTag || note.tags.includes(this.selectedTag);

      return matchesSearch && matchesTag;
    });
  }

  getEmptyNote(): Note {
    return {
      id: 0,
      title: '',
      content: '',
      tags: []
    };
  }

  toggleNote(note: Note): void {
    this.expandedNoteId =
      this.expandedNoteId === note.id ? null : note.id;
  }

  toggleForm(): void {
    this.showForm = !this.showForm;

    if (!this.showForm) {
      this.resetForm();
    }
  }

  addTag(): void {
    const tag = this.newTag.trim();

    if (!tag) {
      return;
    }

    const existingTag = this.availableTags.find(
      item => item.toLowerCase() === tag.toLowerCase()
    );

    const finalTag = existingTag || tag;

    if (!this.newNote.tags.includes(finalTag)) {
      this.newNote.tags.push(finalTag);
    }

    if (!this.availableTags.some(
      item => item.toLowerCase() === finalTag.toLowerCase()
    )) {
      this.availableTags.push(finalTag);
    }

    this.newTag = '';
  }

  removeTag(tag: string): void {
    this.newNote.tags = this.newNote.tags.filter(
      item => item !== tag
    );
  }

  toggleTag(tag: string): void {
    if (this.newNote.tags.includes(tag)) {
      this.removeTag(tag);
    } else {
      this.newNote.tags.push(tag);
    }
  }

  saveNote(): void {
    if (!this.newNote.title.trim()) {
      return;
    }

    if (this.editingNoteId !== null) {
      const index = this.notes.findIndex(
        note => note.id === this.editingNoteId
      );

      if (index !== -1) {
        this.notes[index] = {
          ...this.newNote,
          id: this.editingNoteId,
          tags: [...this.newNote.tags]
        };
      }
    } else {
      this.notes.unshift({
        ...this.newNote,
        id: Date.now(),
        tags: [...this.newNote.tags]
      });
    }

    this.closeForm();
  }

  editNote(note: Note, event: Event): void {
    event.stopPropagation();

    this.newNote = {
      ...note,
      tags: [...note.tags]
    };

    this.editingNoteId = note.id;
    this.showForm = true;
    this.expandedNoteId = null;
  }

  deleteNote(noteId: number, event: Event): void {
    event.stopPropagation();

    if (!confirm('Vuoi davvero eliminare questa nota?')) {
      return;
    }

    this.notes = this.notes.filter(note => note.id !== noteId);

    if (this.expandedNoteId === noteId) {
      this.expandedNoteId = null;
    }
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  resetForm(): void {
    this.newNote = this.getEmptyNote();
    this.editingNoteId = null;
    this.newTag = '';
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedTag = '';
  }
}

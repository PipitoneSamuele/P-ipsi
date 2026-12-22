
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Note } from '../../../core/models/note';
import { NotesService } from '../../../core/services/note.service';
import { ModalComponent } from '../../../shared/modal/modal.component';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.sass'
})
export class NotesComponent implements OnInit {

  searchTerm = '';
  selectedTag = '';
  expandedNoteId: string | null = null;

  showForm = false;
  editingNoteId: string | null = null;

  newTag = '';

  availableTags: string[] = [
    'Personale',
    'Lavoro',
    'Idee',
    'Viaggi',
    'Libri',
    'Progetti'
  ];

  notes: Note[] = [];

  newNote: Note = this.getEmptyNote();

  loading = false;
  errorMessage = '';

  constructor(private notesService: NotesService) {}

  ngOnInit(): void {
    this.loadNotes();
  }

  loadNotes(): void {
    this.loading = true;
    this.errorMessage = '';

    this.notesService.getAllNotes().subscribe({
      next: (notes) => {
        this.notes = notes;

        // Recupera anche i tag personalizzati già salvati.
        notes.forEach(note => {
          note.tags.forEach(tag => {
            if (!this.availableTags.some(
              item => item.toLowerCase() === tag.toLowerCase()
            )) {
              this.availableTags.push(tag);
            }
          });
        });

        this.loading = false;
      },
      error: (error) => {
        console.error('Errore caricamento note:', error);
        this.errorMessage = 'Impossibile caricare le note.';
        this.loading = false;
      }
    });
  }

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
      id: '',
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

    const noteData: Note = {
      id: this.editingNoteId ?? '',
      title: this.newNote.title.trim(),
      content: this.newNote.content,
      tags: [...this.newNote.tags]
    };

    if (this.editingNoteId !== null) {
      this.notesService.updateNote(
        this.editingNoteId,
        noteData
      ).subscribe({
        next: (updatedNote) => {
          const index = this.notes.findIndex(
            note => note.id === updatedNote.id
          );

          if (index !== -1) {
            this.notes[index] = updatedNote;
          }

          this.closeForm();
        },
        error: (error) => {
          console.error('Errore modifica nota:', error);
          this.errorMessage = 'Impossibile modificare la nota.';
        }
      });
    } else {
      this.notesService.addNote(noteData).subscribe({
        next: (createdNote) => {
          this.notes = [createdNote, ...this.notes];
          this.closeForm();
        },
        error: (error) => {
          console.error('Errore creazione nota:', error);
          this.errorMessage = 'Impossibile salvare la nota.';
        }
      });
    }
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

  deleteNote(noteId: string, event: Event): void {
    event.stopPropagation();

    this.notesService.deleteNote(noteId).subscribe({
      next: () => {
        this.notes = this.notes.filter(
          note => note.id !== noteId
        );

        if (this.expandedNoteId === noteId) {
          this.expandedNoteId = null;
        }
      },
      error: (error) => {
        console.error('Errore eliminazione nota:', error);
        this.errorMessage = 'Impossibile eliminare la nota.';
      }
    });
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

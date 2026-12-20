package it.personal.personal_service.services;

import it.personal.personal_service.model.Note;
import it.personal.personal_service.repositories.NoteRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;

    public NoteService(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    public List<Note> getAllNotes() {
        return noteRepository.findAll();
    }

    public Note getNoteById(String id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nota non trovata"));
    }

    public Note addNote(Note note) {
        note.setId(null);

        if (note.getTags() == null) {
            note.setTags(new ArrayList<>());
        }

        return noteRepository.save(note);
    }

    public Note updateNote(String id, Note updatedNote) {
        Note existingNote = getNoteById(id);

        existingNote.setTitle(updatedNote.getTitle());
        existingNote.setContent(updatedNote.getContent());
        existingNote.setTags(updatedNote.getTags() != null
                ? updatedNote.getTags()
                : new ArrayList<>());

        return noteRepository.save(existingNote);
    }

    public void deleteNote(String id) {
        noteRepository.deleteById(id);
    }
}

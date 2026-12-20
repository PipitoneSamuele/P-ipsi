package it.personal.personal_service.repositories;

import it.personal.personal_service.model.Note;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface NoteRepository extends MongoRepository<Note, String> {
}

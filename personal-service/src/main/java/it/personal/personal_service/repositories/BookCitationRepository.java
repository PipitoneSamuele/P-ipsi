package it.personal.personal_service.repositories;

import it.personal.personal_service.model.ReadBook;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BookCitationRepository extends MongoRepository<ReadBook, String> {
}


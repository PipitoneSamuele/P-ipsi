
package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.Book;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BookRepository extends MongoRepository<Book, Long> {
}

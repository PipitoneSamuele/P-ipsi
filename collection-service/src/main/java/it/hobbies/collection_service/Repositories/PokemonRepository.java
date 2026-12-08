
package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.PokemonCollection;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PokemonRepository extends MongoRepository<PokemonCollection, Long> {
}

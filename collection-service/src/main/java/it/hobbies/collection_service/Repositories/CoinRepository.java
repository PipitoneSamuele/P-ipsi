
package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.Coin;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CoinRepository extends MongoRepository<Coin, Long> {
}

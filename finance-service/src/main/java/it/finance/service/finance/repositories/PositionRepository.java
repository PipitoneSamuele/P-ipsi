
package it.finance.service.finance.repositories;

import it.finance.service.model.Position;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PositionRepository
        extends MongoRepository<Position, String> {
}

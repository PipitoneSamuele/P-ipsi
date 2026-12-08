package it.finance.service.finance.repositories;

import it.finance.service.model.Wealth;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface WealthRepository extends MongoRepository<Wealth, String> {
}


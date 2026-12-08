package it.finance.service.finance.repositories;

import it.finance.service.model.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TransactionRepository
        extends MongoRepository<Transaction, String> {

    List<Transaction> findAllByOrderByDateDesc();
}

package it.finance.service.finance.services;

import it.finance.service.finance.repositories.TransactionRepository;
import it.finance.service.model.Transaction;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByDateDesc();
    }

    public Transaction getTransactionById(String id) {
        return transactionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Transazione non trovata"));
    }

    public Transaction createTransaction(Transaction transaction) {

        if (transaction.getAmount() == null
                || transaction.getAmount().signum() <= 0) {
            throw new IllegalArgumentException(
                    "L'importo deve essere maggiore di zero");
        }

        if (transaction.getDescription() == null
                || transaction.getDescription().isBlank()) {
            throw new IllegalArgumentException(
                    "La descrizione è obbligatoria");
        }

        if (transaction.getType() == null) {
            throw new IllegalArgumentException(
                    "Il tipo di transazione è obbligatorio");
        }

        if (transaction.getDate() == null) {
            throw new IllegalArgumentException(
                    "La data è obbligatoria");
        }

        transaction.setId(null);

        return transactionRepository.save(transaction);
    }

    public void deleteTransaction(String id) {
        if (!transactionRepository.existsById(id)) {
            throw new RuntimeException("Transazione non trovata");
        }

        transactionRepository.deleteById(id);
    }

    public Transaction updateTransaction(String id, Transaction updated) {
        Transaction existing = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transazione non trovata"));

        existing.setDescription(updated.getDescription());
        existing.setAmount(updated.getAmount());
        existing.setType(updated.getType());
        existing.setCategory(updated.getCategory());
        existing.setDate(updated.getDate());
        existing.setNotes(updated.getNotes());

        return transactionRepository.save(existing);
    }
}

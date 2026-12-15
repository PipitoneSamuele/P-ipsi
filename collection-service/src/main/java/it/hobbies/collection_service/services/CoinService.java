package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.CoinRepository;
import it.hobbies.collection_service.model.Coin;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CoinService {

    private final CoinRepository coinRepository;

    public CoinService(CoinRepository coinRepository) {
        this.coinRepository = coinRepository;
    }

    public List<Coin> getAllCoins() {
        return coinRepository.findAll();
    }

    public Optional<Coin> updateCoinStatus(Long id, String status) {

        if (!status.equals("possessed") && !status.equals("missing")) {
            return Optional.empty();
        }

        Optional<Coin> coinOptional = coinRepository.findById(id);

        if (coinOptional.isEmpty()) {
            return Optional.empty();
        }

        Coin coin = coinOptional.get();
        coin.setStatus(status);

        return Optional.of(coinRepository.save(coin));
    }

    // Aggiunge una nuova moneta
    public Coin addCoin(Coin coin) {

        if (!"ordinary".equals(coin.getType())
                && !"commemorative".equals(coin.getType())) {
            throw new IllegalArgumentException("Tipologia di moneta non valida");
        }

        // Genera il prossimo ID numerico
        Long nextId = coinRepository.findAll().stream()
                .map(Coin::getId)
                .filter(id -> id != null)
                .max(Long::compareTo)
                .orElse(0L) + 1;

        coin.setId(nextId);

        // Ogni nuova moneta viene inizialmente considerata mancante
        coin.setStatus("missing");

        return coinRepository.save(coin);
    }

    // Elimina una singola moneta
    public boolean deleteCoin(Long id) {

        if (!coinRepository.existsById(id)) {
            return false;
        }

        coinRepository.deleteById(id);
        return true;
    }
}
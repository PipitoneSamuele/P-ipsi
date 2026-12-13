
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

}

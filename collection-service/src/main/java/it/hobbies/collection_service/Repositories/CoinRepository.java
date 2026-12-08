
package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.Coin;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class CoinRepository {

    private final List<Coin> coins = new ArrayList<>();

    public CoinRepository() {
        initializeData();
    }

    private void initializeData() {

        coins.add(new Coin(
                1L, "Italia", 2022, "1 cent", "ordinary",
                "missing", "Monumento a Castel del Monte", "#b87333", "1"
        ));

        coins.add(new Coin(
                2L, "Italia", 2021, "2 cent", "ordinary",
                "missing", "Mole Antonelliana", "#b87333", "2"
        ));

        coins.add(new Coin(
                3L, "Italia", 2023, "5 cent", "ordinary",
                "possessed", "Colosseo", "#b87333", "5"
        ));

        coins.add(new Coin(
                4L, "Italia", 2022, "10 cent", "ordinary",
                "possessed", "Venere di Botticelli", "#d5a900", "10"
        ));

        coins.add(new Coin(
                5L, "Francia", 2023, "20 cent", "ordinary",
                "missing", "Seminatrice", "#d5a900", "20"
        ));

        coins.add(new Coin(
                6L, "Germania", 2022, "50 cent", "ordinary",
                "possessed", "Porta di Brandeburgo", "#d5a900", "50"
        ));

        coins.add(new Coin(
                7L, "Italia", 2023, "1 euro", "ordinary",
                "possessed", "Uomo vitruviano", "#d5a900", "1€"
        ));

        coins.add(new Coin(
                8L, "Spagna", 2021, "2 euro", "ordinary",
                "missing", "Re Felipe VI", "#d5a900", "2€"
        ));

        coins.add(new Coin(
                9L, "Italia", 2022, "2 euro", "commemorative",
                "possessed", "Giovanni Falcone e Paolo Borsellino",
                "#d5a900", "2€"
        ));

        coins.add(new Coin(
                10L, "Italia", 2023, "2 euro", "commemorative",
                "missing", "Alessandro Manzoni", "#d5a900", "2€"
        ));

        coins.add(new Coin(
                11L, "Francia", 2022, "2 euro", "commemorative",
                "possessed", "Jacques Chirac", "#d5a900", "2€"
        ));

        coins.add(new Coin(
                12L, "Germania", 2023, "2 euro", "commemorative",
                "missing", "Amburgo - Elbphilharmonie",
                "#d5a900", "2€"
        ));

        coins.add(new Coin(
                13L, "Spagna", 2022, "2 euro", "commemorative",
                "possessed", "Parco nazionale di Garajonay",
                "#d5a900", "2€"
        ));

        coins.add(new Coin(
                14L, "Portogallo", 2023, "2 euro", "commemorative",
                "missing", "Pace", "#d5a900", "2€"
        ));
    }

    public List<Coin> findAll() {
        return coins;
    }

    public Optional<Coin> findById(Long id) {
        return coins.stream()
                .filter(coin -> coin.getId().equals(id))
                .findFirst();
    }

    public boolean updateStatus(Long id, String status) {
        Optional<Coin> coinOptional = findById(id);

        if (coinOptional.isEmpty()) {
            return false;
        }

        coinOptional.get().setStatus(status);

        return true;
    }
}

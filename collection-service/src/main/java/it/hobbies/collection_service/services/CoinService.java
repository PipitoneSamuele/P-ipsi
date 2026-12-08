package it.hobbies.collection_service.services;

import it.hobbies.collection_service.model.Coin;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CoinService {

    private final Map<Long, Coin> coins = new LinkedHashMap<>();

    public CoinService() {
        initializeCoins();
    }

    public List<Coin> getAllCoins() {
        return new ArrayList<>(coins.values());
    }


    public Optional<Coin> updateCoinStatus(Long id, String status) {
        if (!status.equals("possessed") && !status.equals("missing")) {
            return Optional.empty();
        }

        Coin coin = coins.get(id);

        if (coin == null) {
            return Optional.empty();
        }

        coin.setStatus(status);

        return Optional.of(coin);
    }


    private void initializeCoins() {
        add(1, "Italia", 2022, "1 cent", "ordinary",
                "possessed", "Monumento a Castel del Monte", "#b87333", "1");

        add(2, "Italia", 2021, "2 cent", "ordinary",
                "missing", "Mole Antonelliana", "#b87333", "2");

        add(3, "Italia", 2023, "5 cent", "ordinary",
                "possessed", "Colosseo", "#b87333", "5");

        add(4, "Italia", 2022, "10 cent", "ordinary",
                "possessed", "Venere di Botticelli", "#d5a900", "10");

        add(5, "Francia", 2023, "20 cent", "ordinary",
                "missing", "Seminatrice", "#d5a900", "20");

        add(6, "Germania", 2022, "50 cent", "ordinary",
                "possessed", "Porta di Brandeburgo", "#d5a900", "50");

        add(7, "Italia", 2023, "1 euro", "ordinary",
                "possessed", "Uomo vitruviano", "#d5a900", "1€");

        add(8, "Spagna", 2021, "2 euro", "ordinary",
                "missing", "Re Felipe VI", "#d5a900", "2€");

        add(9, "Italia", 2022, "2 euro", "commemorative",
                "possessed", "Giovanni Falcone e Paolo Borsellino", "#d5a900", "2€");

        add(10, "Italia", 2023, "2 euro", "commemorative",
                "missing", "Alessandro Manzoni", "#d5a900", "2€");

        add(11, "Francia", 2022, "2 euro", "commemorative",
                "possessed", "Jacques Chirac", "#d5a900", "2€");

        add(12, "Germania", 2023, "2 euro", "commemorative",
                "missing", "Amburgo - Elbphilharmonie", "#d5a900", "2€");

        add(13, "Spagna", 2022, "2 euro", "commemorative",
                "possessed", "Parco nazionale di Garajonay", "#d5a900", "2€");

        add(14, "Portogallo", 2023, "2 euro", "commemorative",
                "missing", "Pace", "#d5a900", "2€");
    }

    private void add(
            long id,
            String country,
            int year,
            String value,
            String type,
            String status,
            String theme,
            String color,
            String symbol
    ) {
        coins.put(id, new Coin(
                id,
                country,
                year,
                value,
                type,
                status,
                theme,
                color,
                symbol
        ));
    }
}

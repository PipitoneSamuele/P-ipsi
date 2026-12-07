package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class PokemonRepository {

    private final List<PokemonCollection> collections = new ArrayList<>();

    public PokemonRepository() {
        initializeData();
    }

    private void initializeData() {

        // Scarlatto e Violetto
        List<PokemonCard> scarletCards = List.of(
                new PokemonCard(1L, "Pikachu", "025", "Scarlatto e Violetto",
                        "https://images.pokemontcg.io/sv1/63.png", true,
                        new BigDecimal("12.00"), new BigDecimal("15.00")),

                new PokemonCard(2L, "Charizard", "006", "Scarlatto e Violetto",
                        "https://images.pokemontcg.io/sv1/6.png", false,
                        new BigDecimal("25.00"), new BigDecimal("32.00")),

                new PokemonCard(3L, "Mewtwo", "150", "Scarlatto e Violetto",
                        "https://images.pokemontcg.io/sv1/58.png", true,
                        new BigDecimal("8.00"), new BigDecimal("10.00"))
        );

        collections.add(new PokemonCollection(
                1L,
                "Scarlatto e Violetto",
                "La collezione Scarlatto e Violetto",
                "https://images.pokemontcg.io/sv1/logo.png",
                45,
                198,
                new BigDecimal("320.00"),
                new BigDecimal("410.00"),
                new ArrayList<>(scarletCards)
        ));

        // Pokémon 151
        List<PokemonCard> pokemon151Cards = List.of(
                new PokemonCard(1L, "Bulbasaur", "001", "Pokémon 151",
                        "https://images.pokemontcg.io/sv3pt5/1.png", true,
                        new BigDecimal("5.00"), new BigDecimal("7.00")),

                new PokemonCard(2L, "Squirtle", "007", "Pokémon 151",
                        "https://images.pokemontcg.io/sv3pt5/7.png", false,
                        new BigDecimal("6.00"), new BigDecimal("8.00"))
        );

        collections.add(new PokemonCollection(
                2L,
                "Pokémon 151",
                "La collezione dedicata ai primi 151 Pokémon",
                "https://images.pokemontcg.io/sv3pt5/logo.png",
                80,
                207,
                new BigDecimal("250.00"),
                new BigDecimal("290.00"),
                new ArrayList<>(pokemon151Cards)
        ));

        // Spada e Scudo
        List<PokemonCard> swordShieldCards = List.of(
                new PokemonCard(1L, "Eevee", "125", "Spada e Scudo",
                        "https://images.pokemontcg.io/swsh1/125.png", true,
                        new BigDecimal("3.00"), new BigDecimal("4.00"))
        );

        collections.add(new PokemonCollection(
                3L,
                "Spada e Scudo",
                "La collezione Spada e Scudo",
                "https://images.pokemontcg.io/swsh1/logo.png",
                120,
                300,
                new BigDecimal("180.00"),
                new BigDecimal("210.00"),
                new ArrayList<PokemonCard>(swordShieldCards)
        ));
    }

    public List<PokemonCollection> findAll() {
        return collections;
    }

    public Optional<PokemonCollection> findById(Long id) {
        return collections.stream()
                .filter(collection -> collection.getId().equals(id))
                .findFirst();
    }
}

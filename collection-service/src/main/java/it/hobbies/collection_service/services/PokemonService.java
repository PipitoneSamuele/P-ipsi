
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.PokemonRepository;
import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class PokemonService {

    private final PokemonRepository pokemonRepository;

    public PokemonService(PokemonRepository pokemonRepository) {
        this.pokemonRepository = pokemonRepository;
    }

    @PostConstruct
    public void initializeData() {

        // Se ci sono già dati, non reinseriamo quelli demo.
        if (pokemonRepository.count() > 0) {
            return;
        }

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

        PokemonCollection scarletCollection = new PokemonCollection(
                1L,
                "Scarlatto e Violetto",
                "La collezione Scarlatto e Violetto",
                "https://images.pokemontcg.io/sv1/logo.png",
                45,
                198,
                new BigDecimal("320.00"),
                new BigDecimal("410.00"),
                new ArrayList<>(scarletCards)
        );

        // Pokémon 151
        List<PokemonCard> pokemon151Cards = List.of(
                new PokemonCard(1L, "Bulbasaur", "001", "Pokémon 151",
                        "https://images.pokemontcg.io/sv3pt5/1.png", true,
                        new BigDecimal("5.00"), new BigDecimal("7.00")),

                new PokemonCard(2L, "Squirtle", "007", "Pokémon 151",
                        "https://images.pokemontcg.io/sv3pt5/7.png", false,
                        new BigDecimal("6.00"), new BigDecimal("8.00"))
        );

        PokemonCollection pokemon151Collection = new PokemonCollection(
                2L,
                "Pokémon 151",
                "La collezione dedicata ai primi 151 Pokémon",
                "https://images.pokemontcg.io/sv3pt5/logo.png",
                80,
                207,
                new BigDecimal("250.00"),
                new BigDecimal("290.00"),
                new ArrayList<>(pokemon151Cards)
        );

        // Spada e Scudo
        List<PokemonCard> swordShieldCards = List.of(
                new PokemonCard(1L, "Eevee", "125", "Spada e Scudo",
                        "https://images.pokemontcg.io/swsh1/125.png", true,
                        new BigDecimal("3.00"), new BigDecimal("4.00"))
        );

        PokemonCollection swordShieldCollection = new PokemonCollection(
                3L,
                "Spada e Scudo",
                "La collezione Spada e Scudo",
                "https://images.pokemontcg.io/swsh1/logo.png",
                120,
                300,
                new BigDecimal("180.00"),
                new BigDecimal("210.00"),
                new ArrayList<>(swordShieldCards)
        );

        pokemonRepository.saveAll(List.of(
                scarletCollection,
                pokemon151Collection,
                swordShieldCollection
        ));
    }

    public List<PokemonCollection> getAllCollections() {
        return pokemonRepository.findAll();
    }

    public Optional<PokemonCollection> getCollectionById(Long id) {
        return pokemonRepository.findById(id);
    }

    public boolean updateCardOwnership(
            Long collectionId,
            Long cardId,
            boolean owned) {

        Optional<PokemonCollection> optionalCollection =
                pokemonRepository.findById(collectionId);

        if (optionalCollection.isEmpty()) {
            return false;
        }

        PokemonCollection collection = optionalCollection.get();

        Optional<PokemonCard> optionalCard = collection.getCards()
                .stream()
                .filter(card -> card.getId().equals(cardId))
                .findFirst();

        if (optionalCard.isEmpty()) {
            return false;
        }

        PokemonCard card = optionalCard.get();

        // Aggiorniamo i totali solo se lo stato è cambiato.
        if (card.isOwned() != owned) {
            card.setOwned(owned);

            int difference = owned ? 1 : -1;

            collection.setOwnedCards(
                    Math.max(0, collection.getOwnedCards() + difference)
            );

            // Salviamo la collezione aggiornata in MongoDB.
            pokemonRepository.save(collection);
        }

        return true;
    }

    public boolean deleteCollection(Long id) {

        Optional<PokemonCollection> collection =
                pokemonRepository.findById(id);

        if (collection.isEmpty()) {
            return false;
        }

        pokemonRepository.delete(collection.get());

        return true;
    }

    public PokemonCollection createCollection(PokemonCollection collection) {

        Long nextId = pokemonRepository.findAll()
                .stream()
                .map(PokemonCollection::getId)
                .filter(id -> id != null)
                .max(Long::compareTo)
                .orElse(0L) + 1L;

        PokemonCollection newCollection = new PokemonCollection();

        newCollection.setId(nextId);
        newCollection.setName(collection.getName().trim());
        newCollection.setDescription(collection.getDescription());
        newCollection.setImage(collection.getImage());
        newCollection.setOwnedCards(0);
        newCollection.setTotalCards(collection.getTotalCards());
        newCollection.setSpentAmount(BigDecimal.ZERO);
        newCollection.setCurrentValue(BigDecimal.ZERO);
        newCollection.setCards(new ArrayList<>());

        return pokemonRepository.save(newCollection);
    }
}

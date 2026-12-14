
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.PokemonRepository;
import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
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
                    (int) collection.getCards()
                            .stream()
                            .filter(PokemonCard::isOwned)
                            .count()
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
        newCollection.setTotalCards(0);
        newCollection.setSpentAmount(BigDecimal.ZERO);
        newCollection.setCurrentValue(BigDecimal.ZERO);
        newCollection.setCards(new ArrayList<>());

        return pokemonRepository.save(newCollection);
    }


    public Optional<PokemonCard> addCardToCollection(
            Long collectionId,
            PokemonCard newCard) {

        Optional<PokemonCollection> optionalCollection =
                pokemonRepository.findById(collectionId);

        if (optionalCollection.isEmpty()) {
            return Optional.empty();
        }

        PokemonCollection collection = optionalCollection.get();

        if (collection.getCards() == null) {
            collection.setCards(new ArrayList<>());
        }

        // Generiamo un ID progressivo per la carta
        Long nextCardId = collection.getCards()
                .stream()
                .map(PokemonCard::getId)
                .filter(id -> id != null)
                .max(Long::compareTo)
                .orElse(0L) + 1L;

        // Creiamo la nuova carta
        PokemonCard card = new PokemonCard();

        card.setId(nextCardId);
        card.setName(newCard.getName().trim());
        card.setNumber(newCard.getNumber());
        card.setSet(newCard.getSet());
        card.setImage(newCard.getImage());
        card.setOwned(false);

        // La aggiungiamo alla collezione
        collection.getCards().add(card);

        // Aggiorniamo automaticamente le statistiche
        collection.setTotalCards(collection.getCards().size());

        collection.setOwnedCards(
                (int) collection.getCards()
                        .stream()
                        .filter(PokemonCard::isOwned)
                        .count()
        );

        // Salviamo su MongoDB
        pokemonRepository.save(collection);

        return Optional.of(card);
    }

    public PokemonCollection removeCard(Long collectionId, Long cardId) {
        PokemonCollection collection = pokemonRepository.findById(collectionId)
                .orElseThrow(() -> new RuntimeException("Collezione non trovata"));

        boolean removed = collection.getCards()
                .removeIf(card -> card.getId().equals(cardId));

        if (!removed) {
            throw new RuntimeException("Carta non trovata");
        }

        collection.setTotalCards(collection.getCards().size());

        collection.setOwnedCards(
                (int) collection.getCards().stream()
                        .filter(PokemonCard::isOwned)
                        .count()
        );

        return pokemonRepository.save(collection);
    }

}

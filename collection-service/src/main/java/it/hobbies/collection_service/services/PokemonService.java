
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.PokemonRepository;
import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import org.springframework.stereotype.Service;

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

}

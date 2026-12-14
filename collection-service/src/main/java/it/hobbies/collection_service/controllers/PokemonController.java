package it.hobbies.collection_service.controllers;

import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import it.hobbies.collection_service.services.PokemonService;
import it.hobbies.collection_service.services.TcgdexService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pokemon")
@CrossOrigin(origins = "http://localhost:4200")
public class PokemonController {

    private final PokemonService pokemonService;
    private final TcgdexService tcgdexService;

    public PokemonController(PokemonService pokemonService, TcgdexService tcgdexService) {
        this.pokemonService = pokemonService;
        this.tcgdexService = tcgdexService;
    }

    @GetMapping("/collections")
    public ResponseEntity<List<PokemonCollection>> getAllCollections() {
        return ResponseEntity.ok(pokemonService.getAllCollections());
    }

    @GetMapping("/collections/{id}")
    public ResponseEntity<PokemonCollection> getCollectionById(
            @PathVariable Long id) {

        return pokemonService.getCollectionById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/collections/{collectionId}/cards/{cardId}")
    public ResponseEntity<Void> updateCardOwnership(
            @PathVariable Long collectionId,
            @PathVariable Long cardId,
            @RequestParam boolean owned) {

        boolean updated = pokemonService.updateCardOwnership(
                collectionId, cardId, owned
        );

        if (!updated) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/collections/{id}")
    public ResponseEntity<Void> deleteCollection(@PathVariable Long id) {

        boolean deleted = pokemonService.deleteCollection(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/collections/{collectionId}/cards/{cardId}")
    public ResponseEntity<PokemonCollection> removeCard(
            @PathVariable Long collectionId,
            @PathVariable Long cardId
    ) {
        return ResponseEntity.ok(
                pokemonService.removeCard(collectionId, cardId)
        );
    }

    @PostMapping("/collections")
    public ResponseEntity<PokemonCollection> createCollection(
            @RequestBody PokemonCollection collection) {

        if (collection.getName() == null ||
                collection.getName().isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        PokemonCollection createdCollection =
                pokemonService.createCollection(collection);

        return ResponseEntity.status(201).body(createdCollection);
    }

    @PostMapping("/collections/{collectionId}/cards")
    public ResponseEntity<PokemonCard> addCardToCollection(
            @PathVariable Long collectionId,
            @RequestBody PokemonCard card) {

        if (card.getName() == null || card.getName().isBlank() ||
                card.getNumber() == null || card.getNumber().isBlank() ||
                card.getSet() == null || card.getSet().isBlank()) {

            return ResponseEntity.badRequest().build();
        }

        return pokemonService.addCardToCollection(collectionId, card)
                .map(createdCard ->
                        ResponseEntity.status(201).body(createdCard))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Ricerca carte TCGdex
    @GetMapping("/tcgdex/cards")
    public ResponseEntity<?> searchTcgdexCards(
            @RequestParam String name,
            @RequestParam(defaultValue = "it") String language
    ) {
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(
                tcgdexService.searchCards(name.trim(), language)
        );
    }

    // Dettaglio carta TCGdex
    @GetMapping("/tcgdex/cards/{cardId}")
    public ResponseEntity<?> getTcgdexCardDetails(
            @PathVariable String cardId,
            @RequestParam(defaultValue = "it") String language
    ) {
        var card = tcgdexService.getCardDetails(cardId, language);

        if (card == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(card);
    }
}

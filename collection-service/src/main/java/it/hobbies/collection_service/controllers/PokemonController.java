
package it.hobbies.collection_service.controllers;

import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import it.hobbies.collection_service.services.PokemonService;
import it.hobbies.collection_service.services.TcgdexService;
import it.hobbies.collection_service.services.TcgdexSetCatalogService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pokemon")
@CrossOrigin(origins = "http://localhost:4200")
public class PokemonController {

    private final PokemonService pokemonService;
    private final TcgdexService tcgdexService;
    private final TcgdexSetCatalogService tcgdexSetCatalogService;

    public PokemonController(
            PokemonService pokemonService,
            TcgdexService tcgdexService,
            TcgdexSetCatalogService tcgdexSetCatalogService
    ) {
        this.pokemonService = pokemonService;
        this.tcgdexService = tcgdexService;
        this.tcgdexSetCatalogService = tcgdexSetCatalogService;
    }

    // =========================
    // COLLEZIONI
    // =========================

    @GetMapping("/collections")
    public ResponseEntity<List<PokemonCollection>> getAllCollections() {
        return ResponseEntity.ok(pokemonService.getAllCollections());
    }

    @GetMapping("/collections/{id}")
    public ResponseEntity<PokemonCollection> getCollectionById(
            @PathVariable Long id
    ) {
        return pokemonService.getCollectionById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/collections")
    public ResponseEntity<PokemonCollection> createCollection(
            @RequestBody PokemonCollection collection
    ) {
        if (collection.getName() == null ||
                collection.getName().isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        PokemonCollection createdCollection =
                pokemonService.createCollection(collection);

        return ResponseEntity.status(201).body(createdCollection);
    }

    @DeleteMapping("/collections/{id}")
    public ResponseEntity<Void> deleteCollection(
            @PathVariable Long id
    ) {
        boolean deleted = pokemonService.deleteCollection(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // =========================
    // CARTE DELLA COLLEZIONE
    // =========================

    @PostMapping("/collections/{collectionId}/cards")
    public ResponseEntity<PokemonCard> addCardToCollection(
            @PathVariable Long collectionId,
            @RequestBody PokemonCard card
    ) {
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

    @PutMapping("/collections/{collectionId}/cards/{cardId}")
    public ResponseEntity<Void> updateCardOwnership(
            @PathVariable Long collectionId,
            @PathVariable Long cardId,
            @RequestParam boolean owned
    ) {
        boolean updated = pokemonService.updateCardOwnership(
                collectionId, cardId, owned
        );

        if (!updated) {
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

    // =========================
    // RICERCA CARTE TCGDEX
    // =========================

    @GetMapping("/tcgdex/cards")
    public ResponseEntity<?> searchTcgdexCards(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String setId,
            @RequestParam(required = false) String cardNumber,
            @RequestParam(defaultValue = "it") String language
    ) {
        if ((name == null || name.isBlank()) &&
                (setId == null || setId.isBlank()) &&
                (cardNumber == null || cardNumber.isBlank())) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(
                tcgdexSetCatalogService.searchCards(
                        name, setId, cardNumber, language
                )
        );
    }

    // =========================
    // CATALOGO ESPANSIONI MONGODB
    // =========================

    @GetMapping("/tcgdex/sets")
    public ResponseEntity<?> getTcgdexSets(
            @RequestParam(defaultValue = "it") String language
    ) {
        return ResponseEntity.ok(
                tcgdexSetCatalogService.getSets(language)
        );
    }

    // =========================
    // SINCRONIZZAZIONE ESPANSIONI
    // =========================

    @PostMapping("/tcgdex/sets/sync")
    public ResponseEntity<?> syncTcgdexSets(
            @RequestParam(defaultValue = "it") String language
    ) {
        try {
            return ResponseEntity.ok(
                    tcgdexSetCatalogService.syncSets(language)
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity.internalServerError().body(
                    Map.of(
                            "error",
                            "Errore durante la sincronizzazione delle espansioni"
                    )
            );
        }
    }

    // =========================
    // DETTAGLIO CARTA TCGDEX
    // =========================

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

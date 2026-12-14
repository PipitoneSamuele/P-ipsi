package it.hobbies.collection_service.controllers;

import it.hobbies.collection_service.model.PokemonCard;
import it.hobbies.collection_service.model.PokemonCollection;
import it.hobbies.collection_service.services.PokemonService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pokemon")
@CrossOrigin(origins = "http://localhost:4200")
public class PokemonController {

    private final PokemonService pokemonService;

    public PokemonController(PokemonService pokemonService) {
        this.pokemonService = pokemonService;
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
}

package it.hobbies.collection_service.controllers;

import it.hobbies.collection_service.model.Coin;
import it.hobbies.collection_service.services.CoinService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coins")
@CrossOrigin(origins = "http://localhost:4200")
public class CoinController {

    private final CoinService coinService;

    public CoinController(CoinService coinService) {
        this.coinService = coinService;
    }

    @GetMapping
    public ResponseEntity<List<Coin>> getAllCoins() {
        return ResponseEntity.ok(coinService.getAllCoins());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Coin> updateCoinStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {
        return coinService.updateCoinStatus(id, status)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Aggiunge una moneta
    @PostMapping
    public ResponseEntity<Coin> addCoin(@RequestBody Coin coin) {
        try {
            Coin savedCoin = coinService.addCoin(coin);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedCoin);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Elimina una moneta
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCoin(@PathVariable Long id) {

        boolean deleted = coinService.deleteCoin(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
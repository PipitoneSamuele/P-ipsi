package it.hobbies.collection_service.services;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class TcgdexService {

    private final RestClient restClient;

    public TcgdexService() {
        this.restClient = RestClient.builder()
                .baseUrl("https://api.tcgdex.net")
                .build();
    }

    // Lingue che renderemo disponibili nel frontend
    private String validateLanguage(String language) {
        if (!List.of("it", "en", "ja").contains(language)) {
            throw new IllegalArgumentException("Lingua non supportata");
        }

        return language;
    }

    // Ricerca carte per nome
    public List<CardSearchResult> searchCards(String name, String language) {

        String lang = validateLanguage(language);

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/v2/{language}/cards")
                        .queryParam("name", name)
                        .queryParam("pagination:itemsPerPage", 20)
                        .build(lang))
                .retrieve()
                .body(new ParameterizedTypeReference<List<CardSearchResult>>() {});
    }

    // Recupera i dettagli di una carta
    public CardDetails getCardDetails(String cardId, String language) {

        String lang = validateLanguage(language);

        CardDetails card = restClient.get()
                .uri("/v2/{language}/cards/{cardId}", lang, cardId)
                .retrieve()
                .body(CardDetails.class);

        if (card == null) {
            return null;
        }

        // TCGdex restituisce l'URL base dell'immagine:
        // aggiungiamo qualità e formato.
        String imageUrl = card.image();

        if (imageUrl != null && !imageUrl.isBlank()) {
            imageUrl = imageUrl.replaceAll("/+$", "") + "/low.webp";
        }

        return new CardDetails(
                card.id(),
                card.name(),
                card.localId(),
                imageUrl,
                card.set()
        );
    }

    // Risultato sintetico della ricerca
    public record CardSearchResult(
            String id,
            String name,
            String localId,
            String image
    ) {}

    // Dettagli completi della carta
    public record CardDetails(
            String id,
            String name,
            String localId,
            String image,
            SetDetails set
    ) {}

    public record SetDetails(
            String id,
            String name
    ) {}
}

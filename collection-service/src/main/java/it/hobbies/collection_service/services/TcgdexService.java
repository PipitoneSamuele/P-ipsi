package it.hobbies.collection_service.services;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class TcgdexService {

    public record SetSearchResult(
            String id,
            String name,
            String logo
    ) {}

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

    // Ricerca carte per nome, espansione e numero
    public List<CardSearchResult> searchCards(
            String name,
            String setId,
            String cardNumber,
            String language
    ) {
        String lang = validateLanguage(language);

        List<CardSearchResult> results = restClient.get()
                .uri(uriBuilder -> {
                    uriBuilder.path("/v2/{language}/cards");

                    if (name != null && !name.isBlank()) {
                        uriBuilder.queryParam("name", name.trim());
                    }

                    if (setId != null && !setId.isBlank()) {
                        uriBuilder.queryParam("set.id", "eq:" + setId.trim());
                    }

                    if (cardNumber != null && !cardNumber.isBlank()) {
                        uriBuilder.queryParam("localId", cardNumber.trim());
                    }

                    return uriBuilder
                            .queryParam("pagination:itemsPerPage", 20)
                            .build(lang);
                })
                .retrieve()
                .body(new ParameterizedTypeReference<List<CardSearchResult>>() {});

        if (results == null) {
            return List.of();
        }

        // Il filtro TCGdex sul numero può essere approssimativo:
        // applichiamo quindi un confronto esatto.
        if (cardNumber != null && !cardNumber.isBlank()) {
            String exactNumber = cardNumber.trim();

            return results.stream()
                    .filter(card ->
                            card.localId() != null
                                    && card.localId().equals(exactNumber)
                    )
                    .toList();
        }

        return results;
    }

    // Recupera le espansioni disponibili
    public List<SetSearchResult> getSets(String language) {
        String lang = validateLanguage(language);

        return restClient.get()
                .uri("/v2/{language}/sets", lang)
                .retrieve()
                .body(new ParameterizedTypeReference<List<SetSearchResult>>() {});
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
            String image,
            SetDetails set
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

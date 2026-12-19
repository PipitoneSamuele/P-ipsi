
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.TcgdexSetRepository;
import it.hobbies.collection_service.model.TcgdexSet;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TcgdexSetCatalogService {

    private static final List<String> SUPPORTED_LANGUAGES =
            List.of("it", "en", "ja");

    private final TcgdexService tcgdexService;
    private final TcgdexSetRepository repository;

    public TcgdexSetCatalogService(
            TcgdexService tcgdexService,
            TcgdexSetRepository repository
    ) {
        this.tcgdexService = tcgdexService;
        this.repository = repository;
    }

    private String validateLanguage(String language) {
        if (!SUPPORTED_LANGUAGES.contains(language)) {
            throw new IllegalArgumentException(
                    "Lingua non supportata: " + language
            );
        }

        return language;
    }

    public List<TcgdexSet> getSets(String language) {
        validateLanguage(language);
        return repository.findByLanguageOrderByNameAsc(language);
    }

    // Ricerca carte arricchita con il nome dell'espansione
    public List<TcgdexService.CardSearchResult> searchCards(
            String name,
            String setId,
            String cardNumber,
            String language
    ) {
        validateLanguage(language);

        List<TcgdexService.CardSearchResult> cards =
                tcgdexService.searchCards(
                        name,
                        setId,
                        cardNumber,
                        language
                );

        if (cards == null || cards.isEmpty()) {
            return cards;
        }

        // Crea una mappa ID espansione -> nome espansione
        Map<String, String> setNames = getSets(language).stream()
                .collect(Collectors.toMap(
                        TcgdexSet::getSetId,
                        TcgdexSet::getName,
                        (first, second) -> first
                ));

        // Arricchisce ogni carta con i dati della sua espansione
        return cards.stream()
                .map(card -> {
                    String cardId = card.id();

                    if (cardId == null || !cardId.contains("-")) {
                        return card;
                    }

                    // Usa l'ultimo trattino per separare set e numero
                    int separatorIndex = cardId.lastIndexOf('-');

                    String cardSetId =
                            cardId.substring(0, separatorIndex);

                    String setName = setNames.get(cardSetId);

                    if (setName == null) {
                        return card;
                    }

                    return new TcgdexService.CardSearchResult(
                            card.id(),
                            card.name(),
                            card.localId(),
                            card.image(),
                            new TcgdexService.SetDetails(
                                    cardSetId,
                                    setName
                            )
                    );
                })
                .toList();
    }

    public SyncResult syncSets(String language) {
        validateLanguage(language);

        List<TcgdexService.SetSearchResult> remoteSets =
                tcgdexService.getSets(language);

        if (remoteSets == null || remoteSets.isEmpty()) {
            throw new IllegalStateException(
                    "TCGdex non ha restituito espansioni. Catalogo non modificato."
            );
        }

        List<TcgdexSet> setsToSave = remoteSets.stream()
                .filter(set ->
                        set.id() != null && !set.id().isBlank()
                )
                .map(set -> new TcgdexSet(
                        set.id(),
                        set.name(),
                        set.logo(),
                        language
                ))
                .toList();

        if (setsToSave.isEmpty()) {
            throw new IllegalStateException(
                    "Nessuna espansione valida ricevuta. Catalogo non modificato."
            );
        }

        repository.saveAll(setsToSave);

        Set<String> remoteIds = setsToSave.stream()
                .map(TcgdexSet::getSetId)
                .collect(Collectors.toSet());

        repository.deleteByLanguageAndSetIdNotIn(
                language,
                remoteIds
        );

        long total = repository.countByLanguage(language);

        return new SyncResult(
                language,
                setsToSave.size(),
                total,
                "Sincronizzazione completata"
        );
    }

    public record SyncResult(
            String language,
            int synchronizedSets,
            long totalSets,
            String message
    ) {}
}

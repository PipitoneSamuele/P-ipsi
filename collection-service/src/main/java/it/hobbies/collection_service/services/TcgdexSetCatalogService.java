
package it.hobbies.collection_service.services;

import it.hobbies.collection_service.Repositories.TcgdexSetRepository;
import it.hobbies.collection_service.model.TcgdexSet;

import org.springframework.stereotype.Service;

import java.util.List;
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

    // =========================
    // VALIDAZIONE LINGUA
    // =========================

    private String validateLanguage(String language) {
        if (!SUPPORTED_LANGUAGES.contains(language)) {
            throw new IllegalArgumentException(
                    "Lingua non supportata: " + language
            );
        }

        return language;
    }

    // =========================
    // LETTURA CATALOGO MONGODB
    // =========================

    public List<TcgdexSet> getSets(String language) {
        validateLanguage(language);

        return repository.findByLanguageOrderByNameAsc(language);
    }

    // =========================
    // SINCRONIZZAZIONE TCGDEX
    // =========================

    public SyncResult syncSets(String language) {
        validateLanguage(language);

        // Recupera le espansioni dal servizio TCGdex
        List<TcgdexService.SetSearchResult> remoteSets =
                tcgdexService.getSets(language);

        // Non modifica MongoDB se TCGdex non restituisce dati
        if (remoteSets == null || remoteSets.isEmpty()) {
            throw new IllegalStateException(
                    "TCGdex non ha restituito espansioni. Catalogo non modificato."
            );
        }

        // Prepara i documenti da salvare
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

        // Salva o aggiorna le espansioni
        repository.saveAll(setsToSave);

        // Recupera gli ID delle espansioni ricevute
        Set<String> remoteIds = setsToSave.stream()
                .map(TcgdexSet::getSetId)
                .collect(Collectors.toSet());

        // Elimina dalla lingua corrente le espansioni non più presenti
        repository.deleteByLanguageAndSetIdNotIn(
                language,
                remoteIds
        );

        // Conta le espansioni presenti dopo la sincronizzazione
        long total = repository.countByLanguage(language);

        return new SyncResult(
                language,
                setsToSave.size(),
                total,
                "Sincronizzazione completata"
        );
    }

    // =========================
    // RISULTATO SINCRONIZZAZIONE
    // =========================

    public record SyncResult(
            String language,
            int synchronizedSets,
            long totalSets,
            String message
    ) {}
}

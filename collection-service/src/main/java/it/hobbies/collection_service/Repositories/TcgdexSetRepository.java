package it.hobbies.collection_service.Repositories;

import it.hobbies.collection_service.model.TcgdexSet;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Set;

public interface TcgdexSetRepository
        extends MongoRepository<TcgdexSet, String> {

    List<TcgdexSet> findByLanguageOrderByNameAsc(String language);

    long countByLanguage(String language);

    void deleteByLanguageAndSetIdNotIn(
            String language,
            Set<String> setIds
    );
}
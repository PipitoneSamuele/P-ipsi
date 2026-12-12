package it.films.service_backend.film;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class TmdbService {

    private final RestClient restClient;
    private final String apiKey;

    private static final Map<Integer, String> GENRES = Map.ofEntries(
            Map.entry(28, "Azione"),
            Map.entry(12, "Avventura"),
            Map.entry(16, "Animazione"),
            Map.entry(35, "Commedia"),
            Map.entry(80, "Crime"),
            Map.entry(99, "Documentario"),
            Map.entry(18, "Drammatico"),
            Map.entry(10751, "Famiglia"),
            Map.entry(14, "Fantasy"),
            Map.entry(36, "Storico"),
            Map.entry(27, "Horror"),
            Map.entry(10402, "Musicale"),
            Map.entry(9648, "Mistero"),
            Map.entry(10749, "Romantico"),
            Map.entry(878, "Fantascienza"),
            Map.entry(10770, "Film TV"),
            Map.entry(53, "Thriller"),
            Map.entry(10752, "Guerra"),
            Map.entry(37, "Western")
    );

    public TmdbService(
            RestClient.Builder builder,
            @Value("${tmdb.api.base-url}") String baseUrl,
            @Value("${tmdb.api.key}") String apiKey) {

        this.restClient = builder
                .baseUrl(baseUrl)
                .build();

        this.apiKey = apiKey;
    }

    public JsonNode searchMovies(String query) {

        JsonNode response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search/movie")
                        .queryParam("query", query)
                        .queryParam("language", "it-IT")
                        .queryParam("api_key", apiKey)
                        .build())
                .retrieve()
                .body(JsonNode.class);

        ObjectNode result = (ObjectNode) response.deepCopy();

        ArrayNode results = (ArrayNode) result.get("results");

        // Mantiene al massimo 5 risultati
        while (results.size() > 5) {
            results.remove(results.size() - 1);
        }

        // Converte gli ID dei generi nei rispettivi nomi
        for (JsonNode movie : results) {

            if (movie instanceof ObjectNode movieObject) {

                // Recupero generi
                JsonNode genreIds = movie.get("genre_ids");

                List<String> genreNames = new ArrayList<>();

                if (genreIds != null && genreIds.isArray()) {

                    for (JsonNode genreId : genreIds) {

                        String genreName = GENRES.get(genreId.asInt());

                        if (genreName != null &&
                                !genreNames.contains(genreName)) {

                            genreNames.add(genreName);
                        }

                        if (genreNames.size() == 2) {
                            break;
                        }
                    }
                }

                movieObject.put("genre", String.join(", ", genreNames));

                // Recupero dettagli film
                int movieId = movieObject.get("id").asInt();

                JsonNode details = getMovieDetails(movieId);

                // Durata
                JsonNode runtime = details.get("runtime");

                if (runtime != null && !runtime.isNull()) {
                    movieObject.put("runtime", runtime.asInt());
                }

                // Regista
                JsonNode credits = details.get("credits");

                if (credits != null) {

                    JsonNode crew = credits.get("crew");

                    if (crew != null && crew.isArray()) {

                        for (JsonNode person : crew) {

                            if ("Director".equals(person.path("job").asText())) {

                                movieObject.put(
                                        "director",
                                        person.path("name").asText()
                                );

                                break;
                            }
                        }
                    }
                }
            }
        }

        return result;
    }

    private JsonNode getMovieDetails(int movieId) {

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/movie/{id}")
                        .queryParam("language", "it-IT")
                        .queryParam("append_to_response", "credits")
                        .queryParam("api_key", apiKey)
                        .build(movieId))
                .retrieve()
                .body(JsonNode.class);
    }
}

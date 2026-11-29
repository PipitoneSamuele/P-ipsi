
package it.films.service_backend.film;

import it.films.service_backend.model.Film;
import it.films.service_backend.model.WatchEntry;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class FilmService {

    private final FilmRepository filmRepository;

    public FilmService(FilmRepository filmRepository) {
        this.filmRepository = filmRepository;
    }

    public List<Film> getAllFilms() {
        return filmRepository.findAll();
    }

    public Film getFilmById(String id) {
        return filmRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Film non trovato"));
    }

    public Film addFilm(Film film) {

        if (film.getTmdbId() != null) {
            var existingFilm = filmRepository.findByTmdbId(film.getTmdbId());

            if (existingFilm.isPresent()) {
                throw new IllegalArgumentException("FILM_ALREADY_EXISTS");
            }
        }

        if (film.getWatchHistory() == null) {
            film.setWatchHistory(new ArrayList<>());
        }

        return filmRepository.save(film);
    }

    public Film addRewatch(String filmId, WatchEntry watchEntry) {

        Film film = getFilmById(filmId);

        if (film.getWatchHistory() == null) {
            film.setWatchHistory(new ArrayList<>());
        }

        if (watchEntry.getId() == null || watchEntry.getId().isBlank()) {
            watchEntry.setId(UUID.randomUUID().toString());
        }

        film.getWatchHistory().add(watchEntry);

        return filmRepository.save(film);
    }

    public void deleteFilm(String id) {
        filmRepository.deleteById(id);
    }
}
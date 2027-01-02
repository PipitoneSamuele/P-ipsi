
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

    public Film updateFilm(String id, Film updated) {
        Film existing = getFilmById(id);
        existing.setTitle(updated.getTitle());
        existing.setPosterUrl(updated.getPosterUrl());
        existing.setReleaseYear(updated.getReleaseYear());
        existing.setGenre(updated.getGenre());
        existing.setDirector(updated.getDirector());
        existing.setDuration(updated.getDuration());
        existing.setPlot(updated.getPlot());
        existing.setIsCineForum(updated.isCineForum());
        return filmRepository.save(existing);
    }

    public Film updateWatch(String id, int index, WatchEntry updated) {
        Film existing = getFilmById(id);

        List<WatchEntry> history = existing.getWatchHistory();
        if (index < 0 || index >= history.size()) {
            throw new IllegalArgumentException("Indice visione non valido");
        }

        WatchEntry target = history.get(index);
        target.setWatchDate(updated.getWatchDate());
        target.setRating(updated.getRating());
        target.setPersonalReview(updated.getPersonalReview());

        return filmRepository.save(existing);
    }
}
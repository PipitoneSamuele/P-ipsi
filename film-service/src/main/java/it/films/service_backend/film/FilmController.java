package it.films.service_backend.film;

import it.films.service_backend.model.Film;
import it.films.service_backend.model.WatchEntry;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

import java.util.List;

@RestController
@RequestMapping("/api/films")
@CrossOrigin(origins = "http://localhost:4200")
public class FilmController {

    private final FilmService filmService;
    private final TmdbService tmdbService;

    public FilmController(FilmService filmService, TmdbService tmdbService) {
        this.filmService = filmService;
        this.tmdbService = tmdbService;
    }

    @GetMapping
    public List<Film> getAllFilms() {
        return filmService.getAllFilms();
    }

    @GetMapping("/{id}")
    public Film getFilmById(@PathVariable String id) {
        return filmService.getFilmById(id);
    }

    @GetMapping("/search")
    public JsonNode searchMovies(@RequestParam String query) {
        return tmdbService.searchMovies(query);
    }

    @GetMapping("/tmdb/{movieId}")
    public JsonNode getTmdbMovieDetails(@PathVariable int movieId) {
        return tmdbService.getSelectedMovieDetails(movieId);
    }

    @PostMapping
    public Film addFilm(@RequestBody Film film) {
        return filmService.addFilm(film);
    }

    @PostMapping("/{id}/rewatch")
    public Film addRewatch(
            @PathVariable String id,
            @RequestBody WatchEntry watchEntry) {

        return filmService.addRewatch(id, watchEntry);
    }

    @DeleteMapping("/{id}")
    public void deleteFilm(@PathVariable String id) {
        filmService.deleteFilm(id);
    }

    @PutMapping("/{id}")
    public Film updateFilm(@PathVariable String id, @RequestBody Film film) {
        return filmService.updateFilm(id, film);
    }

    @PutMapping("/{id}/watch/{index}")
    public Film updateWatch(
            @PathVariable String id,
            @PathVariable int index,
            @RequestBody WatchEntry watchEntry) {

        return filmService.updateWatch(id, index, watchEntry);
    }
}

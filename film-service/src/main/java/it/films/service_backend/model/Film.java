package it.films.service_backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "films")
public class Film {

    @Id
    private String id;

    private Integer tmdbId;

    private String title;
    private String posterUrl;

    private Integer releaseYear;
    private String genre;
    private String director;
    private Integer duration;
    private String plot;
    private boolean isCineForum;

    private List<WatchEntry> watchHistory = new ArrayList<>();

    public Film() {
    }

    @JsonProperty("isCineForum")
    public boolean isCineForum() {
        return isCineForum;
    }

    @JsonProperty("isCineForum")
    public void setIsCineForum(boolean isCineForum) {
        this.isCineForum = isCineForum;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Integer getTmdbId() {
        return tmdbId;
    }

    public void setTmdbId(Integer tmdbId) {
        this.tmdbId = tmdbId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public Integer getReleaseYear() {
        return releaseYear;
    }

    public void setReleaseYear(Integer releaseYear) {
        this.releaseYear = releaseYear;
    }

    public String getGenre() {
        return genre;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public String getDirector() {
        return director;
    }

    public void setDirector(String director) {
        this.director = director;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public String getPlot() {
        return plot;
    }

    public void setPlot(String plot) {
        this.plot = plot;
    }

    public List<WatchEntry> getWatchHistory() {
        return watchHistory;
    }

    public void setWatchHistory(List<WatchEntry> watchHistory) {
        this.watchHistory = watchHistory;
    }
}

package it.films.service_backend.model;

import java.time.LocalDate;
import org.springframework.data.annotation.Id;

public class WatchEntry {

    @Id
    private String id;

    private LocalDate watchDate;
    private double rating;
    private String personalReview;

    public WatchEntry() {
    }

    public WatchEntry(LocalDate watchDate, double rating, String personalReview) {
        this.watchDate = watchDate;
        this.rating = rating;
        this.personalReview = personalReview;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public LocalDate getWatchDate() {
        return watchDate;
    }

    public void setWatchDate(LocalDate watchDate) {
        this.watchDate = watchDate;
    }

    public double getRating() {
        return rating;
    }

    public void setRating(double rating) {
        this.rating = rating;
    }

    public String getPersonalReview() {
        return personalReview;
    }

    public void setPersonalReview(String personalReview) {
        this.personalReview = personalReview;
    }
}
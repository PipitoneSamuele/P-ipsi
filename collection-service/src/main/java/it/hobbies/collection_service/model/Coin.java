
package it.hobbies.collection_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "coins")
public class Coin {

    @Id
    private Long id;

    private String country;
    private int year;
    private String value;
    private String type;
    private String status;
    private String theme;
    private String color;
    private String symbol;
    private String imageUrl;

    public Coin() {}

    public Coin(Long id, String country, int year, String value,
                String type, String status, String theme,
                String color, String symbol, String imageUrl) {
        this.id = id;
        this.country = country;
        this.year = year;
        this.value = value;
        this.type = type;
        this.status = status;
        this.theme = theme;
        this.color = color;
        this.symbol = symbol;
        this.imageUrl = imageUrl;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public int getYear() {
        return year;
    }

    public void setYear(int year) {
        this.year = year;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getSymbol() {
        return symbol;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}

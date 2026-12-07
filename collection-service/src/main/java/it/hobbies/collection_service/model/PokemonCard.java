package it.hobbies.collection_service.model;

import java.math.BigDecimal;

public class PokemonCard {

    private Long id;
    private String name;
    private String number;
    private String set;
    private String image;
    private boolean owned;
    private BigDecimal price;
    private BigDecimal value;

    public PokemonCard() {
    }

    public PokemonCard(Long id, String name, String number, String set,
                       String image, boolean owned, BigDecimal price,
                       BigDecimal value) {
        this.id = id;
        this.name = name;
        this.number = number;
        this.set = set;
        this.image = image;
        this.owned = owned;
        this.price = price;
        this.value = value;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getNumber() {
        return number;
    }

    public void setNumber(String number) {
        this.number = number;
    }

    public String getSet() {
        return set;
    }

    public void setSet(String set) {
        this.set = set;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public boolean isOwned() {
        return owned;
    }

    public void setOwned(boolean owned) {
        this.owned = owned;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public BigDecimal getValue() {
        return value;
    }

    public void setValue(BigDecimal value) {
        this.value = value;
    }
}

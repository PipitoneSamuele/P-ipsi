package it.hobbies.collection_service.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class PokemonCollection {

    private Long id;
    private String name;
    private String description;
    private String image;
    private int ownedCards;
    private int totalCards;
    private BigDecimal spentAmount;
    private BigDecimal currentValue;
    private List<PokemonCard> cards = new ArrayList<>();

    public PokemonCollection() {
    }

    public PokemonCollection(Long id, String name, String description,
                             String image, int ownedCards, int totalCards,
                             BigDecimal spentAmount, BigDecimal currentValue,
                             List<PokemonCard> cards) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.image = image;
        this.ownedCards = ownedCards;
        this.totalCards = totalCards;
        this.spentAmount = spentAmount;
        this.currentValue = currentValue;
        this.cards = cards != null ? cards : new ArrayList<>();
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public int getOwnedCards() {
        return ownedCards;
    }

    public void setOwnedCards(int ownedCards) {
        this.ownedCards = ownedCards;
    }

    public int getTotalCards() {
        return totalCards;
    }

    public void setTotalCards(int totalCards) {
        this.totalCards = totalCards;
    }

    public BigDecimal getSpentAmount() {
        return spentAmount;
    }

    public void setSpentAmount(BigDecimal spentAmount) {
        this.spentAmount = spentAmount;
    }

    public BigDecimal getCurrentValue() {
        return currentValue;
    }

    public void setCurrentValue(BigDecimal currentValue) {
        this.currentValue = currentValue;
    }

    public List<PokemonCard> getCards() {
        return cards;
    }

    public void setCards(List<PokemonCard> cards) {
        this.cards = cards != null ? cards : new ArrayList<>();
    }
}

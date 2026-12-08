
package it.hobbies.collection_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "pokemon_collections")
public class PokemonCollection {

    @Id
    private Long id;

    private String name;
    private String description;
    private String image;
    private Integer ownedCards = 0;
    private Integer totalCards = 0;
    private BigDecimal spentAmount;
    private BigDecimal currentValue;
    private List<PokemonCard> cards = new ArrayList<>();

    public PokemonCollection() {
    }

    public PokemonCollection(Long id, String name, String description,
                             String image, Integer ownedCards, Integer totalCards,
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

    public Integer getOwnedCards() {
        return ownedCards;
    }

    public void setOwnedCards(Integer ownedCards) {
        this.ownedCards = ownedCards;
    }

    public Integer getTotalCards() {
        return totalCards;
    }

    public void setTotalCards(Integer totalCards) {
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

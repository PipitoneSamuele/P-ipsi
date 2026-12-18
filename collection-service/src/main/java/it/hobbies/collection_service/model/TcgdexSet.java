package it.hobbies.collection_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "tcgdex_sets")
public class TcgdexSet {

    @Id
    private String id;

    private String setId;
    private String name;
    private String logo;
    private String language;

    public TcgdexSet() {
    }

    public TcgdexSet(String setId, String name, String logo, String language) {
        this.id = language + "_" + setId;
        this.setId = setId;
        this.name = name;
        this.logo = logo;
        this.language = language;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSetId() {
        return setId;
    }

    public void setSetId(String setId) {
        this.setId = setId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLogo() {
        return logo;
    }

    public void setLogo(String logo) {
        this.logo = logo;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }
}

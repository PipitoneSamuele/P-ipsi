package it.finance.service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "wealth")
public class Wealth {

    @Id
    private String id;

    private BigDecimal amount;

    private LocalDate updatedAt;

    private List<HistoryEntry> history = new ArrayList<>();

    public Wealth() {
    }

    public Wealth(String id, BigDecimal amount, LocalDate updatedAt) {
        this.id = id;
        this.amount = amount;
        this.updatedAt = updatedAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDate getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDate updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<HistoryEntry> getHistory() {
        return history;
    }

    public void setHistory(List<HistoryEntry> history) {
        this.history = history;
    }

    public static class HistoryEntry {

        private BigDecimal amount;
        private LocalDateTime updatedAt;

        public HistoryEntry() {
        }

        public HistoryEntry(BigDecimal amount, LocalDateTime updatedAt) {
            this.amount = amount;
            this.updatedAt = updatedAt;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public LocalDateTime getUpdatedAt() {
            return updatedAt;
        }

        public void setUpdatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
        }
    }
}
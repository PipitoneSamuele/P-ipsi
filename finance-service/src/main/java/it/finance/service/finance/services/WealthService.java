package it.finance.service.finance.services;

import it.finance.service.finance.repositories.WealthRepository;
import it.finance.service.model.Wealth;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class WealthService {

    private static final String WEALTH_ID = "current";

    private final WealthRepository wealthRepository;

    public WealthService(WealthRepository wealthRepository) {
        this.wealthRepository = wealthRepository;
    }

    public Wealth getWealth() {
        Wealth wealth = wealthRepository.findById(WEALTH_ID)
                .orElse(new Wealth(WEALTH_ID, BigDecimal.ZERO, null));

        wealth.getHistory().sort(
                (a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt())
        );

        return wealth;
    }

    public Wealth updateWealth(BigDecimal amount) {

        if (amount == null || amount.signum() < 0) {
            throw new IllegalArgumentException(
                    "Il patrimonio non può essere negativo");
        }

        Wealth wealth = getWealth();

        wealth.setId(WEALTH_ID);
        wealth.setAmount(amount);
        wealth.setUpdatedAt(LocalDate.now());

        wealth.getHistory().add(
                new Wealth.HistoryEntry(amount, LocalDateTime.now())
        );

        return wealthRepository.save(wealth);
    }
}

package it.finance.service.finance;

import it.finance.service.model.Wealth;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class WealthService {

    private static final String WEALTH_ID = "current";

    private final WealthRepository wealthRepository;

    public WealthService(WealthRepository wealthRepository) {
        this.wealthRepository = wealthRepository;
    }

    public Wealth getWealth() {
        return wealthRepository.findById(WEALTH_ID)
                .orElse(new Wealth(WEALTH_ID, BigDecimal.ZERO, null));
    }

    public Wealth updateWealth(BigDecimal amount) {

        if (amount == null || amount.signum() < 0) {
            throw new IllegalArgumentException(
                    "Il patrimonio non può essere negativo");
        }

        Wealth wealth = new Wealth(
                WEALTH_ID,
                amount,
                LocalDate.now()
        );

        return wealthRepository.save(wealth);
    }
}

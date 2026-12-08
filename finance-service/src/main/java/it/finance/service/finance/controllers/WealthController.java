package it.finance.service.finance.controllers;

import it.finance.service.finance.services.WealthService;
import it.finance.service.model.Wealth;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/finance/wealth")
public class WealthController {

    private final WealthService wealthService;

    public WealthController(WealthService wealthService) {
        this.wealthService = wealthService;
    }

    @GetMapping
    public Wealth getWealth() {
        return wealthService.getWealth();
    }

    @PutMapping
    @ResponseStatus(HttpStatus.OK)
    public Wealth updateWealth(@RequestBody BigDecimal amount) {
        return wealthService.updateWealth(amount);
    }
}

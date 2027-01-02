
package it.finance.service.finance.services;

import it.finance.service.finance.repositories.PositionRepository;
import it.finance.service.model.Position;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PositionService {

    private final PositionRepository positionRepository;

    public PositionService(PositionRepository positionRepository) {
        this.positionRepository = positionRepository;
    }

    public List<Position> getPositions() {
        return positionRepository.findAll();
    }

    public Position createPosition(Position position) {

        validatePosition(position);

        position.setId(null);
        position.setUpdatedAt(LocalDateTime.now());

        return positionRepository.save(position);
    }

    public Position updatePosition(String id, Position updatedPosition) {

        validatePosition(updatedPosition);

        Position existing = positionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Posizione non trovata"
                ));

        existing.setName(updatedPosition.getName().trim());
        existing.setInstitution(updatedPosition.getInstitution());
        existing.setPillar(updatedPosition.getPillar());
        existing.setAmount(updatedPosition.getAmount());
        existing.setNotes(updatedPosition.getNotes());
        existing.setUpdatedAt(LocalDateTime.now());

        return positionRepository.save(existing);
    }

    public void deletePosition(String id) {

        if (!positionRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Posizione non trovata"
            );
        }

        positionRepository.deleteById(id);
    }

    private void validatePosition(Position position) {

        if (position == null
                || position.getName() == null
                || position.getName().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Il nome della posizione è obbligatorio"
            );
        }

        if (position.getAmount() == null
                || position.getAmount().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "L'importo non può essere negativo"
            );
        }

        if (position.getPillar() == null
                || !List.of(
                "LIQUIDITY",
                "DEPOSITS",
                "BONDS",
                "STOCKS_ETF",
                "OTHER"
        ).contains(position.getPillar())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Pilastro non valido"
            );
        }
    }
}

package it.personal.personal_service.repositories;


import it.personal.personal_service.model.Goal;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GoalRepository extends MongoRepository<Goal, String> {
}


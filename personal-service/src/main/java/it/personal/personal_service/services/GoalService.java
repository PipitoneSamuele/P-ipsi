package it.personal.personal_service.services;

import it.personal.personal_service.model.Goal;
import it.personal.personal_service.repositories.GoalRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoalService {

    private final GoalRepository goalRepository;

    public GoalService(GoalRepository goalRepository) {
        this.goalRepository = goalRepository;
    }

    public List<Goal> getAllGoals() {
        return goalRepository.findAll();
    }

    public Goal getGoalById(String id) {
        return goalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Obiettivo non trovato"));
    }

    public Goal addGoal(Goal goal) {
        goal.setId(null);

        if (goal.getCompleted() == null) {
            goal.setCompleted(false);
        }

        return goalRepository.save(goal);
    }

    public Goal updateGoal(String id, Goal updatedGoal) {
        Goal existingGoal = getGoalById(id);

        existingGoal.setTitle(updatedGoal.getTitle());
        existingGoal.setYear(updatedGoal.getYear());
        existingGoal.setNote(updatedGoal.getNote());

        return goalRepository.save(existingGoal);
    }

    public Goal updateCompleted(String id, Boolean completed) {
        Goal goal = getGoalById(id);
        goal.setCompleted(completed);

        return goalRepository.save(goal);
    }

    public void deleteGoal(String id) {
        goalRepository.deleteById(id);
    }
}

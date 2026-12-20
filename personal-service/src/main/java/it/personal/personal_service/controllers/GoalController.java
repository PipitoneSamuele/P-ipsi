package it.personal.personal_service.controllers;

import it.personal.personal_service.model.Goal;
import it.personal.personal_service.services.GoalService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@CrossOrigin(origins = "http://localhost:4200")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping
    public List<Goal> getAllGoals() {
        return goalService.getAllGoals();
    }

    @GetMapping("/{id}")
    public Goal getGoalById(@PathVariable String id) {
        return goalService.getGoalById(id);
    }

    @PostMapping
    public Goal addGoal(@RequestBody Goal goal) {
        return goalService.addGoal(goal);
    }

    @PutMapping("/{id}")
    public Goal updateGoal(
            @PathVariable String id,
            @RequestBody Goal goal
    ) {
        return goalService.updateGoal(id, goal);
    }

    @PatchMapping("/{id}/completed")
    public Goal updateCompleted(
            @PathVariable String id,
            @RequestBody Boolean completed
    ) {
        return goalService.updateCompleted(id, completed);
    }

    @DeleteMapping("/{id}")
    public void deleteGoal(@PathVariable String id) {
        goalService.deleteGoal(id);
    }
}


package it.personal.personal_service.services;

import it.personal.personal_service.model.Recipe;
import it.personal.personal_service.repositories.RecipeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RecipeService {

    private final RecipeRepository recipeRepository;

    public RecipeService(RecipeRepository recipeRepository) {
        this.recipeRepository = recipeRepository;
    }

    public List<Recipe> getAllRecipes() {
        return recipeRepository.findAll();
    }

    public Optional<Recipe> getRecipeById(String id) {
        return recipeRepository.findById(id);
    }

    public Recipe addRecipe(Recipe recipe) {
        recipe.setId(null);

        if (recipe.getIngredients() == null) {
            recipe.setIngredients(List.of());
        }

        if (recipe.getInstructions() == null) {
            recipe.setInstructions(List.of());
        }

        return recipeRepository.save(recipe);
    }

    public Optional<Recipe> updateRecipe(String id, Recipe updatedRecipe) {
        return recipeRepository.findById(id).map(existingRecipe -> {
            existingRecipe.setName(updatedRecipe.getName());
            existingRecipe.setImageUrl(updatedRecipe.getImageUrl());
            existingRecipe.setCategory(updatedRecipe.getCategory());
            existingRecipe.setPreparationTime(updatedRecipe.getPreparationTime());
            existingRecipe.setPortions(updatedRecipe.getPortions());
            existingRecipe.setIngredients(
                    updatedRecipe.getIngredients() != null
                            ? updatedRecipe.getIngredients()
                            : List.of()
            );
            existingRecipe.setInstructions(
                    updatedRecipe.getInstructions() != null
                            ? updatedRecipe.getInstructions()
                            : List.of()
            );
            existingRecipe.setNotes(updatedRecipe.getNotes());

            return recipeRepository.save(existingRecipe);
        });
    }

    public boolean deleteRecipe(String id) {
        if (!recipeRepository.existsById(id)) {
            return false;
        }

        recipeRepository.deleteById(id);
        return true;
    }
}

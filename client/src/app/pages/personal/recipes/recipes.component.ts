import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { Recipe, RecipeIngredient } from '../../../core/models/recipe';
import { RecipesService } from '../../../core/services/recipe.service';

@Component({
  selector: 'app-recipes',
  standalone: true,
  imports: [FormsModule, ModalComponent],
  templateUrl: './recipes.component.html',
  styleUrl: './recipes.component.sass'
})
export class RecipesComponent implements OnInit {

  showForm = false;

  ingredientsText = '';
  instructionsText = '';

  searchTerm = '';
  categoryFilter = '';

  selectedRecipe: Recipe | null = null;
  selectedPortions = 1;

  recipes: Recipe[] = [];

  availableCategories = [
    'Antipasti',
    'Primi',
    'Secondi',
    'Contorni',
    'Dolci',
    'Pane e lievitati',
    'Salse',
    'Altro'
  ];

  newRecipe: Omit<Recipe, 'id'> = this.getEmptyRecipe();

  constructor(private recipesService: RecipesService) {}

  ngOnInit(): void {
    this.loadRecipes();
  }

  loadRecipes(): void {
    this.recipesService.getRecipes().subscribe({
      next: (recipes) => {
        this.recipes = recipes;
      },
      error: (error) => {
        console.error('Errore durante il caricamento delle ricette:', error);
      }
    });
  }

  get filteredRecipes(): Recipe[] {
    return this.recipes.filter(recipe => {
      const search = this.searchTerm.toLowerCase().trim();

      const matchesSearch =
        recipe.name.toLowerCase().includes(search) ||
        recipe.ingredients.some(ingredient =>
          ingredient.name.toLowerCase().includes(search)
        );

      const matchesCategory =
        !this.categoryFilter ||
        recipe.category === this.categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }

  getEmptyRecipe(): Omit<Recipe, 'id'> {
    return {
      name: '',
      imageUrl: '',
      category: 'Altro',
      preparationTime: 30,
      portions: 2,
      ingredients: [],
      instructions: [],
      notes: ''
    };
  }

  toggleForm(): void {
    this.showForm = !this.showForm;

    if (!this.showForm) {
      this.newRecipe = this.getEmptyRecipe();
      this.ingredientsText = '';
      this.instructionsText = '';
    }
  }

  addRecipe(): void {
    if (!this.newRecipe.name.trim()) {
      return;
    }

    const ingredients: RecipeIngredient[] = this.ingredientsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const [amount, ...nameParts] = line.split('|');
        const match = amount.trim().match(/^([\d.,]+)\s*(.*)$/);

        return {
          quantity: match ? Number(match[1].replace(',', '.')) : 0,
          unit: match ? match[2].trim() : '',
          name: nameParts.join('|').trim() || amount.trim()
        };
      });

    const instructions = this.instructionsText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const recipe: Omit<Recipe, 'id'> = {
      ...this.newRecipe,
      ingredients,
      instructions
    };

    this.recipesService.addRecipe(recipe).subscribe({
      next: (savedRecipe) => {
        this.recipes.unshift(savedRecipe);

        this.newRecipe = this.getEmptyRecipe();
        this.ingredientsText = '';
        this.instructionsText = '';
        this.showForm = false;
      },
      error: (error) => {
        console.error('Errore durante il salvataggio della ricetta:', error);
      }
    });
  }

  deleteRecipe(id: string, event: Event): void {
    event.stopPropagation();

    this.recipesService.deleteRecipe(id).subscribe({
      next: () => {
        this.recipes = this.recipes.filter(recipe => recipe.id !== id);

        if (this.selectedRecipe?.id === id) {
          this.closeRecipe();
        }
      },
      error: (error) => {
        console.error('Errore durante l\'eliminazione della ricetta:', error);
      }
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = '';
  }

  openRecipe(recipe: Recipe): void {
    this.selectedRecipe = recipe;
    this.selectedPortions = recipe.portions;
    this.showForm = false;
  }

  closeRecipe(): void {
    this.selectedRecipe = null;
  }

  updatePortions(value: number): void {
    if (value >= 1) {
      this.selectedPortions = value;
    }
  }

  getIngredientQuantity(quantity: number): number {
    if (!this.selectedRecipe) {
      return quantity;
    }

    const multiplier = this.selectedPortions / this.selectedRecipe.portions;
    return Math.round(quantity * multiplier * 100) / 100;
  }
}
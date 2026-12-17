
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { RecipeService } from '../../../core/services/recipe.service';

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: number;
  name: string;
  imageUrl: string;
  category: string;
  preparationTime: number;
  portions: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  notes: string;
}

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

  recipes: Recipe[] = [
    {
      id: 1,
      name: 'Lasagne alla bolognese',
      imageUrl: 'https://images.unsplash.com/photo-1574894709920-11b28e736746?w=600',
      category: 'Primi',
      preparationTime: 90,
      portions: 6,
      ingredients: [
        { name: 'Pasta fresca', quantity: 300, unit: 'g' },
        { name: 'Ragù', quantity: 500, unit: 'g' },
        { name: 'Besciamella', quantity: 500, unit: 'ml' },
        { name: 'Parmigiano', quantity: 100, unit: 'g' }
      ],
      instructions: [
        'Prepara il ragù e lascialo cuocere lentamente.',
        'Prepara la besciamella.',
        'Alterna in una teglia gli strati di pasta, ragù e besciamella.',
        'Completa con il parmigiano e cuoci in forno.',
        'Lascia riposare qualche minuto prima di servire.'
      ],
      notes: 'Lascia riposare qualche minuto prima di servire.'
    },
    {
      id: 2,
      name: 'Tiramisù',
      imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600',
      category: 'Dolci',
      preparationTime: 30,
      portions: 8,
      ingredients: [
        { name: 'Mascarpone', quantity: 500, unit: 'g' },
        { name: 'Uova', quantity: 4, unit: 'pz' },
        { name: 'Zucchero', quantity: 100, unit: 'g' },
        { name: 'Savoiardi', quantity: 300, unit: 'g' },
        { name: 'Caffè', quantity: 300, unit: 'ml' },
        { name: 'Cacao amaro', quantity: 20, unit: 'g' }
      ],
      instructions: [
        'Prepara il caffè e lascialo raffreddare.',
        'Separa i tuorli dagli albumi.',
        'Lavora i tuorli con lo zucchero e incorpora il mascarpone.',
        'Monta gli albumi a neve e incorporali delicatamente alla crema.',
        'Inzuppa i savoiardi nel caffè e alternali alla crema.',
        'Spolvera con il cacao e lascia riposare in frigorifero per almeno 4 ore.'
      ],
      notes: 'Lascia riposare in frigorifero per almeno 4 ore.'
    },
    {
      id: 3,
      name: 'Polpette al sugo',
      imageUrl: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=600',
      category: 'Secondi',
      preparationTime: 45,
      portions: 4,
      ingredients: [
        { name: 'Carne macinata', quantity: 400, unit: 'g' },
        { name: 'Uova', quantity: 1, unit: 'pz' },
        { name: 'Pane', quantity: 80, unit: 'g' },
        { name: 'Parmigiano', quantity: 40, unit: 'g' },
        { name: 'Passata di pomodoro', quantity: 400, unit: 'g' }
      ],
      instructions: [
        'Ammorbidisci il pane e mescolalo con carne, uovo e parmigiano.',
        'Forma le polpette con le mani.',
        'Scalda la passata di pomodoro in una casseruola.',
        'Aggiungi le polpette e cuocile lentamente nel sugo.'
      ],
      notes: 'Ottime anche il giorno dopo!'
    },
    {
      id: 4,
      name: 'Bruschette al pomodoro',
      imageUrl: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600',
      category: 'Antipasti',
      preparationTime: 15,
      portions: 4,
      ingredients: [
        { name: 'Pane', quantity: 4, unit: 'fette' },
        { name: 'Pomodori', quantity: 300, unit: 'g' },
        { name: 'Basilico', quantity: 6, unit: 'foglie' },
        { name: 'Olio extravergine d’oliva', quantity: 2, unit: 'cucchiai' },
        { name: 'Aglio', quantity: 1, unit: 'spicchio' }
      ],
      instructions: [
        'Taglia i pomodori a cubetti e condiscili con olio e basilico.',
        'Tosta le fette di pane.',
        'Strofina l’aglio sul pane ancora caldo.',
        'Distribuisci i pomodori sulle bruschette e servi.'
      ],
      notes: 'Usa pomodori maturi e di stagione.'
    },
    {
      id: 5,
      name: 'Risotto ai funghi',
      imageUrl: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600',
      category: 'Primi',
      preparationTime: 35,
      portions: 4,
      ingredients: [
        { name: 'Riso Carnaroli', quantity: 320, unit: 'g' },
        { name: 'Funghi', quantity: 300, unit: 'g' },
        { name: 'Brodo vegetale', quantity: 1, unit: 'l' },
        { name: 'Burro', quantity: 40, unit: 'g' },
        { name: 'Parmigiano', quantity: 50, unit: 'g' }
      ],
      instructions: [
        'Pulisci e taglia i funghi.',
        'Rosola i funghi in padella con una parte del burro.',
        'Tosta il riso in una casseruola.',
        'Aggiungi il brodo caldo poco alla volta, mescolando.',
        'A fine cottura incorpora i funghi, il burro restante e il parmigiano.'
      ],
      notes: 'Ideale con funghi porcini.'
    }
  ];

  newRecipe: Omit<Recipe, 'id'> = this.getEmptyRecipe();

  constructor(private recipeService: RecipeService) {}

  ngOnInit(): void {
    this.recipeService.setRecipes(this.recipes);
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

    const recipe: Recipe = {
      ...this.newRecipe,
      ingredients,
      instructions,
      id: Date.now()
    };

    this.recipes.unshift(recipe);
    this.recipeService.setRecipes(this.recipes);

    this.newRecipe = this.getEmptyRecipe();
    this.ingredientsText = '';
    this.instructionsText = '';
    this.showForm = false;
  }

  deleteRecipe(id: number, event: Event): void {
    event.stopPropagation();

    if (!confirm('Vuoi davvero eliminare questa ricetta?')) {
      return;
    }

    this.recipes = this.recipes.filter(recipe => recipe.id !== id);
    this.recipeService.setRecipes(this.recipes);

    if (this.selectedRecipe?.id === id) {
      this.closeRecipe();
    }
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = '';
  }

  // DETTAGLIO RICETTA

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

    const multiplier =
      this.selectedPortions / this.selectedRecipe.portions;

    return Math.round(quantity * multiplier * 100) / 100;
  }
}

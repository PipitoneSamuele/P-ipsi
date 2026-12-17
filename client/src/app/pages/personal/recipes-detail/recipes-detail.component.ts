import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Recipe } from '../recipes/recipes.component';

@Component({
  selector: 'app-recipe-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recipes-detail.component.html',
  styleUrl: './recipes-detail.component.sass'
})
export class RecipeDetailsComponent implements OnInit {

  recipe?: Recipe;
  selectedPortions = 1;

  // Dati demo temporanei: in seguito li collegheremo al servizio condiviso
  recipes: Recipe[] = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Recupereremo la ricetta dal servizio condiviso
    // per ora il componente è predisposto per ricevere i dati.
    this.loadRecipe(id);
  }

  loadRecipe(id: number): void {
    this.recipe = this.recipes.find(recipe => recipe.id === id);

    if (this.recipe) {
      this.selectedPortions = this.recipe.portions;
    }
  }

  updatePortions(value: number): void {
    if (value >= 1) {
      this.selectedPortions = value;
    }
  }

  getIngredientQuantity(quantity: number): number {
    if (!this.recipe) return quantity;

    const multiplier = this.selectedPortions / this.recipe.portions;
    return Math.round(quantity * multiplier * 100) / 100;
  }
}
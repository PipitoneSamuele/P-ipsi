export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  imageUrl: string;
  category: string;
  preparationTime: number;
  portions: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  notes: string;
}
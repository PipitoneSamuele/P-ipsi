import { Routes } from '@angular/router';
import { FilmComponent } from './pages/film/film.component';
import { FilmDetailComponent } from './pages/film-detail/film-detail.component';
import { HomeComponent } from './pages/home/home.component';
import { FinanceComponent } from './pages/finance/finance.component';
import { CollectionsComponent } from './pages/collections/collections/collections.component';
import { PokemonComponent } from './pages/collections/pokemon/pokemon.component';
import { PiccoliBrividiComponent } from './pages/collections/piccoli-brividi/piccoli-brividi.component';
import { CoinsComponent } from './pages/collections/coins/coins.component';
import { PersonalComponent } from './pages/personal/personal.component';
import { NotesComponent } from './pages/personal/notes/notes.component';
import { GoalsComponent } from './pages/personal/goals/goals.component';
import { RecipesComponent } from './pages/personal/recipes/recipes.component';
import { BookCitationComponent } from './pages/personal/book-citation/book-citation.component';
import { RecipeDetailsComponent } from './pages/personal/recipes-detail/recipes-detail.component';

export const routes: Routes = [
    {
        path: '',
        component: HomeComponent,
    },
    {
        path: 'films',
        component: FilmComponent
    },
    {
        path: 'films/:id',
        component: FilmDetailComponent
    },
    {
        path: 'finance',
        component: FinanceComponent
    },
    {
        path: 'collections',
        children: [
            { path: '', component: CollectionsComponent },
            { path: 'pokemon', component: PokemonComponent },
            { path: 'piccoli-brividi', component: PiccoliBrividiComponent },
            { path: 'coins', component: CoinsComponent }
        ]   
    },
    {
        path: 'personal',
        children: [
            { path: '', component: PersonalComponent },
            { path: 'notes', component: NotesComponent },
            { path: 'goals', component: GoalsComponent },
            { path: 'recipes', component: RecipesComponent },
            { path: 'recipes/:id', component: RecipeDetailsComponent },
            { path: 'citations', component: BookCitationComponent },
        ]
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: 'full'
    }
];

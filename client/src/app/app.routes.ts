import { Routes } from '@angular/router';
import { FilmComponent } from './pages/film/film.component';
import { FilmDetailComponent } from './pages/film-detail/film-detail.component';
import { HomeComponent } from './pages/home/home.component';
import { FinanceComponent } from './pages/finance/finance.component';
import { CollectionsComponent } from './pages/collections/collections/collections.component';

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
        component: CollectionsComponent
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: 'full'
    }
];

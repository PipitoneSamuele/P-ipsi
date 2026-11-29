import { Routes } from '@angular/router';
import { FilmComponent } from './pages/film/film.component';
import { FilmDetailComponent } from './pages/film-detail/film-detail.component';
import { HomeComponent } from './pages/home/home.component';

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
        path: '**',
        redirectTo: '',
        pathMatch: 'full'
    }
];

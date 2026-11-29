import { Routes } from '@angular/router';
import { FilmComponent } from './components/film/film.component';
import { FilmDetailComponent } from './components/film-detail/film-detail.component';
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

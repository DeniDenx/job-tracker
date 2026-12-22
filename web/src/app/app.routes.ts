import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { LoginPage } from './auth/login-page';
import { BoardPage } from './board/board-page';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: '', component: BoardPage, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];

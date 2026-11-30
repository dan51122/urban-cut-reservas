import { Routes } from '@angular/router';
import { CatalogBookingComponent } from './features/public/catalog-booking.component';
import { AuthPageComponent } from './features/auth/auth-page.component';
import { MyBookingsComponent } from './features/client/my-bookings.component';
import { AdminPanelComponent } from './features/admin/admin-panel.component';
import { authGuard, adminGuard } from './core/guards/auth.guards';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo', component: CatalogBookingComponent },
  { path: 'acceso', component: AuthPageComponent },
  { path: 'mis-reservas', component: MyBookingsComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminPanelComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'catalogo' }
];

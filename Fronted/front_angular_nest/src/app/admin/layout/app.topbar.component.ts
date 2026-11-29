import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/services/auth.service';
import { LayoutService } from './service/app.layout.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent {

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') topbarMenu!: ElementRef;

    private authService = inject(AuthService);
    private router = inject(Router);

    items: MenuItem[] = [
        { label: 'Mi perfil', icon: 'pi pi-user', routerLink: '/admin/perfil' },
        { separator: true },
        { label: 'Cerrar sesión', icon: 'pi pi-sign-out', command: () => this.cerrarSesion() }
    ];

    constructor(public layoutService: LayoutService) { }

    cerrarSesion(): void {
        this.authService.cerrarSesion();
        this.router.navigate(['/auth/login']);
    }
}

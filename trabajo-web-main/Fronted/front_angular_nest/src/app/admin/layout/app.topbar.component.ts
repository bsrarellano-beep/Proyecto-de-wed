import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LayoutService } from './service/app.layout.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent {

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') topbarMenu!: ElementRef;

    constructor(public layoutService: LayoutService, private router: Router) { }

    cerrarSesion() {
        localStorage.removeItem('tienda_token');
        sessionStorage.removeItem('tienda_token');
        this.router.navigate(['/auth/login']);
    }
}
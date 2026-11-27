import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { PrimengModule } from '../../primeng/primeng.module';
import { CategoriaComponent } from './components/categoria/categoria.component';
import { ProductoComponent } from './components/producto/producto.component';
import { CategoriaService } from './services/categoria.service';

@NgModule({
  declarations: [ProductoComponent, CategoriaComponent],
  imports: [
    CommonModule,
    HttpClientModule,
    ReactiveFormsModule,
    PrimengModule
  ],
  providers: [CategoriaService]
})
export class InventarioModule {}

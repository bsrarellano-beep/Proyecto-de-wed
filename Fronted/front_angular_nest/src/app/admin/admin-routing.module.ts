import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppLayoutComponent } from './layout/app.layout.component';
import { PerfilComponent } from './components/perfil/perfil.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ClienteComponent } from './components/cliente/cliente.component';
import { CategoriaComponent } from './inventario/components/categoria/categoria.component';
import { ProductoComponent } from './inventario/components/producto/producto.component';
import { ListaPedidoComponent } from './pedido/components/lista-pedido/lista-pedido.component';
import { NuevoPedidoComponent } from './pedido/components/nuevo-pedido/nuevo-pedido.component';

const routes: Routes = [
  {
    path: "",
    component: AppLayoutComponent,
    children: [
      {
        path: "",
        component: DashboardComponent,
        pathMatch: "full"
      },
      {
        path: "perfil",
        component: PerfilComponent
      },
      {
        path: "categoria",
        component: CategoriaComponent
      },
      {
        path: "producto",
        component: ProductoComponent
      },
      {
        path: "pedido/nuevo",
        component: NuevoPedidoComponent
      },
      {
        path: "pedido",
        component: ListaPedidoComponent
      },
      {
        path: "cliente",
        component: ClienteComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }

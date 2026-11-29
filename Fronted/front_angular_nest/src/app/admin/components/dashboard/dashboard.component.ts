import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DashboardService, ResumenDashboard } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private router = inject(Router);

  cargando = true;
  errorMensaje = '';

  resumen: ResumenDashboard = {
    totalProductos: 0,
    totalCategorias: 0,
    pedidosMes: 0,
    totalClientes: 0,
    ventasMes: 0,
    ultimosPedidos: [],
    meses: [],
    pedidosPorMes: [],
    ventasPorMes: []
  };

  chartData: any = { labels: [], datasets: [] };
  chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (contexto: any) => ` ${Number(contexto.parsed.y).toFixed(2)}`
        }
      }
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true }
    }
  };

  ngOnInit(): void {
    this.cargarResumen();
  }

  cargarResumen(): void {
    this.dashboardService.resumen().subscribe({
      next: (datos) => {
        this.resumen = datos;
        this.actualizarGrafico();
        this.cargando = false;
      },
      error: () => {
        this.errorMensaje = 'No se pudo cargar el resumen. Verifica que el backend esté activo.';
        this.actualizarGrafico();
        this.cargando = false;
      }
    });
  }

  actualizarGrafico(): void {
    this.chartData = {
      labels: this.resumen.meses,
      datasets: [
        {
          label: 'Ventas',
          data: this.resumen.ventasPorMes,
          backgroundColor: '#6366f1',
          hoverBackgroundColor: '#4f46e5',
          borderRadius: 6,
          barPercentage: 0.6
        }
      ]
    };
  }

  severidad(codigo: number): 'success' | 'info' | 'warning' | 'danger' {
    if (codigo === 2) return 'success';
    if (codigo === 1) return 'info';
    if (codigo === 3) return 'danger';
    return 'warning';
  }

  formatoFecha(fecha: string): string {
    if (!fecha) return '-';
    const valor = new Date(fecha);
    return isNaN(valor.getTime()) ? fecha : valor.toLocaleDateString('es-ES');
  }

  ir(ruta: string): void {
    this.router.navigate([ruta]);
  }
}

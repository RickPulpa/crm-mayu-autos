import { Input, Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-dashboard-historial-usuario-actividades',
  templateUrl: './dashboard-historial-usuario-actividades.component.html',
  styleUrls: ['./dashboard-historial-usuario-actividades.component.scss']
})
export class DashboardHistorialUsuarioActividadesComponent implements OnInit {

  @Input() data: []

  constructor() { 
    
  }

  ngOnInit() {
  }

}

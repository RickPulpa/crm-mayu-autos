import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router} from '@angular/router';
import { Subscription } from 'rxjs'
import { HttpClient} from '@angular/common/http';
import { SemiNuevoService } from '../semi-nuevo.service';
import { DecimalPipe } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-logic-goteo',
  templateUrl: './logic-goteo.component.html',
  styleUrls: ['./logic-goteo.component.scss']
})
export class LogicGoteoComponent implements OnInit {


  private routeSub: Subscription;

  protected products = []

  // ARRAY CON FILTROS
  filtros: any;
  buttonFiltrarTexto: any;
  isCollapsed: any;
  default_values: any;


  constructor(
      private router: Router,
      private route: ActivatedRoute,
      private http: HttpClient,
      private SemiNuevoService: SemiNuevoService,
      private decimalPipe: DecimalPipe
    ) {
      
    }

  ngOnInit(): void {
    this.init_service();
  }

  jwt: any;
  tienda_selected: any;
  userType: any;
  sellers: any;
  tienda: any;

  async init_service() {
    this.jwt = JSON.parse(localStorage.user).jwt;

    this.routeSub = this.route.params.subscribe(parametros => {


      const tiendaId = Number(parametros['tienda_id']); // convertir a número

      if (tiendaId && !isNaN(tiendaId) && tiendaId > 0) {

        this.tienda_selected = tiendaId;

      } else {

         this.router.navigate(['/semi-nuevos-logica-goteo']);
      }

    });

    const res = <any>await this.SemiNuevoService.lead_logica_goteo_by_dealer(this.jwt, this.tienda_selected);

    if (res.success) {

      this.tienda = res.campus;

       this.sellers = res.sellers.map((s: any) => ({
        ...s,
        sm_asignar_bool: s.sm_asignar == "1", // para checkbox
      
      }));
    }
  }

  async guardarGoteo() {

  const payload = this.sellers.map((s: any) => ({
    id: s.id,
    sm_asignar: s.sm_asignar_bool ? 1 : 0,
    goteo: s.proporcion_goteo
  }));

  console.log(payload);

  try {
    // llamada al service
    const res: any = await this.SemiNuevoService.guardar_logica_goteo(this.jwt, this.tienda_selected, payload);

    if (res.success) {
      Swal.fire('OK', 'Configuración guardada', 'success');
    } else {
      Swal.fire('Error', 'No se pudo guardar', 'error');
    }
  } catch (err) {
    Swal.fire('Error', 'Error de conexión', 'error');
  }

}

}

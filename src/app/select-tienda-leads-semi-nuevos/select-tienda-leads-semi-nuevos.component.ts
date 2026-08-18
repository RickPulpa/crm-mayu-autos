import { Component, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CampusService } from '../../app/shared/services/campus.service';
import { LeadsService } from '../../app/shared/services/leads.service';
import { SemiNuevoService } from '../semi-nuevo.service';
import { lastValueFrom } from 'rxjs'

import { environment } from '../../environments/environment';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { DataTableDirective } from 'angular-datatables';
import { Subject } from 'rxjs';


import { HttpClient, HttpHeaders, HttpClientModule } from '@angular/common/http';
import { ContentObserver } from '@angular/cdk/observers';
import { ModalReasignarmasivoLeadComponent } from '../../app/modal-reasignarmasivo-lead/modal-reasignarmasivo-lead.component';

const Swal = require('sweetalert2')


// import { Person } from '';

class DataTablesResponse {
  data: any[];
  draw: number;
  recordsFiltered: number;
  recordsTotal: number;
  detallado_leads: any;
}


@Component({
  selector: 'app-select-tienda-leads-semi-nuevos',
  templateUrl: './select-tienda-leads-semi-nuevos.component.html',
  styleUrls: ['./select-tienda-leads-semi-nuevos.component.scss']
})

export class SelectTiendaLeadsSemiNuevosComponent implements OnInit, OnDestroy, AfterViewInit {
  

  isResumenCollapsed = true;


  @ViewChild(DataTableDirective, { static: false })
  dtElement: DataTableDirective;


  dtOptions: DataTables.Settings = {};
  dtTrigger: Subject<void> = new Subject();

  spanish_datatable

  tableCabeceras: any
  dataTablesParameters: any
  persons: []

  private routeSub: Subscription;
  tienda_seleccionada
  nombre_tienda_seleccionada
  detallado_leads
  tiendas: [];
  isCollapsed
  default_values

  user_type_id
  num_of_cols

  // ARRAY CON FILTROS
  filtros


  buttonFiltrarTexto

  campus_name = ''


  leads_selected = []


  public multipleSelectedCity: string[];



  certificadoOptions = [
    { value: '1', label: 'Honda Seminuevos Certificados' },
    { value: '0', label: 'Honda Seminuevos' },
    { value: '2', label: 'Otras marcas' }
  ];



  constructor(private campus: CampusService,
    private route: ActivatedRoute,
    private router: Router,
    private SemiNuevoService: SemiNuevoService,
    private http: HttpClient,
    private modalService: NgbModal,
  ) {
    this.user_type_id = JSON.parse(localStorage.user).user_type_id


   if (this.user_type_id != 2) {
    // ADMIN / COMERCIAL
      this.tableCabeceras = [
        { id: 1,  name: 'Estado' },
        { id: 7,  name: 'Fecha del lead' },
        { id: 10, name: 'Modelo' }, // mantiene imagen
        { id: 12, name: 'Placa' },
        { id: 13, name: 'Precio de venta' },
        { id: 2,  name: 'Nombres y apellidos' },
        { id: 6,  name: 'Número de documento' },
        { id: 3, name: 'Teléfono' },            // NUEVO
        { id: 4, name: 'Correo electrónico' },  // NUEVO
        { id: 9,  name: 'Tipo' },
        { id: 16, name: 'Asesor comercial' },    // NUEVO
                
        { id: 17, name: 'Estado de Gestión de Lead' },
        { id: 18, name: 'Motivo de no interés' },

        { id: 11, name: 'Acciones' },

      ];

  } else {
    // VENDEDOR (user_type_id = 2)
    this.tableCabeceras = [
      { id: 1,  name: 'Estado' },
      { id: 7,  name: 'Fecha del lead' },
      { id: 10, name: 'Modelo' },
      { id: 12, name: 'Placa' },
      { id: 13, name: 'Precio de venta' },
      { id: 2,  name: 'Nombres y apellidos' },
      { id: 6,  name: 'Documento' },
      { id: 9,  name: 'Tipo' },

      { id: 17, name: 'Estado de Gestión de Lead' },
      { id: 18, name: 'Motivo de no interés' },

      { id: 11, name: 'Acciones' },
    ];
  }

  


    this.num_of_cols = 8
    if (this.user_type_id == 2) {
      this.num_of_cols = 6
    }

    this.persons = []
    this.filtros = {}


    this.filtros.jwt = JSON.parse(localStorage.user).jwt

    this.detallado_leads = {
      frios: 0,
      tibios: 0,
      calientes: 0,
      reprogramados: 0,
      pendientes: 0,
      ventas: 0,
      total: 0
    }

    this.default_values = {}
    this.isCollapsed = true

    this.spanish_datatable = {
      processing: "Procesando...",
      search: "Buscar:",
      lengthMenu: "Mostrar _MENU_ elementos",
      info: "Mostrando desde _START_ al _END_ de _TOTAL_ elementos",
      infoEmpty: "Mostrando ningún elemento.",
      infoFiltered: "(filtrado _MAX_ elementos total)",
      infoPostFix: "",
      loadingRecords: "Cargando registros...",
      zeroRecords: "",
      // zeroRecords: "No se encontraron registros",
      emptyTable: "No hay datos disponibles en la tabla",
      paginate: {
        first: "Primero",
        previous: "Anterior",
        next: "Siguiente",
        last: "Último"
      },
      aria: {
        sortAscending: ": Activar para ordenar la tabla en orden ascendente",
        sortDescending: ": Activar para ordenar la tabla en orden descendente"
      }
    }

    this.buttonFiltrarTexto = `Filtrar`

  }



  async exportar() {
    this.filtros; // Asumo que `this.filtros` ya está inicializado correctamente
    const data = new FormData();
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt);
    data.append('filtros', JSON.stringify(this.filtros));
    data.append('tienda_seleccionada',this.tienda_seleccionada);


    try {
        // Realiza la llamada a la API y espera la respuesta
        const response: any = await lastValueFrom(
            this.http.post(`${environment.url_api}LeadAPISemiNuevo/exportar`, data)
        );

        if (response?.success) {
            // Crear un enlace dinámico para la descarga
            const link = document.createElement('a');
            link.href = response.ruta; // La ruta proporcionada por el backend
            link.target = '_blank'; // Abrir en una nueva pestaña
            document.body.appendChild(link); // Añadir al DOM temporalmente
            link.click(); // Simula el clic
            document.body.removeChild(link); // Elimina el enlace después del clic
        } else {
            console.error('Error al iniciar la descarga:', response.message);
        }
    } catch (error) {
        console.error('Error en la exportación:', error);
    }
}

  showTabla(tienda_seleccionada) {
    const that = this;
    this.filtros.tienda_seleccionada = tienda_seleccionada

    const to_send = new FormData()
    const columnasSinOrden = [17, 18, 11];

    const targetsNoOrden = this.tableCabeceras
    .map((col, index) => columnasSinOrden.includes(col.id) ? index : null)
    .filter(index => index !== null);

    this.dtOptions = {
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      searching: false,
order: [[1, 'desc']], // Fecha del lead
      columnDefs: [
        {
          orderable: false,
          targets: targetsNoOrden
        }
      ],
      language: this.spanish_datatable,
      ajax: (dataTablesParameters: any, callback) => {

        if (dataTablesParameters.order?.length) {
          const colIndex = dataTablesParameters.order[0].column;
          const columnId = this.tableCabeceras[colIndex]?.id;

          dataTablesParameters.order[0].column_id = columnId;
        }

        const info = Object.assign(dataTablesParameters,
          this.filtros
        )

        console.log("jwt filtro" ,this.filtros.jwt)
        console.log("jwt" , JSON.parse(localStorage.user).jwt)

        to_send.append('data', JSON.stringify(info))


        that.http
          .post<DataTablesResponse>(
            `${environment.url_api}LeadAPISemiNuevo/get_leads_test`,
            to_send
          ).subscribe(resp => {
            resp.data.map(el => {
              if (this.leads_selected.find(element => element == el.id)) {
                el.checked = true
              } else {
                el.checked = false
              }
            })
            console.log(resp.data)
            that.persons = <any>resp.data
            const detalle = <any>resp.detallado_leads
            console.log("FILTRO => ", this.filtros)
            console.log("FILTRO => ", JSON.stringify(this.filtros))
            localStorage.setItem("lead_comercial__filtros_"+this.tienda_seleccionada, JSON.stringify(this.filtros))
            this.buttonFiltrarTexto = "Filtrar"


            this.detallado_leads = {
              frios: detalle.find(detalle => detalle.estado_cliente == "Frio")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Frio")?.cantidad : '0',
              tibios: detalle.find(detalle => detalle.estado_cliente == "Tibio")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Tibio")?.cantidad : '0',
              calientes: detalle.find(detalle => detalle.estado_cliente == "Caliente")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Caliente")?.cantidad : '0',
              reprogramados: detalle.find(detalle => detalle.estado_cliente == "Reprogramado")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Reprogramado")?.cantidad : '0',
              pendientes: detalle.find(detalle => detalle.estado_cliente == "Pendiente")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Pendiente")?.cantidad : '0',
              ventas: detalle.find(detalle => detalle.estado_cliente == "Venta")?.cantidad != undefined ? detalle.find(detalle => detalle.estado_cliente == "Venta")?.cantidad : '0',
              total: 0
            }

            console.log('leads_selected', this.leads_selected)

            this.detallado_leads.total = Number.parseInt(this.detallado_leads.frios) + Number.parseInt(this.detallado_leads.tibios) + Number.parseInt(this.detallado_leads.calientes) + Number.parseInt(this.detallado_leads.reprogramados) + Number.parseInt(this.detallado_leads.pendientes) + Number.parseInt(this.detallado_leads.ventas)

            callback({
              recordsTotal: resp.recordsTotal,
              recordsFiltered: this.detallado_leads.total,
              data: []
            });
          });
      },
      // columns: [],
    };
  }

  async ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'smooth' })


    this.tienda_seleccionada = -1
    this.routeSub = this.route.params.subscribe(params => {
      this.tienda_seleccionada = params['tienda_id']
    })

        if (localStorage.getItem("lead_comercial__filtros_"+this.tienda_seleccionada)) {
      this.filtros = JSON.parse(localStorage.getItem("lead_comercial__filtros_"+this.tienda_seleccionada))
    }


    if (this.tienda_seleccionada === undefined) {
      this.tiendas = <any>await this.campus.get_list_of_campus()
    } else {
      this.showTabla(this.tienda_seleccionada)
      const res = <any>await this.SemiNuevoService.lead_service_init(this.tienda_seleccionada)


      if (res.success) {
        if (res.payload) {
          if (res.payload.campus) {
            this.campus_name = res.payload.campus.name
          }
        }
      }


      this.default_values.respondio_llamada = res.payload.respondio_llamada
      this.default_values.estado_cliente = res.payload.estado_cliente
      this.default_values.tipo_filtro = res.payload.tipo_filtro
      this.default_values.modelo = res.payload.modelo
      this.default_values.plataforma = res.payload.plataforma
      this.default_values.fuente = res.payload.fuente
      this.default_values.region = res.payload.region
      this.default_values.utm_source = res.payload.utm_source
      this.default_values.utm_medium = res.payload.utm_medium
      this.default_values.utm_campaign = res.payload.utm_campaign
      this.default_values.utm_term = res.payload.utm_term
      this.default_values.financiamiento = false

      this.default_values.vendedores = res.payload.sellers_disponibles

      this.default_values.respuestas_genericas = res.payload.respuestas_genericas
      this.default_values.motivo_no_interes = res.payload.motivo_no_interes



      console.log('default_values', this.default_values)

      this.nombre_tienda_seleccionada = ''
      if (res.payload.campus) {
        this.nombre_tienda_seleccionada = `${res.payload.campus.name} - ${res.payload.campus.distrito_name}`
      }

    }




  }
  rerender(): void {

    this.buttonFiltrarTexto = `Cargando...`
    this.dtElement.dtInstance.then((dtInstance: DataTables.Api) => {
      dtInstance.destroy();
      this.dtTrigger.next();
    });
  }

  ngAfterViewInit(): void {
    this.dtTrigger.next();
  }

  ngOnDestroy(): void {
    // Do not forget to unsubscribe the event
    // this.dtTrigger.unsubscribe();
  }


  reasignar() {

    if (this.leads_selected.length > 1) {
      const dialogRef = this.modalService.open(ModalReasignarmasivoLeadComponent,
        {
          size: 'lg'
        })
      dialogRef.componentInstance.leads_selected = this.leads_selected
      dialogRef.componentInstance.jwt = JSON.parse(localStorage.user).jwt
      dialogRef.componentInstance.tienda_seleccionada = this.tienda_seleccionada
      dialogRef.result.then((data) => {
        if (data.success) {
          this.dtElement.dtInstance.then((dtInstance: DataTables.Api) => {
            dtInstance.destroy();
            this.dtTrigger.next();
          });
          this.leads_selected = []
        }
      })
    } else {
      Swal.fire('Para usar esta funcionalidad, debes seleccionar más de un lead', '', 'warning')
    }
  }

  select_lead($event) {
    const id = $event.target.value
    if ($event.target.checked) {
      this.leads_selected.push(id)
    } else {
      this.leads_selected = this.leads_selected.filter(function (e) {
        return e !== id
      })

    }


  }

 async eliminarLead(lead_id: number) {
  const result = await Swal.fire({
    title: '¿Estás seguro?',
    text: 'Esta acción no se puede deshacer',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6'
  });

  if (result.isConfirmed) {
    try {
      const res: any = await this.SemiNuevoService.eliminar_lead(lead_id);

      if (res.success) {
        if (res.payload?.campus) {
          this.campus_name = res.payload.campus.name;
        }

        Swal.fire('Eliminado', 'El lead ha sido eliminado.', 'success');
        // Opcional: recargar leads si es necesario
        this.rerender();
      } else {
        Swal.fire('Error', 'No se pudo eliminar el lead.', 'error');
      }
    } catch (error) {
      console.error('Error eliminando lead:', error);
      Swal.fire('Error', 'Ocurrió un error inesperado.', 'error');
    }
  }
}

irDetalle(id: number) {
  this.router.navigate([
    'leads-modelo-semi-nuevo',
    this.tienda_seleccionada,
    id
  ]);
}


selectedLeads = new Set<number>();

toggleLead(id: number, event: Event) {
  const checked = (event.target as HTMLInputElement).checked;

  if (checked) {
    this.selectedLeads.add(id);
  } else {
    this.selectedLeads.delete(id);
  }
}

toggleSelectAll(event: Event) {
  const checked = (event.target as HTMLInputElement).checked;

  this.selectedLeads.clear();

  if (checked) {
    this.persons.forEach((lead: any) => {
      this.selectedLeads.add(lead.id);
    });
  }
}

isAllSelected(): boolean {
  return (
    this.persons?.length > 0 &&
    this.selectedLeads.size === this.persons.length
  );
}
getSelectedIds(): number[] {
  return Array.from(this.selectedLeads);
}
eliminarSeleccionados() {
  const ids = this.getSelectedIds();
  console.log(ids);
}

abrirModalReasignarLeads() {
  if (this.selectedLeads.size > 0) {
    const dialogRef = this.modalService.open(ModalReasignarmasivoLeadComponent,
      {
        size: 'lg'
      })
    dialogRef.componentInstance.leads_selected = this.getSelectedIds()
    dialogRef.componentInstance.jwt = JSON.parse(localStorage.user).jwt
    dialogRef.componentInstance.tienda_seleccionada = this.tienda_seleccionada
    dialogRef.componentInstance.origen = 'semi-nuevos'

    dialogRef.result.then((data) => {
      if (data.success) {
        this.dtElement.dtInstance.then((dtInstance: DataTables.Api) => {
          dtInstance.destroy();
          this.dtTrigger.next();
        });
        this.selectedLeads.clear()
      }
    })
  } else {
    Swal.fire('Para usar esta funcionalidad, debes seleccionar al menos un lead', '', 'warning')
  }


}


getRespuestaGenericaName(id: number): string {
  const item = this.default_values.respuestas_genericas.find(
    (el: any) => el.id == id
  );

  return item?.name || '-';
}

getMotivoNoInteresName(id: number): string {
  const item = this.default_values.motivo_no_interes.find(
    (el: any) => el.id == id
  );

  return item?.name || '-';
}

}



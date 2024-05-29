import { AfterViewInit, Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataTableDirective } from 'angular-datatables';
import { Subject } from 'rxjs';
import { LeadsService } from '../shared/services/leads.service';
import { AudienceService } from '../shared/services/audience.service';
import { Router, ActivatedRoute } from '@angular/router';

import Swal from 'sweetalert2';


@Component({
  selector: 'app-loyalty-campaigns-audience-add-from-crm',
  templateUrl: './loyalty-campaigns-audience-add-from-crm.component.html',
  styleUrls: ['./loyalty-campaigns-audience-add-from-crm.component.scss']
})
export class LoyaltyCampaignsAudienceAddFromCrmComponent implements AfterViewInit, OnInit {

  audiencia
  audienciaType


  envio
  envioType

  filtros
  default_values
  user_type_id
  buttonFiltrarTexto
  buttonGenerarAudiencia
  isCollapsed

  leads
  total_filtered

  titulo
  audiencia_type

  modelosComunicacion = []
  posiblesModelos = []


  rangosFecha = [
    {
      name: '2 meses',
      to_save: '2_meses',
      start_date: '',
      finish_date: '',
      editable: true
    },
    {
      name: '1 año',
      to_save: '1_ano',
      start_date: '',
      finish_date: '',
      editable: false
    },
    {
      name: 'Más de 1 año',
      to_save: 'mas_1_ano',
      start_date: '',
      finish_date: '',
      editable: false

    },
  ]

  dtElement: DataTableDirective;
  dtTrigger: Subject<void> = new Subject();

  

  constructor(
    private cdr: ChangeDetectorRef,
    private leadService: LeadsService,
    private audienceService: AudienceService,
    public router: Router,
    private route: ActivatedRoute

  ) {
    this.titulo = ""
    this.audiencia_type = ""
    this.filtros = {}
    this.leads = []
    this.default_values = {}
    this.user_type_id = JSON.parse(localStorage.user).user_type_id

    this.buttonFiltrarTexto = `Filtrar`
    this.buttonGenerarAudiencia = false
    this.total_filtered = 0
    this.audiencia = {
      name: '',
      type: '',
      filtros: {}
    }

    this.envio = {
      name: '',
      type: '',
      filtros: {}
    }
    this.envioType = [
      "Email Marketing", "Whatsapp", "SMS"
    ]
    this.audienciaType = [
      'Remarketing', 'Recompra', 'Encuesta', 'Referidos', 'Planning', 'Invitaciones'
    ]
  }

  async ngAfterViewInit() {
    const res = <any>await this.leadService.lead_service_init_general()
    if (res.success) {
      this.default_values = res.payload

      // Agregar Opción Select All
      this.default_values.plataforma.unshift('Select All');
      console.log(this.default_values)
    }
  }

  ngOnInit() {

    this.route.url.subscribe(segments => {
      const currentPath = segments.join('/');

      if (currentPath.includes('audiencias-whatsapp')) {

        this.titulo = 'Generar audiencia por Whatsapp'
        this.audiencia_type = 'Whatsapp'

      } else {

        this.titulo = 'Generar audiencia por CRM'
        this.audiencia_type = 'Email'
      }

    })

  }

  rerender(): void {

    this.buttonFiltrarTexto = `Cargando...`
    console.log('clickeo filtros : ', this.filtros)
    this.make_filter()
  }

  generateModeloComunicacionForRemarketing() {
    var new_modelo_comunicacion = []
    this.modelosComunicacion.forEach(modeloComu => {
      new_modelo_comunicacion.push({ ...modeloComu, 'modelo_comunicar': modeloComu.modelo })
    });


    this.modelosComunicacion = new_modelo_comunicacion
    console.log('modelosComunicacion', this.modelosComunicacion)
  }

  async make_filter() {
    this.filtros.start = 1
    this.filtros.length = 1
    Swal.showLoading()

    let res;

    if(this.filtros.politica){
      this.filtros.politica = ["on", "si", "true"];
    }


    if (this.audiencia_type == 'Email') {
       res = <any>await this.leadService.make_filter_for_audience(this.filtros)

   }

   if (this.audiencia_type == 'Whatsapp') {
     res = <any>await this.leadService.make_filter_for_audience(this.filtros)
   }



    Swal.close()
    if (res.success) {
      this.leads = res.data
      this.total_filtered = 0
      this.audiencia.filtros = this.filtros


      if (["Remarketing", "Planning", "Invitaciones", "Referidos"].includes(this.audiencia.type)) {
        this.modelosComunicacion = res.modelos
        this.posiblesModelos = res.posiblesModelos
        console.log(this.posiblesModelos)
        this.generateModeloComunicacionForRemarketing()
      }

      console.log(res.detallado_leads)
      res.detallado_leads.forEach(element => {
        this.total_filtered += parseInt(element.cantidad)
      });

    }

    this.buttonFiltrarTexto = `Filtrar`
    console.log(res)
  }

  async generar_audiencia() {
    const res = await this.validation()
  }

  async validation() {
    Swal.showLoading()

    if (this.audiencia.type == "Remarketing") {
      if (!this.rangosFecha[0].finish_date) {
        Swal.fire('Debes elegir el criterio de rango de fechas', '', 'error')
        return null;
      }
    }


    Swal.fire({
      title: "¿Estás seguro?",
      html: `Vas a crear una audiencia de <b>${this.total_filtered}</b> persona(s)`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Crear",
      cancelButtonText: "Cancelar"
    }).then((result) => {
      if (result.isConfirmed) {
        this.buttonGenerarAudiencia = true
        this.generateAudience()
      }
    });

  }

  async generateAudience() {

    if (this.audiencia.type == "Remarketing") {
      this.audiencia.rangos = this.rangosFecha
      this.audiencia.modelosComunicacion = this.modelosComunicacion
    } else if (this.audiencia.type == "Planning") {
      this.audiencia.modelosComunicacion = this.modelosComunicacion
    } else if (this.audiencia.type == "Invitaciones") {
      this.audiencia.modelosComunicacion = this.modelosComunicacion

    }else if (this.audiencia.type == "Referidos") {
      this.audiencia.modelosComunicacion = this.modelosComunicacion

    }

    let res: any; // Declarar res fuera de los bloques if

    if (this.audiencia_type == 'Email') {
       res = <any>await this.audienceService.generateAudience(this.audiencia)
    }

    if (this.audiencia_type == 'Whatsapp') {
       res = <any>await this.audienceService.generateAudienceWhatsapp(this.audiencia)
    }



    if (res && res.success) {
      Swal.fire({
        title: res.message,
        text: ``,
        icon: "success"
      })
      this.buttonGenerarAudiencia = false

      if(this.audiencia_type == 'Email'){
        this.router.navigate(['loyalty-comunication/audiencias']);

      } 
      
      if(this.audiencia_type == 'Whatsapp'){
        this.router.navigate(['loyalty-comunication/audiencias-whatsapp']);
      }

    } else {
      Swal.fire({
        title: res.message,
        text: ``,
        icon: "error"
      });
    }


  }

  onEndDateChange(index: number) {
    const endDate = new Date(this.rangosFecha[index].finish_date);
    if (!isNaN(endDate.getTime())) {
      if (index === 0) { // Para "2 meses"
        const startDate = new Date(endDate);
        startDate.setMonth(endDate.getMonth() - 2);
        this.rangosFecha[index].start_date = startDate.toISOString().split('T')[0];

        // Ajustar el rango de "1 año" automáticamente
        const oneYearEndDate = new Date(startDate);
        oneYearEndDate.setDate(startDate.getDate() - 1); // Un día antes del inicio del rango de "2 meses"
        this.rangosFecha[1].finish_date = oneYearEndDate.toISOString().split('T')[0];

        const oneYearStartDate = new Date(oneYearEndDate);
        oneYearStartDate.setMonth(oneYearEndDate.getMonth() - 12); // Restar 12 meses para obtener el inicio
        this.rangosFecha[1].start_date = oneYearStartDate.toISOString().split('T')[0];

        // Ajustar "Más de 1 año" automáticamente
        const moreThanOneYearEndDate = new Date(oneYearStartDate);
        moreThanOneYearEndDate.setDate(oneYearStartDate.getDate() - 1); // Un día antes del inicio del rango de "1 año"
        this.rangosFecha[2].start_date = ""; // Sin inicio definido para "Más de 1 año", o podrías poner un límite muy atrás
        this.rangosFecha[2].finish_date = moreThanOneYearEndDate.toISOString().split('T')[0];
      }
      // Implementa lógica similar si necesitas ajustar para otros rangos específicos
    }
  }

  esEditable(index: number, tipo: string): boolean {
    // Hacer que solo el campo de fecha de fin del primer elemento (2 meses) sea editable
    if (tipo === 'fin') {
      return index === 0; // Solo el primer ítem tiene el campo de fecha de fin editable
    }
    return true; // Por default, todos los campos de fecha de inicio son editables
  }

  isItemSelected(item: any): boolean {
    if (item !== 'Select All') {
      // Check if this.filtros.plataforma is defined
      if (this.filtros.plataforma) {
        return this.filtros.plataforma.includes(item);
      } else {
        // Handle the case when this.filtros.plataforma is undefined
        return false; // or any other appropriate default value
      }
    }
  }
  
  toggleSelectPlataforma(item: any, isSelected: boolean): void {
    console.log(item);
    if (item === 'Select All') {
      if (isSelected) {
        // Seleccionar todas las plataformas
        this.filtros.plataforma = [...this.default_values.plataforma.filter(platform => platform !== 'Select All')];
      } else {
        // Deseleccionar todas las plataformas
        this.filtros.plataforma = [];
      }
    } else {
      if (isSelected) {
        // Agregar la plataforma seleccionada
        this.filtros.plataforma = [...new Set([...this.filtros.plataforma, item])];
      } else {
        // Eliminar la plataforma deseleccionada
        this.filtros.plataforma = this.filtros.plataforma.filter(platformId => platformId !== item);
      }
    }

    console.log(this.filtros.plataforma);
  }
  

  
}

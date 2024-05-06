import { Component, OnInit } from '@angular/core';
import { CampaignService } from '../shared/services/campaign.service';
import { lastValueFrom } from 'rxjs'
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';



import Swal from 'sweetalert2';
@Component({
  selector: 'app-campaign-whatsapp',
  templateUrl: './campaign-whatsapp.component.html',
  styleUrls: ['./campaign-whatsapp.component.scss']
})
export class CampaignWhatsappComponent implements OnInit {
  protected campaigns = [
    // {
    //   id: 1,
    //   name: 'HONDA 4W - HONDA REMARKETING BBDD 1 14.09.23',
    //   motivo: 'Motivo 1',
    //   fecha: '2023-01-01 12:15:00',
    //   created_by: 'Alessandra Lay',
    //   cantidad_audiencia: 10456,
    //   status: 'Enviado',
    //   status_class: 'badge-success'
    // },
    // {
    //   id: 2,
    //   name: 'HONDA 4W - HONDA RECOMPRA 14.09.23',
    //   motivo: 'Motivo 1',
    //   fecha: '2023-12-01 12:15:00',
    //   created_by: 'Fiorella Velita',
    //   cantidad_audiencia: 9458,
    //   status: 'Programado',
    //   status_class: 'badge-secondary'
    // },
    // {
    //   id: 3,
    //   name: 'HONDA 4W - HONDA REFERIDOS 14.09.23',
    //   motivo: 'Motivo 1',
    //   fecha: '2023-01-01 12:15:00',
    //   created_by: 'Alessandra Lay',
    //   cantidad_audiencia: 16159,
    //   status: 'Enviado',
    //   status_class: 'badge-success'
    // },
  ]

  // ARRAY CON FILTROS
  filtros


  buttonFiltrarTexto
  isCollapsed
  default_values

  constructor(
    private campaignService: CampaignService,
    private http: HttpClient,
  ) {

    this.filtros = {}

    if (localStorage.getItem("campaigns_filtros")) {
      this.filtros = JSON.parse(localStorage.getItem("campaigns_filtros"))
    }

    this.default_values = {}


  }




  detallado_campaign = {
    remarketing: 0,
    recompra: 0,
    referido: 0,
    encuesta: 0,
    bienvenida: 0,
    total: 0,
    otros: 0
  }

  async ngOnInit() {
    this.load_campaigns()
    this.load_values()
  }

  rerender(): void {


    localStorage.setItem("campaigns_filtros", JSON.stringify(this.filtros))


    this.buttonFiltrarTexto = `Cargando...`
    this.load_campaigns();

    this.buttonFiltrarTexto = "Filtrar"

  }


  async load_values() {

    const res = <any>await this.campaignService.campaign_service_init_general();

    if (res.success) {

      this.default_values.type = res.payload.type
      this.default_values.tipo_filtro = res.payload.tipo_filtro
    }

    this.buttonFiltrarTexto = "Filtrar"


  }

  async load_campaigns() {
    Swal.showLoading()

    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('filtros', JSON.stringify(this.filtros));



    const res = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_campaigns_by_filter`, data));



    if (res.success) {
      // this.campaigns = res.campaigns;

      this.campaigns = [
        {
          "id": "219",
          "name": "060524 - Cotizaciones",
          "created_time": "2024-05-06 00:00:00",
          "cantidadPersonas": "2000",
          "status": "Enviada",
          "type": "4",
          "archived": "0",
          "fecha_lanzamiento": "2024-05-06 12:00:00",
          "type_name": "ENCUESTA",
          "type_color": "secondary"
        },
        {
          "id": "219",
          "name": "060524 - Cotizaciones",
          "created_time": "2024-05-06 00:00:00",
          "cantidadPersonas": "2000",
          "status": "Enviada",
          "type": "4",
          "archived": "0",
          "fecha_lanzamiento": "2024-05-06 12:00:00",
          "type_name": "ENCUESTA",
          "type_color": "secondary"
        },
        {
          "id": "219",
          "name": "060524 - Cotizaciones",
          "created_time": "2024-05-06 00:00:00",
          "cantidadPersonas": "2000",
          "status": "Enviada",
          "type": "4",
          "archived": "0",
          "fecha_lanzamiento": "2024-05-06 12:00:00",
          "type_name": "ENCUESTA",
          "type_color": "secondary"
        },
        {
          "id": "219",
          "name": "060524 - Cotizaciones",
          "created_time": "2024-05-06 00:00:00",
          "cantidadPersonas": "2000",
          "status": "Enviada",
          "type": "4",
          "archived": "0",
          "fecha_lanzamiento": "2024-05-06 12:00:00",
          "type_name": "ENCUESTA",
          "type_color": "secondary"
        },
      ]

      console.log(this.campaigns);


      // this.detallado_campaign = {
      //   remarketing: res.detallado_leads.remarketing ? res.detallado_leads.remarketing : 0,
      //   recompra: res.detallado_leads.recompra ? res.detallado_leads.recompra : 0,
      //   referido: res.detallado_leads.referidos ? res.detallado_leads.referidos : 0,
      //   encuesta: res.detallado_leads.encuesta ? res.detallado_leads.encuesta : 0,
      //   bienvenida: res.detallado_leads.bienvenida ? res.detallado_leads.bienvenida : 0,
      //   total: res.detallado_leads.total ? res.detallado_leads.total : 0,
      //   otros: res.detallado_leads.otro ? res.detallado_leads.otro : 0
      // }

      this.detallado_campaign = {
        remarketing: 0,
        recompra: 0,
        referido: 0,
        encuesta: 0,
        bienvenida: 0,
        total: 0,
        otros: 0,
      }
    }
    Swal.close()
  }

}

import { Component, NgModule, OnInit, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from "@angular/common"
import { HttpClient } from "@angular/common/http";
import { Subscription, lastValueFrom } from 'rxjs';
import Twilio from '../../assets/js/twilio.min.js'
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../../environments/environment';
import { SendCotizacionComponent } from '../../app/components/modales-generados/send-cotizacion/send-cotizacion.component';
import { LeadHistoryInfoComponent } from '../../app/components/modales-generados/lead-history-info/lead-history-info.component';
import * as moment from 'moment';
import adapter from 'webrtc-adapter';
import { ModalReasignarLeadComponent } from '../modal-reasignar-lead/modal-reasignar-lead.component';
import { ModalSeeUtmsHistoryComponent } from '../modal-see-utms-history/modal-see-utms-history.component';
import { ModalProgramarLLamadaSemiNuevoComponent } from '../modal-programar-llamada-semi-nuevo/modal-programar-llamada-semi-nuevo.component';
import { ConfiguracionesService } from '../configuraciones.service'
import {ModalLlamadaComponent} from '../modal-llamada/modal-llamada.component';

import { DecimalPipe } from '@angular/common';

const Swal = require('sweetalert2')

import {
  ButtonsConfig,
  ButtonsStrategy,
  // GalleryService,
  Image,
  KS_DEFAULT_BTN_CLOSE,
  KS_DEFAULT_BTN_DOWNLOAD,
  KS_DEFAULT_BTN_EXTURL,
  KS_DEFAULT_BTN_FULL_SCREEN,
  ButtonEvent,
  ButtonType,
  PlainGalleryConfig,
  PlainGalleryStrategy,
  ModalGalleryService,
  PlainLibConfig,
  LineLayout,
  ModalGalleryRef
} from '@ks89/angular-modal-gallery';



@Component({
  selector: 'app-leads-detalle-semi-nuevos-component',
  templateUrl: './leads-detalle-semi-nuevos-component.component.html',
  styleUrls: ['./leads-detalle-semi-nuevos-component.component.scss'],
    providers: [DecimalPipe],

})
export class LeadsDetalleSemiNuevosComponentComponent implements OnInit {
  lead_to_update


  private routeSub: Subscription;

  protected tienda_id
  protected lead_id
  protected lead
  protected telefono

  datos_llamada = {
    'inicio': 0,
    'fin': 0
  }

  tiempos = {
    primera_atencion: '',
    ultimo_click: '',
    primera_apertura: '',
    last_edit: ''
  }

  sendMail: Boolean = false

  payloadForm

  respuesta_generica


  protected token_twilio
  user_type_id

  texto_button_call
  on_call

  public url: any;

  private jwt

  images: Image[] = [
    new Image(
      0,
      {
        img: 'assets/images/other-images/profile-style-img.png',
        extUrl: 'http://www.google.com'
      })
  ]
  images1: Image[] = [
    new Image(
      0,
      {
        img: 'assets/images/blog/img.png',
        extUrl: 'http://www.google.com'
      })
  ]
  constructor(
    private route: ActivatedRoute,
    private modalGalleryService: ModalGalleryService,
    public router: Router,
    private http: HttpClient,
    private modalService: NgbModal,
    private location: Location,
    private configuracionesService: ConfiguracionesService,
     private decimalPipe: DecimalPipe,
  ) {
    this.lead = {
      moto_imagen: '',
      disponible_mail: false
    }

    this.jwt = JSON.parse(localStorage.user).jwt

    this.payloadForm = {}

    this.lead_to_update = {}



    this.telefono = ''
    this.user_type_id = JSON.parse(localStorage.user).user_type_id

    this.texto_button_call = `Llamar <br><i class="icofont icofont-ui-call"></i>`

    this.on_call = false

    this.routeSub = this.route.params.subscribe(parametros => {
      this.lead_id = parametros.lead_id
      this.tienda_id = parametros.tienda_id
    })
  }

   
  formatDecimal(value: number): string {
    return this.decimalPipe.transform(value, '1.2-2')!;
  }

  formatNumber(value: number): string {
    return this.decimalPipe.transform(value, '1.0-0')!;
  }
  
  libConfigPlainGalleryRow: PlainLibConfig = {
    plainGalleryConfig: {
      strategy: PlainGalleryStrategy.ROW,
      layout: new LineLayout({ width: '80px', height: '80px' }, { length: 2, wrap: true }, 'flex-start')
    }
  };

  onShow(id: number, index: number, images: Image[] = this.images): void {
    const dialogRef: ModalGalleryRef = this.modalGalleryService.open({
      id,
      images,
      currentImage: images[index]
    }) as ModalGalleryRef;
  }

  buttonsConfigDefault: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.DEFAULT
  };
  buttonsConfigSimple: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.SIMPLE
  };
  buttonsConfigAdvanced: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.ADVANCED
  };
  buttonsConfigFull: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.FULL
  };
  buttonsConfigCustom: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.CUSTOM,
    buttons: [
      KS_DEFAULT_BTN_FULL_SCREEN,
      KS_DEFAULT_BTN_EXTURL,
      KS_DEFAULT_BTN_DOWNLOAD,
      KS_DEFAULT_BTN_CLOSE
    ]
  };

  private getCurrentIndexCustomLayout(image: Image, images: Image[]): number {
    return image ? images.indexOf(image) : -1;
  };
  onButtonAfterHook(event: ButtonEvent) {
    if (!event || !event.button) {
      return;
    }
  }

  onCustomButtonBeforeHook(event: ButtonEvent, galleryId: number | undefined) {
    if (!event || !event.button) {
      return;
    }

    if (event.button.type === ButtonType.CUSTOM) {
      this.addRandomImage();

      setTimeout(() => {
        // this.galleryService.openGallery(galleryId, this.images.length - 1);
      }, 0);
    }
  }

  onCustomButtonAfterHook(event: ButtonEvent, galleryId: number | undefined) {
    if (!event || !event.button) {
      return;
    }
  }

  addRandomImage() {
    const imageToCopy: Image = this.images[Math.floor(Math.random() * this.images.length)];
    const newImage: Image = new Image(this.images.length - 1 + 1, imageToCopy.modal, imageToCopy.plain);
    this.images = [...this.images, newImage];
  }

  //FileUpload
  readUrl(event: any) {
    if (event.target.files.length === 0)
      return;
    //Image upload validation
    var mimeType = event.target.files[0].type;
    if (mimeType.match(/image\/*/) == null) {
      return;
    }
    // Image upload
    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
    reader.onload = (_event) => {
      this.url = reader.result;
    }
  }

  async ngOnInit() {
    this.showLeadDetail()
  }

  async showLeadDetail() {
    console.log('ESTE ES EL LEADID', this.lead_id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    console.log('adapter :', adapter)
    console.log('adapter.browserDetails.browser', adapter.browserDetails.browser)


    await this.getLeadData(this.lead_id, this.tienda_id)

    this.lead_to_update.id = this.lead.id
    this.lead_to_update.respondio_llamada = this.lead.respondio_llamada
    this.lead_to_update.envio_cotizacion = this.lead.envio_cotizacion
    this.lead_to_update.respuesta_generica = this.lead.respuesta_generica ? parseInt(this.lead.respuesta_generica) : -1
    this.lead_to_update.comentarios = this.lead.comentarios
    this.lead_to_update.estado_cliente = this.lead.estado_cliente
    this.lead_to_update.fecha_estimada_de_compra = this.lead.fecha_estimada_de_compra
    this.lead_to_update.motivo_no_interes = this.lead.motivo_no_interes ? parseInt(this.lead.motivo_no_interes) : -1

    // var response = await <any>lastValueFrom(this.http.get('https://snow-lark-6415.twil.io/capability-token'))
    let retries = 0;
    const maxRetries = 5;
    var response = null
    while (retries < maxRetries) {
      try {

        response = await <any>lastValueFrom(this.http.get(`${environment.url_api}MakeCall/generate_token`));
        // Tu código para manejar la respuesta exitosa aquí
        break; // salir del ciclo si la solicitud es exitosa
      } catch (error) {
        // Tu código para manejar el error aquí
        console.error(error);
        retries++; // incrementar el contador de reintentos
        await new Promise(resolve => setTimeout(resolve, 1000)); // esperar 1 segundo antes de volver a intentar
      }
    }

    if (retries >= maxRetries) {
      console.error('Número máximo de reintentos alcanzado');
    }

    console.log('Se realizó intento : ', retries)


    this.token_twilio = response.token
    Twilio.Device.setup(this.token_twilio)

    Twilio.Device.on('error', (error) => {
      console.log('error', error)
      this.datos_llamada.inicio = 0
      this.datos_llamada.fin = 0
    })

    Twilio.Device.on('connect', (connect) => {
      /** CUANDO SE HACE LA LLAMADA */
      this.on_call = true
      this.texto_button_call = `Colgar <i class="pulpa-colgar icofont icofont-ui-call"></i>`
      this.datos_llamada.inicio = moment.now()
    })
    Twilio.Device.on('disconnect', (disconnect) => {
      console.log('disconnect')
      this.texto_button_call = `Llamar <br><i class="icofont icofont-ui-call"></i>`
      this.on_call = false


      console.log('disconnect', disconnect)

      this.datos_llamada.fin = moment.now()

      console.log('disconnect', disconnect)
      console.log('disconnect.parameters.CallSid', disconnect.parameters.CallSid)
      this.grabar_llamada(disconnect.parameters.CallSid)

      console.log('datos_llamada : ', this.datos_llamada)
      /** CUANDO CUELGA */
    })
    Twilio.Device.on('cancel', (cancel) => {
      console.log('cancel')
    })

    Twilio.Device.on('*', (cualquiera) => {
      console.log('cualquiera', cualquiera)
    })

    Twilio.Device.on('incoming', (incoming) => {
      console.log('incoming')
    })

    Twilio.Device.on('offline', (offline) => {
      console.log('offline')
    })

    Twilio.Device.on('ready', (ready) => {
      console.log('ready')
    })
    Twilio.Device.on('answer', (ready) => {
      console.log('answer')
    })
    Twilio.Device.on('no-answer', (ready) => {
      console.log('no-answer')
    })
    Twilio.Device.on('busy', (ready) => {
      console.log('busy')
    })
    Twilio.Device.on('failed', (failed) => {
      console.log('failed')
    })
  }






  async check_if_contesto(call_id) {
    const data = new FormData()
    data.append('call_id', call_id)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}MakeCall/get_recorded_call`, data))
    return response
  }

  async grabar_llamada(call_id) {


    const response = await this.check_if_contesto(call_id)

    if (response.success) {
      const data = new FormData()
      data.append('jwt', this.jwt)
      data.append('lead_id', this.lead_id)
      data.append('attachment', response.url)
      data.append('call_id', call_id)
      data.append('datos_llamada', JSON.stringify(this.datos_llamada))
      if (this.datos_llamada.fin > this.datos_llamada.inicio) {
        Swal.showLoading()
        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}ComunicacionAPI/insert_comunicacion__call`, data))
        console.log('response', response)
        if (response.success) {
          //   this.lead.respondio_llamada = 'Si'
          this.lead_to_update.respondio_llamada = 'Si'
        }
        Swal.close()
      }
    }



  }


  formatearEstadoCliente(estadoCliente: string): string {
    return estadoCliente.toLowerCase().replace(/\s/g, '');
  }

  modeloData;

  async getLeadData(lead_id, tienda_id) {
    const data = new FormData()


    data.append('lead_id', lead_id)
    data.append('tienda_id', tienda_id)
    data.append('jwt', this.jwt)
    data.append('see_detail', 'true')
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/get_lead_detalle_by_id`, data))


    if (response.success) {

      this.modeloData = response.modelo;
      this.tiempos.primera_atencion = this.secondsToDhms(response.lead.diferencia_horas)
      this.tiempos.ultimo_click = response.lead.last_click
      this.tiempos.primera_apertura = this.secondsToDhms(response.lead.diferencia_horas_primera_apertura)
      this.tiempos.last_edit = response.lead.first_apertura
      this.lead = response.lead
      console.log(this.lead)
      this.payloadForm = response.payload
      this.telefono = response.lead.celular
      this.comentarios_lead = <any>response.comentarios

      this.lead_to_update.respondio_llamada = response.lead.respondio_llamada;

console.log( this.comentarios_lead);

      if (this.lead.utms) {
        this.lead.utms = JSON.parse(this.lead.utms)


        if (!this.lead.utms.utm_source) {
          this.lead.utms.utm_source = "-"
        }

        if (!this.lead.utms.utm_medium) {
          this.lead.utms.utm_medium = "-"
        }

        if (!this.lead.utms.utm_campaign) {
          this.lead.utms.utm_campaign = "-"
        }

        if (!this.lead.utms.utm_content) {
          this.lead.utms.utm_content = "-"
        }



      }

      /** 
       * checkthis
       */
      // if (this.lead.disponible_sendmail) {
      this.sendMail = true
      // }


    } else {
      // 
      console.log('redireccionar')
      this.router.navigate([`leads/tienda/${this.tienda_id}`])
    }
  }

  async findConfiguration(texto) {
    const configuraciones = await this.configuracionesService.getConfigurations();
    return configuraciones.find(el => el.name === texto);
  }

  async  make_call() {
    // Mostrar un diálogo de confirmación con SweetAlert
    const confirmResult = await Swal.fire({
      title: '¿Estás seguro de iniciar la llamada?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, iniciar llamada',
      cancelButtonText: 'Cancelar'
    });
  
    // Si el usuario confirmó la llamada
    if (confirmResult.isConfirmed) {
      this.llamar_funcion('llamada');
    } else {
      console.log('Llamada cancelada');
    }
  }

  async  make_comunication() {

    const confirmResult = await Swal.fire({
      title: '¿Estás seguro de iniciar la comunicacion?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, registrar comunicacion',
      cancelButtonText: 'Cancelar'
    });
  
    // Si el usuario confirmó la llamada
    if (confirmResult.isConfirmed) {
      this.llamar_funcion('message');
    } 

  }


  showDetails = false;

  // Método para alternar la visibilidad de los detalles
  toggleDetails() {
    this.showDetails = !this.showDetails;
  }

    fecha_estimada_de_compra = [
    {
      id: 'De 1 a 2 meses',
      name: 'De 1 a 2 meses'
    },
    {
      id: 'Lo mas pronto posible',
      name: 'Lo mas pronto posible'
    },
    {
      id: 'De 7 meses a más',
      name: 'De 7 meses a más'
    },
    {
      id: 'De 3 a 6 meses',
      name: 'De 3 a 6 meses'
    },
    {
      id: '15_días',
      name: '15 días'
    },
    {
      id: '1_mes',
      name: '1 mes'
    },
    {
      id: '2_meses',
      name: '2 meses'
    },
    {
      id: '1 semana',
      name: '1 semana'
    },

  ]

  llamar_funcion(medio) {

    const dialogRef = this.modalService.open(ModalLlamadaComponent, {
      size: 'xl',
      backdrop: 'static',  // Esto evita que el modal se cierre al hacer clic fuera de él
      keyboard: false  
    });



    dialogRef.componentInstance.medio = medio;

    dialogRef.componentInstance.lead_id = this.lead_id;
    dialogRef.componentInstance.jwt = this.jwt;
    dialogRef.componentInstance.tienda_id = this.lead.concesionario_id;
    dialogRef.componentInstance.celular = this.telefono;
    dialogRef.componentInstance.nombres = this.lead.nombres + " " + this.lead.apellidos;

    dialogRef.componentInstance.modelo = this.modeloData;

  
    // Escuchar cuando el modal se cierra
    dialogRef.result.then(
      (result) => {
        // Se ejecuta cuando el modal se cierra exitosamente
        console.log('Modal cerrado con:', result);
        this.getLeadData(this.lead_id, this.tienda_id);
      },
      (reason) => {
        // Se ejecuta cuando el modal se cierra por cualquier motivo (dismissed)
        console.log('Modal cerrado con motivo:', reason);
      }
    );
  }
  


  async programar_llamada() {
    const dialogRef = this.modalService.open(ModalProgramarLLamadaSemiNuevoComponent,
      {
        size: 'xl'
      })
    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt
    dialogRef.componentInstance.tienda_id = this.lead.concesionario_id

    dialogRef.result.then((data) => {
      if (data.success) {
        const lead_id__selected = data.lead_id
        this.redireccionarConNuevoId(lead_id__selected)
      }
    })
  }

  async redireccionarConNuevoId(nuevoId = '') {

    const data = new FormData()

    data.append('lead_id', nuevoId)
    data.append('jwt', this.jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/get_dealer_id`, data))

    const nuevaUrl = `/leads-modelo-semi-nuevo/${response.concesionario_id}/${nuevoId}`;

    this.router.navigateByUrl(nuevaUrl);
    this.lead_id = nuevoId
    this.showLeadDetail()
    // window.location.reload()
  }

  encargado_lead = true;
  isCollapsed: boolean = false;

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  nueva_nota: string = ''; 
  comentarios_lead: any

  async guardarNota() {

    if(this.nueva_nota){

      if(this.user_type_id == 2){

        this.actualizar();

      }

      const data = new FormData()
      
      data.append('jwt', this.jwt)
      data.append('tienda_id', this.tienda_id)
      data.append('lead_id', this.lead_id)
      data.append('nota', this.nueva_nota)
      data.append('lead', JSON.stringify(this.lead_to_update))
      data.append('nota', this.nueva_nota)
  
      const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/new_comment_lead`, data))
  
      if(response.success){
        
        this.nueva_nota = "";
  
  
         this.getLeadData(this.lead_id, this.tienda_id)

  
      }
    }



  }


  async actualizar() {
    const data = new FormData()
    data.append('jwt', this.jwt)
    data.append('lead', JSON.stringify(this.lead_to_update))

    Swal.showLoading()
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/update_lead`, data))
    if (response.success) {
      Swal.fire(response.message, '', 'success')
      this.lead = response.lead

      if (this.lead.utms) {
        this.lead.utms = JSON.parse(this.lead.utms)
      }
    } else {
      Swal.fire(response.message, '', 'error')
    }
  }
  see_history() {
    console.log('see_history')
    const dialogRef = this.modalService.open(LeadHistoryInfoComponent, {
      size: 'lg'
    })
    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt

    dialogRef.result.then((data) => {
      console.log(data)
    })
  }

  send_cotizacion() {
    console.log('send_cotizacion')
    const dialogRef = this.modalService.open(SendCotizacionComponent,
      {
        size: 'lg'
      })
    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt
    dialogRef.componentInstance.tienda_id = this.lead.concesionario_id

    dialogRef.result.then((data) => {
      if (data.success) {
        this.lead_to_update.envio_cotizacion = 'Si'
      }
    })
  }

  go_back() {
    this.location.back()
  }

  reasignar() {
    console.log("Reasignar el lead_id : " + this.lead_id)
    const dialogRef = this.modalService.open(ModalReasignarLeadComponent,
      {
        size: 'lg'
      })
    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt
    dialogRef.componentInstance.fuente = "semi_nuevos"

    dialogRef.result.then((data) => {
      if (data.success) {
        this.lead = data.lead
        this.payloadForm = data.payload

        if (this.lead.utms) {
          this.lead.utms = JSON.parse(this.lead.utms)
        }
      }
    })
  }
  info() {
    console.log("Mostrar información del lead: " + this.lead_id)
  }

  ver_historial() {
    const dialogRef = this.modalService.open(ModalSeeUtmsHistoryComponent, {
      size: 'xl'
    })

    console.log('this.lead_id', this.lead_id)

    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt

    dialogRef.result.then((data) => {
      console.log(data)
    })
  }

  secondsToDhms = (seconds) => {
    seconds = Number(seconds);
    var d = Math.floor(seconds / (3600 * 24))
    var h = Math.floor(seconds % (3600 * 24) / 3600)
    var m = Math.floor(seconds % 3600 / 60)
    var s = Math.floor(seconds % 60)

    var dDisplay = d > 0 ? d + (d == 1 ? " dí­a, " : " días, ") : ""
    var hDisplay = h > 0 ? h + (h == 1 ? " hora, " : " horas, ") : ""
    var mDisplay = m > 0 ? m + (m == 1 ? " minuto, " : " minutos, ") : ""
    var sDisplay = s > 0 ? s + (s == 1 ? " segundo" : " segundos") : ""
    return dDisplay + hDisplay + mDisplay + sDisplay;
  }
}


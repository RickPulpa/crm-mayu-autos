import { Component, NgModule, OnInit, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from "@angular/common"
import { HttpClient } from "@angular/common/http";
import { Subscription, lastValueFrom } from 'rxjs';
import Twilio from '../../../assets/js/twilio.min.js'
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../../../environments/environment';
import { SendCotizacionComponent } from '../modales-generados/send-cotizacion/send-cotizacion.component';
import { LeadHistoryInfoComponent } from '../modales-generados/lead-history-info/lead-history-info.component';
import * as moment from 'moment';
import adapter from 'webrtc-adapter';
import { ModalReasignarLeadComponent } from '../../modal-reasignar-lead/modal-reasignar-lead.component';
import { ModalSeeUtmsHistoryComponent } from '../../modal-see-utms-history/modal-see-utms-history.component';
import { ModalProgramarLlamadaComponent } from '../../modal-programar-llamada/modal-programar-llamada.component';
import { ConfiguracionesService } from '../../configuraciones.service'
import {ModalLlamadaLeadComponent} from '../../components/modal-llamada-lead/modal-llamada-lead.component';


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
  selector: 'app-lead-detalle',
  templateUrl: './lead-detalle.component.html',
  styleUrls: ['./lead-detalle.component.scss']
})



export class LeadDetalleComponent implements OnInit {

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

  nueva_nota: string = ''; 
  comentarios_lead: any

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
    private configuracionesService: ConfiguracionesService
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

  // customPlainGalleryRowDescConfig: PlainGalleryConfig = {
  //   strategy: PlainGalleryStrategy.CUSTOM,
  //   layout: new AdvancedLayout(-1, true)
  // };

  // openImageModalRowDescription(image: Image) {
  //   const index: number = this.getCurrentIndexCustomLayout(image, this.images);
  //   this.customPlainGalleryRowDescConfig = Object.assign({}, this.customPlainGalleryRowDescConfig, { layout: new AdvancedLayout(index, true) });
  // }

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

  settings = {
    emailStatus: true,     // Estado inicial para comunicaciones por Email
    callStatus: true,     // Estado inicial para comunicaciones por Llamada
    whatsappStatus: true   // Estado inicial para comunicaciones por WhatsApp
  };

  

  async ngOnInit() {
    this.showLeadDetail()

    this.traer_setting();
  }

  async traer_setting(){

    const data = new FormData();
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt);
  
    try {
      const response: any = await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_setting_general`, data));
    
      if (response.success) {
        // Mapeo de los datos recibidos a settings_edit
        response.data.forEach(setting => {
          if (this.settings.hasOwnProperty(setting.media)) {
            this.settings[setting.media] = setting.active == "1"; // Convertir "1" en true y "0" en false
          }
        });
      }

      console.log(this.settings);
    } catch (error) {
      console.error("Error al obtener los datos:", error);
    }

  }

  async showLeadDetail() {
    console.log('ESTE ES EL LEADID', this.lead_id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    console.log('adapter :', adapter)
    console.log('adapter.browserDetails.browser', adapter.browserDetails.browser)

    // this.router.navigate(['/myUrlPath', "someId", "another ID"]);




    await this.getLeadData(this.lead_id, this.tienda_id)
    // this.lead_to_update.id = this.lead.id
    // this.lead_to_update.respondio_llamada = this.lead.respondio_llamada
    // this.lead_to_update.envio_cotizacion = this.lead.envio_cotizacion
    // this.lead_to_update.respuesta_generica = this.lead.respuesta_generica
    // this.lead_to_update.respondio_llamada = "No"
    this.lead_to_update.id = this.lead.id
    this.lead_to_update.respondio_llamada = this.lead.respondio_llamada
    this.lead_to_update.envio_cotizacion = this.lead.envio_cotizacion
    this.lead_to_update.respuesta_generica = this.lead.respuesta_generica ? parseInt(this.lead.respuesta_generica) : -1
    this.lead_to_update.comentarios = this.lead.comentarios
    this.lead_to_update.estado_cliente = this.lead.estado_cliente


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

  async getLeadData(lead_id, tienda_id) {
    const data = new FormData()


    data.append('lead_id', lead_id)
    data.append('tienda_id', tienda_id)
    data.append('jwt', this.jwt)
    data.append('see_detail', 'true')
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_lead_detalle_by_id`, data))





    if (response.success) {
      this.tiempos.primera_atencion = this.secondsToDhms(response.lead.diferencia_horas)
      this.tiempos.ultimo_click = response.lead.last_click
      this.tiempos.primera_apertura = this.secondsToDhms(response.lead.diferencia_horas_primera_apertura)
      this.tiempos.last_edit = response.lead.first_apertura
      this.lead = response.lead
      console.log(this.lead)
      this.payloadForm = response.payload
      this.telefono = response.lead.celular

      this.comentarios_lead = <any>response.comentarios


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

  async make_call() {
    console.log('make_call')
    console.log(this.telefono)

    if (!this.on_call) {
      this.texto_button_call = `Cargando <i class="icofont icofont-mobile-phone"></i>`

      Twilio.Device.connect({
        To: this.telefono,
        statusCallback: `${environment.url_api}MakeCall/status_callback`
      })

    } else {
      Twilio.Device.disconnectAll()
    }

  }

  async programar_llamada() {
    const dialogRef = this.modalService.open(ModalProgramarLlamadaComponent,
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
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_dealer_id`, data))


    if (response.success) {
      const nuevaUrl = `/leads/tienda/${response.concesionario_id}/${nuevoId}`;
      this.router.navigateByUrl(nuevaUrl);
      this.lead_id = nuevoId
      this.showLeadDetail()
      // window.location.reload()
    }
   
  }



  async actualizar() {
    const data = new FormData()
    data.append('jwt', this.jwt)
    data.append('lead', JSON.stringify(this.lead_to_update))

    Swal.showLoading()
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/update_lead`, data))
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


    /* AGREGADO */

    isCollapsed: boolean = false;

    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed;
    }
  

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
    
        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/new_comment_lead`, data))
    
        if(response.success){
          
          this.nueva_nota = "";
    
    
          const lead_response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_lead_detalle_by_id`, data))
    
          this.comentarios_lead = <any>lead_response.comentarios
    
        }
      }
  
  
  
    }
  
    formatearEstadoCliente(estadoCliente: string): string {
      // Convertir a minúsculas y eliminar espacios en blanco
      return estadoCliente.toLowerCase().replace(/\s/g, '');
    }
    
    /* LLAMADA TRANSCRIPT */   
    
    async  make_call_transcript() {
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

        this.llamar_funcion();
      } else {
        console.log('Llamada cancelada');
      }
    }


      llamar_funcion() {

        console.log(this.lead);

        const dialogRef = this.modalService.open(ModalLlamadaLeadComponent, {
          size: 'xl',
          backdrop: 'static',  // Esto evita que el modal se cierre al hacer clic fuera de él
          keyboard: false  
        });


      console.log(this.lead.celular);
        dialogRef.componentInstance.lead_id = this.lead_id;
        dialogRef.componentInstance.jwt = this.jwt;
        dialogRef.componentInstance.tienda_id = this.lead.concesionario_id;
        dialogRef.componentInstance.celular = this.lead.celular;
        dialogRef.componentInstance.nombres = this.lead.nombres;
        dialogRef.componentInstance.modelo = this.lead.modelo;
    
      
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

      

}


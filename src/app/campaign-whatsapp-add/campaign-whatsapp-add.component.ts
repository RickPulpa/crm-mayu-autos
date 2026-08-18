import { Component, OnInit } from '@angular/core'
import { AudienceService } from '../shared/services/audience.service'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ModalSelectWhatsappTemplateComponent } from '../modal-select-whatsapp-template/modal-select-whatsapp-template.component'
import { ModalPreviewTemplateLoyaltyComponent } from '../modal-preview-template-loyalty/modal-preview-template-loyalty.component'
import { DomSanitizer } from '@angular/platform-browser';
import { CampaignService } from '../shared/services/campaign.service'
import { EncuestaService } from '../shared/services/encuesta.service'
import { Router } from '@angular/router';

import { InvitacionesService } from '../shared/services/invitaciones.service'


import Swal from 'sweetalert2'

@Component({
  selector: 'app-campaign-whatsapp-add',
  templateUrl: './campaign-whatsapp-add.component.html',
  styleUrls: ['./campaign-whatsapp-add.component.scss']
})
export class CampaignWhatsappAddComponent implements OnInit {

  protected templates = [
    { "id": 1, "name": "Hola [NOMBRE], ¿te gustaría unirte a nuestro evento el próximo sábado? Te esperamos en [LUGAR] a las [HORA]." },
    { "id": 2, "name": "¡Hola [NOMBRE]! Recuerda que mañana es el último día para aprovechar nuestra oferta especial. ¡No te lo pierdas!" },
    { "id": 3, "name": "¡Hola [NOMBRE]! ¿Qué te parecería disfrutar de un 20% de descuento en tu próxima compra? Solo tienes que utilizar el código [CÓDIGO] al finalizar tu compra en línea." },
    { "id": 4, "name": "¡Hola [NOMBRE]! ¿Te gustaría ser parte de nuestro programa de recompensas? Conviértete en un miembro VIP y disfruta de beneficios exclusivos." },
    { "id": 5, "name": "¡Hola [NOMBRE]! Te invitamos a participar en nuestra encuesta de satisfacción para mejorar nuestros servicios. Tu opinión es muy importante para nosotros. [LINK]" },
    { "id": 6, "name": "¡Hola [NOMBRE]! ¿Sabías que tenemos una promoción especial solo por hoy? Aprovecha un descuento del 30% en todos nuestros productos." },
    { "id": 7, "name": "¡Hola [NOMBRE]! Te esperamos en nuestro webinar gratuito sobre [TEMA] el próximo [FECHA]. ¡No te lo pierdas!" },
    { "id": 8, "name": "¡Hola [NOMBRE]! Descubre las nuevas tendencias de moda en nuestra tienda. Ven y sorpréndete con nuestra colección primavera-verano." },
    { "id": 9, "name": "¡Hola [NOMBRE]! Te recordamos que tienes una cita con nosotros el [FECHA] a las [HORA]. ¡Te esperamos!" },
    { "id": 10, "name": "¡Hola [NOMBRE]! ¿Quieres ganar premios exclusivos? Participa en nuestro concurso y demuestra tus habilidades. ¡Buena suerte!" }
  ]


  campaign = {
    audience_id: null,
    name: null,
    template: null,
    asunto: '',
    type: 0,
    encuesta_id: null,
    fecha_lanzamiento: null,
    fecha_fin: null,
    prueba: 0,
    bbdd: 0
  }

  type_of_envio = [
    {
      id: 1,
      name: 'Remarketing'
    },
    {
      id: 2,
      name: 'Recompra'
    },
    {
      id: 3,
      name: 'Encuesta'
    },
    {
      id: 4,
      name: 'Referidos'
    },
    {
      id: 5,
      name: 'Bienvenida'
    },
    {
      id: 6,
      name: 'Planning'
    },
    {
      id: 7,
      name: 'Marketing'
    },
    {
      id: 8,
      name: 'Brochure'
    },
    {
      id: 9,
      name: 'Postventa'
    }
  ]

  list_of_encuestas = []

  test_audience = []
  person_selected = null


  template_preview: any

  merges = []
  type_discriminacion_merges = []

  typeOfDiscriminacion


  list_of_models = []
  list_of_audiences = []

  constructor(
    private audienceService: AudienceService,
    private modalService: NgbModal,
    private sanitizer: DomSanitizer,
    private campaignService: CampaignService,
    private encuestaService: EncuestaService,
    private invitacionesService:InvitacionesService,

    public router: Router
  ) {
    this.typeOfDiscriminacion = [
      {
        id: 1,
        name: 'Texto / URL'
      },
      {
        id: 2,
        name: 'Mostrar / Ocultar'
      }
    ]
  }

  ngOnInit(): void {
    this.init()
  }

  init() {
    this.loadAudiences()
    this.loadTiposDeDiscriminacionMerge()
    this.loadEncuestas()

    this.loadBBDDInvitaciones()

  }

  minDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = this.padNumber(now.getMonth() + 1);
    const day = this.padNumber(now.getDate());
    const hours = this.padNumber(now.getHours());
    const minutes = this.padNumber(now.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  padNumber(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  async loadEncuestas() {
    const res = await this.encuestaService.get_encuestas_active()
    if (res.success) {
      this.list_of_encuestas = res.encuestas
    }
  }

  async loadTiposDeDiscriminacionMerge() {
    const res = <any>await this.audienceService.get_tipos_de_discriminacion_merge(this.campaign)
    if (res.success) {
      this.type_discriminacion_merges = res.res
      console.log(this.type_discriminacion_merges)
    }
  }

  async loadAudiences() {
    const res = <any>await this.audienceService.get_all_audiences__disponibles()
    if (res.success) {
      this.list_of_audiences = res.audiences
    }
  }

  select_template() {
    if (!this.campaign.audience_id) {
      Swal.fire('Debes seleccionar la audiencia primero', '', 'warning')
    } else {
      const dialogRef = this.modalService.open(ModalSelectWhatsappTemplateComponent, {
        size: 'xl'
      })

      dialogRef.result.then(
        (data) => {
          if (data.success) {
            this.campaign.template = data.template
            this.template_preview = data.template.html

            this.generate_merges()
            console.log(this.campaign)
          }
        },
        (reason) => {
          console.log('Modal cerrado con motivo:', reason)
        }
      )
    }

  }

  async generate_merges() {
    const merges = this.extractMergeVariables(this.campaign.template.html)
    console.log('merges', merges)
    console.log('list_of_models :', this.list_of_models)
    this.merges = []
    if (merges) {
      for (let index = 0; index < merges.length; index++) {
        const merge = merges[index];
        this.merges.push({
          'name': merge,
          'type': 0,
          'subtype': 1,
          'validate': false,
          'items': []
        })
      }


      for (let i = 0; i < this.merges.length; i++) {
        if (this.list_of_models) {
          for (let j = 0; j < this.list_of_models.length; j++) {
            const modelo_to_add = {
              nombre: this.list_of_models[j],
              contenido: null,
              show: true
            }
            this.merges[i].items.push(modelo_to_add)
          }
        }
      }


      if (merges.length > 0) {
        await this.loadTiposDeDiscriminacionMerge()
        this.preSetearValues()
      }


      if (merges.length == 1) {
        Swal.fire(`Se encontró ${merges.length} campo dinámico en la plantilla.`, '', 'info')
      } else if (merges.length > 1) {
        Swal.fire(`Se encontró ${merges.length} campos dinámicos en la plantilla.`, '', 'info')
      }


    }
  }

  preSetearValues() {
    if (this.campaign.type == 5) {
      // Cuando es bienvenida
      console.log('BIENVENIDA MERGES', this.merges)
      for (let i = 0; i < this.merges.length; i++) {

        switch (this.merges[i].name) {
          case '#MERGE_bienvenida_modelo_banner':
            this.merges[i].type = 5
            break;
          case '#MERGE_bienvenida_modelo_eleccion':
            this.merges[i].type = 9
            break;
          case '#MERGE_bienvenida_has_sensing':
            this.merges[i].type = 10
            break;
          case '#MERGE_token':
            this.merges[i].type = 3
            break;
          case '#MERGE_bienvenida_vendedor':
            this.merges[i].type = 6
            break;
          case '#MERGE_bienvenida_jefepv':
            this.merges[i].type = 7
            break;
          case '#MERGE_bienvenida_dealer':
            this.merges[i].type = 8
            break;
        }
      }

    } else {
      for (let i = 0; i < this.merges.length; i++) {


        switch (this.merges[i].name) {

          case '#MERGE_nombres':
            this.merges[i].type = 1
            break;
          case '#MERGE_encuesta_id':
            this.merges[i].type = 4
            break;
          case '#MERGE_token':
            this.merges[i].type = 3
            break;

          case '#MERGE_dealer_mailing':
            this.merges[i].type = 11
            break;

        }
      }
    }
    this.pre_validate_merges()
  }

  add_campaign() {
    console.log(this.campaign)

    const res = this.extractMergeVariables(this.campaign.template.html)
    console.log('MERGES : ', res)
  }
  extractMergeVariables(htmlContent: string): string[] {
    const mergeRegex = /#MERGE_\w+/g;
    const matches = htmlContent.match(mergeRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }

  async get_audience(audiencia) {
    if (audiencia.id) {
      const res = <any>await this.audienceService.get_opciones_por_audiencia(audiencia.id)

      if (res.success) {
        this.campaign.template = null
        this.merges = []
        this.list_of_models = res.res
        this.test_audience = res.persons

        for (let i = 0; i < this.test_audience.length; i++) {
          var new_name
          if (this.test_audience[i].modelo) {
            new_name = `${this.test_audience[i].nombres} - ${this.test_audience[i].modelo}`
          } else {
            new_name = `${this.test_audience[i].nombres}`
          }
          this.test_audience[i].nombres = new_name
        }
      }
    }
  }

  async addCampaign() {

    console.log('CAMPAIGN', this.campaign)
    console.log('test_audience', this.test_audience)
    console.log('MERGES', this.merges)
    const validate_merges = this.pre_validate_merges(true)

    if (!this.campaign.name) {
      Swal.fire('Debe escribir el nombre de la campaña', '', 'error')
      return 0
    }

    if (!this.campaign.audience_id) {
      Swal.fire('Debe seleccionar la audiencia', '', 'error')
      return 0
    }

    if (!this.campaign.asunto) {
      Swal.fire('Debe escribir el asunto del mensaje', '', 'error')
      return 0
    }


    if (!this.campaign.fecha_lanzamiento) {
      Swal.fire('Debe seleccionar una fecha de lanzamiento para la campaña', '', 'error')
      return 0
    }

    if (!this.campaign.fecha_fin) {
      Swal.fire('Debe seleccionar una fecha culminación para la campaña', '', 'error')
      return 0
    }

    if (!this.campaign.type) {
      Swal.fire('Debe seleccionar el tipo de envio', '', 'error')
      return 0
    }

    if (validate_merges) {
      // Swal.fire('Success - Debería grabar', '', 'success')

      Swal.fire({
        title: "¿Estás seguro?",
        html: `Vas a generar la campaña y enviarla`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Crear",
        cancelButtonText: "Cancelar"
      }).then((result) => {
        if (result.isConfirmed) {
          Swal.showLoading()
          this.mandar_campaign()
        }
      });
    }
  }

  async mandar_campaign() {
    const res = <any>await this.campaignService.makeCampaign({
      campaign: this.campaign,
      merges: this.merges
    })

    if (res.success) {
      Swal.fire(res.message, '', 'success')
      this.resetFields()
      this.router.navigate(['loyalty-comunication/campaigns']);
    } else {
      Swal.fire(res.message, '', 'error')
    }
  }

  resetFields() {
    this.campaign = {
      audience_id: null,
      name: null,
      template: null,
      asunto: '',
      type: 0,
      encuesta_id: null,
      fecha_lanzamiento: null,
      fecha_fin: null,
      prueba: 0,
      bbdd: 0

    }
    this.merges = []
    this.person_selected = null
    this.type_discriminacion_merges = []
    this.list_of_models = []
    this.list_of_audiences = []
  }

  actualizar_tipo_envio(){
  
    console.log("hola mundo");

    console.log(this.campaign.type);

    this.pre_validate_merges();
    this.resetBBDD();

  }

  pre_validate_merges(mostrarAlerta = false) {


    for (let i = 0; i < this.merges.length; i++) {
      if (this.merges[i].type == 1) {
        // NOMBRE
        this.merges[i].validate = true
      } else if (this.merges[i].type == 2) {
        // MODELO
        if (this.merges[i].subtype == 1) {
          let validate__tmp = true
          for (let j = 0; j < this.merges[i].items.length; j++) {
            const contenido = this.merges[i].items[j].contenido
            if (!contenido) {
              if (mostrarAlerta) {
                Swal.fire(`Error en merge : ${this.merges[i].name}`, '', 'error')
              }
              this.merges[i].validate = false
              validate__tmp = false
              if (mostrarAlerta) {
                return false
              }

            }
          }

          this.merges[i].validate = validate__tmp

        } else if (this.merges[i].subtype == 2) {
          this.merges[i].validate = true
        }
      } else if (this.merges[i].type == 0) {
        // NO SELECCIONO NADA
        if (mostrarAlerta) {
          Swal.fire(`Error en merge : ${this.merges[i].name}`, '', 'error')
        }

        if (mostrarAlerta) {
          return false
        }

      } else if (this.merges[i].type == 3) {
        // TOKEN
        this.merges[i].validate = true
      } else if (this.merges[i].type == 4) {
        // ENCUESTA
        let validate__tmp = true
        if (this.campaign.type != 3) {
          validate__tmp = false
          if (mostrarAlerta) {
            Swal.fire(`Error en merge : ${this.merges[i].name}`, 'Debe seleccionar que el tipo de envio es una encuesta', 'error')
            return false
          }
        }

        if (!this.campaign.encuesta_id) {
          validate__tmp = false
          if (mostrarAlerta) {
            Swal.fire(`Error en merge : ${this.merges[i].name}`, 'Debe seleccionar la encuesta', 'error')
            return false
          }
        }

        this.merges[i].validate = validate__tmp
      } else {
        // El resto
        this.merges[i].validate = true
      }
    }



    return true
  }


  select_person(person) {
    console.log(person)
    this.changePreview(person)
    let person_info = JSON.stringify(person)
    Swal.fire({
      title: "<strong>Persona elegida:</strong>",
      icon: "info",
      html: `
        <pre>${person_info}</pre>
      `,
      showCloseButton: true,
      showCancelButton: true,
      focusConfirm: false
    });
  }

  ver_preview() {
    console.log(this.person_selected)
    if (this.person_selected !== null) {
      var person = {}
      for (let i = 0; i < this.test_audience.length; i++) {
        const persona = this.test_audience[i];
        if (persona.id === this.person_selected) {
          person = persona
          break
        }
      }

      const html_to_send = this.changePreview(person)

      const dialogRef = this.modalService.open(ModalPreviewTemplateLoyaltyComponent, {
        size: 'xl',
        windowClass: 'modal-xxl'
      })

      dialogRef.componentInstance.html_sent = html_to_send

      dialogRef.result.then(
        (data) => {
          console.log(data)
        },
        (reason) => {
          console.log('Modal cerrado con motivo:', reason)
        }
      )
    } else {
      Swal.fire('Debe elegir una persona para generar el preview del mailing', '', 'error')
    }
  }


  changePreview(person) {
    this.template_preview = this.campaign.template.html
    console.log('changePreview')

    for (let i = 0; i < this.merges.length; i++) {
      switch (this.merges[i].type) {
        case 1:
          // NOMBRE
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.nombres)
          break
        case 2:
          // MODELO
          console.log('changePreview case 2')
          if (this.merges[i].subtype == 1) {
            var contenido = this.getMergeValueFromPersona(person, this.merges[i], false)
            this.template_preview = this.template_preview.replace(this.merges[i].name, contenido)
          } else if (this.merges[i].subtype == 2) {
            var contenido = this.getMergeValueFromPersona(person, this.merges[i], true)
            this.template_preview = this.template_preview.replace(this.merges[i].name, contenido)
          }
          break
        case 3:
          // TOKEN
          this.template_preview = this.template_preview.replace(this.merges[i].name, 'TOKEN_GENERADO')
          break
        case 5:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_modelo_banner)
          break;
        case 6:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_vendedor)
          break;
        case 7:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_jefepv)
          break;
        case 8:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_dealer)
          break;
        case 9:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_modelo_eleccion)
          break;
        case 10:
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.bienvenida_has_sensing)
          break;
        case 11:

          if (person.concesionario_id == 3) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'INDEPENDENCIA');
          } else if (person.concesionario_id == 7) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'AREQUIPA');
          } else if (person.concesionario_id == 8) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'HUANCAYO');
          } else if (person.concesionario_id == 9) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'PIURA');
          } else if (person.concesionario_id == 10) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'TRUJILLO');
          } else if (person.concesionario_id == 13) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'LA MOLINA');
          } else if (person.concesionario_id == 14) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'SAN ISIDRO');
          } else if (person.concesionario_id == 18) {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), 'SAN MIGUEL');
          } else {
            this.template_preview = this.template_preview.replace(new RegExp(this.merges[i].name, 'g'), '');
          }


          break;
      }
    }


    return this.template_preview

  }


  getMergeValueFromPersona(persona, merge, showAndHide = false) {
    for (let i = 0; i < merge.items.length; i++) {
      const item = merge.items[i];
      if (item.nombre.modelo == persona.modelo_comunicacion) {
        if (showAndHide) {
          if (item.show) {
            return ""
          } else {
            return "display: none !important;"
          }
        } else {
          return item.contenido
        }
      }
    }
  }


    // BBDD Invitaciones
  
    bbdds;
    async loadBBDDInvitaciones() {
      const res = <any>await this.invitacionesService.get_bbdd_invitaciones()
      if (res.success) {
        this.bbdds = res.bbdds
      }
    }
  
    module_dealers: any = [];
    dealers: any = [];
    selectedDealers: number[] = [];  // Variable para almacenar los dealers seleccionados
    modulo_dealers: any = [];
  
  
    async select_bbdd(event) {
      console.log('Evento recibido:', event);  // Verifica la estructura del evento
      
      this.modulo_dealers = [];
      this.selectedDealers = []; // Limpiar los dealers seleccionados cuando cambias de base de datos
    
      const selectedId = event.id;  // Esto te dará el ID del elemento seleccionado
      this.campaign.bbdd = selectedId;

      
      const res = <any>await this.invitacionesService.get_dealers_bbdd_invitaciones(selectedId);
      if (res.success) {
        this.modulo_dealers = res.dealers_modulo;
        this.dealers = res.dealers; // Todos los dealers disponibles para el select
    
        // Establecer los dealers seleccionados inicialmente
        // Esto asegura que los dealers en modulo_dealers estén seleccionados por defecto
        this.selectedDealers = this.modulo_dealers.map(dealer => dealer.id);
      }
    }
    
    
    
    async crear_bbdd() {
      Swal.fire({
        title: 'Crear Base de Datos',
        html: `<input id="nombreBBDD" class="swal2-input" placeholder="Nombre de la base de datos">`,
        confirmButtonText: 'Crear',
        showCancelButton: true,
        focusConfirm: false,
        preConfirm: async () => {
          const nombre = (document.getElementById('nombreBBDD') as HTMLInputElement).value;
    
          if (!nombre) {
            Swal.showValidationMessage('El nombre es obligatorio');
            return false;
          }
    
          const valido = await this.validarBBDD(nombre);
    
          if (!valido) {
            Swal.showValidationMessage('Nombre de base de datos inválido o ya existe');
            return false;
          }
    
          return nombre;
        }
      }).then(result => {
        if (result.isConfirmed) {
          const nombre = result.value;
    
          // Mostrar Swal de carga mientras se crea la base de datos
          Swal.fire({
            title: 'Creando base de datos...',
            text: 'Esto puede tardar unos momentos.',
            icon: 'info',
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });
    
          this.crearBBDD(nombre); // Llamamos a la función de crear base de datos
        }
      });
    }
    
    async crearBBDD(nombre) {
      const res = <any>await this.invitacionesService.insert_bbdd_invitacion(nombre);
      console.log(res);
    
      if (res.success) {
        this.loadBBDDInvitaciones();
    
        Swal.fire({
          title: "¡Base de Datos Creada Exitosamente!",
          text: "La base de datos y su módulo asociado han sido creados correctamente. Ahora está disponible en el selector de bases de datos.",
          icon: "success"
        });
        return true;
      } else {
        Swal.fire({
          title: "¡Ups! Algo salió mal",
          text: "Hubo un problema al intentar crear la base de datos. Por favor, inténtalo más tarde o contacta al soporte si el problema persiste.",
          icon: "error"
        });
        return false;
      }
    }
    
    async validarBBDD(nombre) {
      const res = <any>await this.invitacionesService.validate_bddd(nombre);
      console.log(res);
    
      if (res.success) {
        return true;
      } else {
        return false;
      }
    }
    
    async guardarSeleccion() {
      console.log('Entrando en guardarSeleccion()');
      console.log('Dealers seleccionados:', this.selectedDealers);
    
      try {
        const res = <any>await this.invitacionesService.update_dealers_modulo_by_id(this.campaign.bbdd, this.selectedDealers);
    
        if (res.success) {
          Swal.fire({
            title: '¡Actualización exitosa!',
            text: 'Los permisos de visualización para los dealers se actualizaron correctamente.',
            icon: 'success',
            confirmButtonText: 'Perfecto'
          });
        } else {
          Swal.fire({
            title: 'Algo salió mal',
            text: res.message || 'No fue posible guardar los cambios. Intenta nuevamente.',
            icon: 'error',
            confirmButtonText: 'Entendido'
          });
        }
    
      } catch (error) {
        console.error('Error al guardar selección:', error);
        Swal.fire({
          title: 'Error inesperado',
          text: 'Ocurrió un problema al conectar con el servidor. Por favor, verifica tu conexión e inténtalo más tarde.',
          icon: 'error',
          confirmButtonText: 'Cerrar'
        });
      }
    }
    
    resetBBDD(){
      this.campaign.bbdd = 0
      this.selectedDealers = [];
      this.dealers = [];
    }
  


}

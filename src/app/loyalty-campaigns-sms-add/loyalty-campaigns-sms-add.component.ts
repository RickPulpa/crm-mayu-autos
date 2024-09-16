import { Component, OnInit } from '@angular/core'
import { AudienceService } from '../shared/services/audience.service'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ModalPreviewTemplateLoyaltySMSComponent } from '../modal-preview-template-loyalty-sms/modal-preview-template-loyalty-sms.component'
import { DomSanitizer } from '@angular/platform-browser';
import { CampaignService } from '../shared/services/campaign.service'
import { EncuestaService } from '../shared/services/encuesta.service'
import { Router } from '@angular/router';

import Swal from 'sweetalert2'
import { validateHeaderValue } from 'http';
@Component({
  selector: 'app-loyalty-campaigns-sms-add',
  templateUrl: './loyalty-campaigns-sms-add.component.html',
  styleUrls: ['./loyalty-campaigns-sms-add.component.scss']
})
export class LoyaltyCampaignsSmsAddComponent implements OnInit {
  prueba: boolean = false; 
  asunto_dinamico: boolean = false; 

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
    asunto_dinamico: 0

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
      name: 'Invitaciones'
    },
    {
      id: 8,
      name: 'Brochure'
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
    this.updateButtonsArray()

  }

  buttonsArray;

  updateButtonsArray(): void {
    if (this.campaign.type === 5) {
      this.buttonsArray = [
        /*
        { text: 'Agregar Modelo de Banner', value: '#MERGE_bienvenida_modelo_banner', class: 'btn-merge' },
        { text: 'Agregar Elección', value: '#MERGE_bienvenida_modelo_eleccion', class: 'btn-merge' },
        { text: 'Agregar Sensing', value: '#MERGE_bienvenida_has_sensing', class: 'btn-merge' },
        { text: 'Agregar Token', value: '#MERGE_token', class: 'btn-merge' },
        { text: 'Agregar Vendedor', value: '#MERGE_bienvenida_vendedor', class: 'btn-merge' },
        { text: 'Agregar Jefe PV', value: '#MERGE_bienvenida_jefepv', class: 'btn-merge' },
        { text: 'Agregar Dealer', value: '#MERGE_bienvenida_dealer', class: 'btn-merge' },
        { text: 'Agregar Link Dinámico', value: '#MERGE_link_dinamico', class: 'btn-merge' }, */

        { text: 'Agregar Link Campaña', value: '#MERGE_LINK', class: 'btn-merge' },

      ];
    } else {
      this.buttonsArray = [
       
        { text: 'Agregar Link Campaña', value: '#MERGE_LINK', class: 'btn-merge' },
        
       

        /*
          { text: 'Agregar Modelo', value: '#MERGE_modelo', class: 'btn-merge' },
          { text: 'Agregar Dealer', value: '#MERGE_dealer_mailing', class: 'btn-merge' },
          { text: 'Agregar Link Dinámico', value: '#MERGE_link_dinamico', class: 'btn-merge' },
          { text: 'ID de Encuesta', value: '#MERGE_id_encuesta', class: 'btn-merge' },
          { text: 'Token', value: '#MERGE_token', class: 'btn-merge' } 
        */
      ];
    }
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
    }
  }

  async loadAudiences() {
    const res = <any>await this.audienceService.get_all_audiences_by_type_disponibles('SMS')
    if (res.success) {
      this.list_of_audiences = res.audiences
    }
  }




  async generate_merges(html) {
    const merges = this.extractMergeVariables(html)
    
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

      if ( this.campaign.asunto_dinamico == 1) {
        this.merges.push({
          'name': "#MERGE_message_dinamico",
          'type': 14,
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

    }
  }

  preSetearValues() {
    if (this.campaign.type == 5) {
      // Cuando es bienvenida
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
          case '#MERGE_LINK':
            this.merges[i].type = 12
            break;
          case '#MERGE_link_dinamico':
            this.merges[i].type = 13
          break;
        }
      }

    } else {
      for (let i = 0; i < this.merges.length; i++) {


        switch (this.merges[i].name) {

          case '#MERGE_nombres':
            this.merges[i].type = 1
            break;
          case '#MERGE_modelo':
            this.merges[i].type = 2
            break;
          case '#MERGE_id_encuesta':
            this.merges[i].type = 4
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
          case '#MERGE_LINK':
            this.merges[i].type = 12
            break;
          case '#MERGE_link_dinamico':
            this.merges[i].type = 13
            break;

        }
      }
    }
    this.pre_validate_merges()
  }

  add_campaign() {
    const res = this.extractMergeVariables(this.htmlContent)
  }
  
  extractMergeVariables(htmlContent: string): string[] {
    const mergeRegex = /#MERGE_\w+/g;
    const matches = htmlContent.match(mergeRegex);
    return matches ? Array.from(new Set(matches)) : [];
  }

  cantidad_audiencia = 0;

  async get_audience(audiencia) {

    this.merges = []
    this.mergeVariables = [];

    if (audiencia.id) {
      const res = <any>await this.audienceService.get_opciones_por_audiencia_sms(audiencia.id)

      if (res.success) {
    
        this.list_of_models = res.res
        this.test_audience = res.persons

        this.cantidad_audiencia = res.cantidad;

        for (let i = 0; i < this.test_audience.length; i++) {
          var new_name
      
          new_name = `${this.test_audience[i].nombres}`
          
          this.test_audience[i].nombres = new_name
        }

        if (this.campaign.asunto_dinamico) {
          this.actualizar_asunto_dinamico(true);
        } else {
          this.actualizar_asunto_dinamico(false);
        }


      }
    }
  }

  async addCampaign() {

    const validate_merges = this.pre_validate_merges(true)




    if (!this.campaign.name) {
      Swal.fire('Debe escribir el nombre de la campaña', '', 'error')
      return 0
    }


    if (!this.campaign.audience_id) {
      Swal.fire('Debe seleccionar la audiencia', '', 'error')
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

    if (this.campaign.asunto_dinamico == 1) {
        if (!this.campo_dinamico_validation) {
          Swal.fire('Complete todos los mensajes por modelo ', '', 'error')
          return 0
        }
    } else {
      if (!this.htmlContent) {
        Swal.fire('Ingrese un mensaje a enviar', '', 'error')
        return 0
      }
    }
    


    if (validate_merges) {
      // Swal.fire('Success - Debería grabar', '', 'success')

      Swal.fire({
        title: "¿Estás seguro?",
        html: `Vas a generar la campaña y enviar mensajes a ` + this.cantidad_audiencia + ' persona(s)' ,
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

  onPruebaChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;

    if (inputElement) {
      this.campaign.prueba = 1;
    } else {
      this.campaign.prueba = 0;
    }

  }

  async mandar_campaign() {

    this.campaign.template = this.htmlContent;
    const res = <any>await this.campaignService.makeCampaignSMS({
      campaign: this.campaign,
      merges: this.merges
    })

    if (res.success) {
      Swal.fire(res.message, '', 'success')
      this.resetFields()
      this.router.navigate(['loyalty-comunication/campaigns/from-SMS']);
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
      asunto_dinamico: 0

    }
    this.merges = []
    this.person_selected = null
    this.type_discriminacion_merges = []
    this.list_of_models = []
    this.list_of_audiences = []
  }

  actualizar_tipo_envio(){
    this.actualizar_textarea();
    this.pre_validate_merges();
    this.actualizar_mensajes_dinamicos();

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

            this.merges[i].items[j].contenido = this.merges[i].items[j].nombre.modelo;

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

        this.merges[i].validate = true
      }  else if (this.merges[i].type == 12) {
        this.merges[i].validate = true
      }  else {
        // El resto
        this.merges[i].validate = true
      }
    }


    return true
  }

  select_person(person) {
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

  html_to_send: string = '';
  characterCountPreview;

  ver_preview() {

    if (this.person_selected !== null) {
      var person = {}
      for (let i = 0; i < this.test_audience.length; i++) {
        const persona = this.test_audience[i];
        if (persona.id === this.person_selected) {
          person = persona
          break
        }
      }

      const texto =  this.changePreview(person);
       this.html_to_send = this.sanitizeText(texto); 
       this.characterCountPreview = this.html_to_send.length;

    } else {
      Swal.fire('Debe elegir una persona para generar el preview del mailing', '', 'error')
    }
  }

  modelAsuntoValues: string[] = [];
  modelCantidades: string[] = [];
  campo_dinamico_validation: boolean = true;

  addWordVariable(modelo: string, event: Event, word: string): void {

      if(!this.modelAsuntoValues[modelo]){
        this.modelAsuntoValues[modelo] = '';
      }

      var variable =this.modelAsuntoValues[modelo] + ' ' + word;

      
      this.updateModelValues(modelo, variable);
  }
  
  onModelInputChange(modelo: string, event: Event, index: number): void {

      const inputElement = event.target as HTMLInputElement;
      var value = inputElement.value;

      this.updateModelValues(modelo, value);
  }
  
  updateModelValues(modelo: string, value: string): void {

      const sanitizedValue = this.sanitizeText(value);
      const cantidad = this.excludeMergeVariables(sanitizedValue);
      
      this.modelCantidades[modelo] = cantidad.length;
      this.modelAsuntoValues[modelo] = sanitizedValue;
      
      this.actualizar_mensajes_dinamicos();
  }
  
  actualizar_mensajes_dinamicos() {
    
    var contenido_tatal = "";
    var contenidosArray = [];

    // Iterar sobre todos los modelos en this.modelAsuntoValues
    Object.keys(this.modelAsuntoValues).forEach(modelo => {

        this.merges.forEach(merge => {

            if (merge.name === "#MERGE_message_dinamico") {
                merge.items.forEach(item => {
                    
                    // Verificar si el nombre del item coincide con el modelo actual
                    if (item.nombre.modelo == modelo) {
                        item.contenido = this.modelAsuntoValues[modelo]; // Asignar el valor correspondiente del modelo
                    }

                    // Agregar el contenido al array
                    contenidosArray.push(item.contenido);
                });
            }
        });
    });

    contenido_tatal = contenidosArray.join(' ');
    this.generate_merges(contenido_tatal);

    // Validar si todos los items de merges tienen contenido
    this.merges.forEach(merge => {

        if (merge.name === "#MERGE_message_dinamico") {
            merge.items.forEach(item => {
                // Actualizar contenido para cada modelo encontrado
                if (this.modelAsuntoValues[item.nombre.modelo]) {
                    item.contenido = this.modelAsuntoValues[item.nombre.modelo]; 
                }
            });

            // Validar si todos tienen contenido
            const allHaveContent = merge.items.every(item => item.contenido !== null && item.contenido.trim() !== '');
            this.campo_dinamico_validation = allHaveContent;
        }
    });

    console.log(this.merges);
    console.log(this.modelAsuntoValues);
}





  onAsuntoDinamicoChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.actualizar_asunto_dinamico(inputElement.checked);

  }

  actualizar_asunto_dinamico(check) {

    if (check) {

        this.merges = this.merges.filter(merge => merge.name !== "#MERGE_message_dinamico");

        this.campaign.asunto_dinamico = 1;
        this.htmlContent = "#MERGE_message_dinamico";

        if (this.campaign.asunto_dinamico === 1) {
            this.merges.push({
                'name': "#MERGE_message_dinamico",
                'type': 14,
                'subtype': 1,
                'validate': false,
                'items': []
            });
        }

        const mergeIndex = this.merges.findIndex(merge => merge.name === "#MERGE_message_dinamico");

        if (mergeIndex !== -1 && this.list_of_models) {
            for (let j = 0; j < this.list_of_models.length; j++) {
                const modelo_to_add = {
                    nombre: this.list_of_models[j],
                    contenido: null,
                    show: true
                };
                this.merges[mergeIndex].items.push(modelo_to_add);
            }
        }

        this.campo_dinamico_validation = false;
        this.modelAsuntoValues  = [];


    } else {

        this.campaign.asunto_dinamico = 0;
        this.htmlContent = "";

        const mergeIndex = this.merges.findIndex(merge => merge.name === "#MERGE_message_dinamico");
        if (mergeIndex !== -1) {
            this.merges.splice(mergeIndex, 1);
        }

        this.campo_dinamico_validation = true;
        this.modelAsuntoValues  = [];

    }

}

  

  changePreview(person) {
    this.template_preview = this.htmlContent;

    for (let i = 0; i < this.merges.length; i++) {
      switch (this.merges[i].type) {
        case 1:
          // NOMBRE
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.nombres)
          break
        case 2:
          // MODELO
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
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.oken)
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
       
          case 4:
            this.template_preview = this.template_preview.replace(this.merges[i].name, this.campaign.encuesta_id)
            break;
          case 12:

              var enlace = "https://autos.honda.com.pe/";

              switch (this.campaign.type) {
                case 3:
                  if (this.campaign.encuesta_id) {
                    enlace = "https://autos.honda.com.pe/encuesta/"+this.campaign.encuesta_id+"/"+person.token+"/";
                  }
                break;
                case 1:
                  enlace = "https://autos.honda.com.pe/sms/?sms_param="+person.token;
                break;
                case 2:
                  enlace = "https://autos.honda.com.pe/recompra-honda/?sms_param="+person.token;
                break;
                case 8:
                  enlace = "https://autos.honda.com.pe/sms/?sms_param="+person.token;
                break;
              }
              
            this.template_preview = this.template_preview.replace(this.merges[i].name, enlace)
          break;
          case 13: 

            var link = "";
            if (this.merges[i].link) {
              link = this.merges[i].link;
            }

            this.template_preview = this.template_preview.replace(this.merges[i].name, link)


          break;

          case 14: 

            var contenido = this.getMergeValueFromPersona(person, this.merges[i], false)
            this.template_preview = this.template_preview.replace(this.merges[i].name, contenido)
            this.template_preview = this.changePreview_dinamico_message(person, this.template_preview );
           


          break;
      }
    }


    return this.template_preview

  }

  changePreview_dinamico_message(person, message) {
    this.template_preview = message;

    for (let i = 0; i < this.merges.length; i++) {
      switch (this.merges[i].type) {
        case 1:
          // NOMBRE
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.nombres)
          break
        case 2:
          // MODELO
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
          this.template_preview = this.template_preview.replace(this.merges[i].name, person.oken)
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
       
          case 4:
            this.template_preview = this.template_preview.replace(this.merges[i].name, this.campaign.encuesta_id)
            break;
          case 12:

              var enlace = "https://autos.honda.com.pe/";

              switch (this.campaign.type) {
                case 3:
                  if (this.campaign.encuesta_id) {
                    enlace = "https://autos.honda.com.pe/encuesta/"+this.campaign.encuesta_id+"/"+person.token+"/";
                  }
                break;
                case 1:
                  enlace = "https://autos.honda.com.pe/sms/?sms_param="+person.token;
                break;
                case 2:
                  enlace = "https://autos.honda.com.pe/recompra-honda/?sms_param="+person.token;
                break;
                case 8:
                  enlace = "https://autos.honda.com.pe/sms/?sms_param="+person.token;
                break;
              }
              
            this.template_preview = this.template_preview.replace(this.merges[i].name, enlace)
          break;
          case 13: 

            var link = "";
            if (this.merges[i].link) {
              link = this.merges[i].link;
            }

            this.template_preview = this.template_preview.replace(this.merges[i].name, link)


          break;

          case 14: 

            var contenido = this.getMergeValueFromPersona(person, this.merges[i], false)
            this.template_preview = this.template_preview.replace(this.merges[i].name, contenido)
           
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


  highlightedText: string = '';
  htmlContent: string | null = '';
  mergeVariables: string[] = [];
  is_loading = false;
  characterCount: number = 0;
  
  actualizar_textarea(): void {

    if (this.htmlContent === null) {
      this.htmlContent = '';
    }
    
    const sanitizedText = this.sanitizeText(this.htmlContent);

    const textWithoutMergeVariables = this.excludeMergeVariables(sanitizedText);
  
    this.characterCount = textWithoutMergeVariables.length;
    this.mergeVariables = this.extractMergeVariables(sanitizedText);
    this.htmlContent = sanitizedText;  // Actualiza el contenido con el texto saneado

    this.generate_merges(this.htmlContent);
  }
  
  // Añadir palabra y actualizar textarea



  addWord(word: string ): void {
    this.htmlContent = (this.htmlContent ? this.htmlContent + ' ' : '') + word;
    this.actualizar_textarea();
  }


  
  // Manejar entrada del usuario y actualizar textarea
  handleInput(event: Event): void {
    const inputElement = event.target as HTMLTextAreaElement;
    this.htmlContent = inputElement.value;
    this.actualizar_textarea();
  }
  
  // Excluir variables de fusión del texto
  excludeMergeVariables(text: string): string {
    if(text){
      return text.replace(/#MERGE_\w+/g, '');
    } else {
      return text;
    }
  }
  
  // Sanear texto eliminando acentos y caracteres especiales
  sanitizeText(text: string): string {
    if(text){
      return text.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Eliminar acentos y diacríticos
      .replace(/[ñÑ]/g, ''); // Eliminar 'ñ' y 'Ñ'
    } else {
      return text;
    }
   
  }

  

  




}

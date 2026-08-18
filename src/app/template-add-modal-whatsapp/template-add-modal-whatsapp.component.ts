import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TemplateService } from '../shared/services/template.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-template-add-modal-whatsapp',
  templateUrl: './template-add-modal-whatsapp.component.html',
  styleUrls: ['./template-add-modal-whatsapp.component.scss']
})
export class TemplateAddModalWhatsappComponent implements OnInit {

  is_loading = false;

  enableImage = false;
  enableButton = false;

  buttonText = '';
  buttonFullUrl = '';
  buttonBaseUrl = '';
  fullParam = ''; // Cambiado de buttonParam a fullParam
  paramKey = ''; // Solo la clave del parámetro (ej: "wts_param")
  paramValue = ''; // Solo el valor del parámetro (ej: "#MERGE_token")

  htmlContent: string = '';

  mergeVariables: string[] = [];
  mergeVariablesButton: string[] = [];

  allMergesArray: string[] = [];

  template = {
    name: '',
    es_dinamica: true,
    image: '',
    html: '',
    contentSid: ''
  };

  constructor(
    private templateService: TemplateService,
    private activeModal: NgbActiveModal
  ) {}

  ngOnInit(): void {}

  /** TEXTO */
  highlightWords(text: string) {
    this.htmlContent = text;
    this.mergeVariables = this.extractMergeVariables(text);
    this.updateAllMerges();
  }

  /** BOTÓN - Divide la URL y extrae el parámetro completo */
  onButtonUrlChange(value: string) {
    this.buttonFullUrl = value;
    
    // Resetear valores
    this.buttonBaseUrl = '';
    this.fullParam = '';
    this.paramKey = '';
    this.paramValue = '';
    
    if (value) {
      // Buscar el signo ? para separar parámetros
      const questionMarkIndex = value.indexOf('?');
      
      if (questionMarkIndex !== -1) {
        // Separar URL base y parámetros
        this.buttonBaseUrl = value.substring(0, questionMarkIndex);
        this.fullParam = value.substring(questionMarkIndex); // Incluye el ? y todo lo que sigue
        
        // Extraer clave y valor del primer parámetro
        const paramsPart = value.substring(questionMarkIndex + 1);
        const firstParamMatch = paramsPart.match(/([^=&]+)=([^&]*)/);
        
        if (firstParamMatch) {
          this.paramKey = firstParamMatch[1];
          this.paramValue = firstParamMatch[2];
          
          // Extraer merges del valor del parámetro
          this.mergeVariablesButton = this.extractMergeVariables(this.paramValue);
        }
      } else {
        // Si no hay parámetros, toda la URL es la base
        this.buttonBaseUrl = value;
      }
      
      this.updateAllMerges();
    }
  }

  /** ACUMULAR MERGES - Incluye parámetro completo como merge separado */
  updateAllMerges() {
    const allMerges = new Set<string>();
    
    // Agregar merges del texto principal
    this.mergeVariables.forEach(merge => allMerges.add(merge));
    
    // Agregar merges del botón
    if (this.enableButton) {
      this.mergeVariablesButton.forEach(merge => allMerges.add(merge));
      
      // Si hay parámetro completo, agregarlo como merge adicional
      if (this.fullParam) {
        // Crear el merge para el parámetro completo
        const paramMerge = this.createParamMerge();
        if (paramMerge) {
          allMerges.add(paramMerge);
        }
      }
    }
    
    this.allMergesArray = Array.from(allMerges);
  }

  /** Crear merge para el parámetro completo */
  private createParamMerge(): string | null {
    if (!this.fullParam) return null;
    
    // Si el valor del parámetro ya es un merge, mantenerlo
    if (this.paramValue && this.paramValue.startsWith('#MERGE_')) {
      return this.fullParam; // Ej: "?wts_param=#MERGE_token"
    }
    
    // Si el valor no es un merge, convertirlo
    if (this.paramValue) {
      // Para valores no-merges, crear un merge especial
      return `?${this.paramKey}=#MERGE_${this.paramValue}`;
    }
    
    return this.fullParam;
  }

  /** SUBMIT - Enviar datos al backend */
  async onSubmit() {
    if (!this.template.name) {
      Swal.fire('Ingrese un nombre para la Plantilla', '', 'error');
      return;
    }

    if (!this.htmlContent) {
      Swal.fire('Ingrese un texto para la Plantilla', '', 'error');
      return;
    }

    if (!this.template.contentSid) {
      Swal.fire(
        'Debe ingresar el Content SID aprobado de Twilio',
        'El SID es importante porque si no no se enviará',
        'error'
      );
      return;
    }

    this.is_loading = true;
    this.template.html = this.htmlContent;

    // Preparar merges para Twilio
    const mergesPayload: { [key: number]: string } = {};
    let index = 1;
    
    // Primero los merges del texto
    this.mergeVariables.forEach(merge => {
      mergesPayload[index] = merge;
      index++;
    });
    
    // Luego los merges del botón (sin incluir el parámetro completo todavía)
    this.mergeVariablesButton.forEach(merge => {
      if (!Object.values(mergesPayload).includes(merge)) {
        mergesPayload[index] = merge;
        index++;
      }
    });
    
    // Finalmente el parámetro completo como merge especial
    if (this.fullParam) {
      const paramMerge = this.createParamMerge();
      if (paramMerge && !Object.values(mergesPayload).includes(paramMerge)) {
        mergesPayload[index] = paramMerge;
      }
    }

    const payload = {
      ...this.template,
      image: this.enableImage ? this.template.image : null,
      button: this.enableButton
        ? {
            text: this.buttonText,
            url: this.buttonBaseUrl, // Solo la URL base
            fullUrl: this.buttonFullUrl, // URL completa
            param: this.fullParam, // Parámetro completo
            paramKey: this.paramKey,
            paramValue: this.paramValue
          }
        : null,
      merges: mergesPayload
    };

    try {
      const res: any = await this.templateService.insertTemplateWhatsapp(payload);

      if (res.success) {
        Swal.fire(res.message, '', 'success');
        this.activeModal.close({ success: true });
      } else {
        Swal.fire(res.message, '', 'error');
      }
    } catch (error) {
      Swal.fire('Error al guardar la plantilla', '', 'error');
    } finally {
      this.is_loading = false;
    }
  }

  onCancel() {
    this.activeModal.dismiss('cancel');
  }

  /** EXTRAER MERGES DEL TEXTO */
  extractMergeVariables(text: string): string[] {
    const regex = /#MERGE_\w+/g;
    const matches = text.match(regex);
    return matches ? Array.from(new Set(matches)) : [];
  }

  /** PREVIEW TWILIO - Muestra cómo se verán los merges */
  getTwilioMergePreview(): string {
    const result: any = {};
    let index = 1;
    
    // Agregar merges del texto
    this.mergeVariables.forEach(merge => {
      result[index] = merge;
      index++;
    });
    
    // Agregar merges del botón (valor del parámetro)
    this.mergeVariablesButton.forEach(merge => {
      if (!Object.values(result).includes(merge)) {
        result[index] = merge;
        index++;
      }
    });
    
    // Agregar el parámetro completo como último merge
    if (this.fullParam) {
      const paramMerge = this.createParamMerge();
      if (paramMerge && !Object.values(result).includes(paramMerge)) {
        result[index] = paramMerge;
      }
    }
    
    return JSON.stringify(result, null, 2);
  }
}
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../../environments/environment';
import { Subscription, lastValueFrom } from 'rxjs';
import { HttpClient } from "@angular/common/http";

import { ActivatedRoute, Router } from '@angular/router';


import { ModalProgramarLLamadaSemiNuevoComponent } from '../modal-programar-llamada-semi-nuevo/modal-programar-llamada-semi-nuevo.component';

@Component({
  selector: 'app-modal-llamada',
  templateUrl: './modal-llamada.component.html',
  styleUrls: ['./modal-llamada.component.scss']
})
export class ModalLlamadaComponent implements OnInit {

  constructor(public activeModal: NgbActiveModal,    private http: HttpClient,    private modalService: NgbModal,    public router: Router,


    ) {}

  @Input() private medio?: string;

  string_medio?: string;
  string_button_texto?: string;
  string_comentario?: string;
  string_agendar?: string;

  @Input() private lead_id
  @Input() private jwt
  @Input() private celular
  @Input() private nombres

  @Input() private tienda_id
  @Input() private modelo;
    cancelar_llamada;

  celular_lead: string 
  nombre_lead: string 

  resumenLlamada: string = '';
  comunicacion: string = '';
  modeloData;
  async ngOnInit() {


    
    const data = new FormData()

      this.celular_lead = this.celular
      this.modeloData = this.modelo;
      this.nombre_lead = this.nombres;

      this.string_medio = this.medio

      var medio_comunication = "Call";

      if (this.medio == "message") {
          this.string_medio = "Mensaje";
          this.string_button_texto = "Registrar Mensaje";
          this.string_comentario = "Resumen de llamada/mensaje";
          medio_comunication = "Mensaje";
          this.cancelar_llamada = "Cancelar";

      } else {
          this.string_medio = "Llamada";
          this.string_button_texto = "Registrar Llamada";
          this.string_comentario = "Resumen de llamada/mensaje";
          medio_comunication = "Call";
          this.cancelar_llamada = "Cliente no contestó";

      }

      data.append('lead_id', this.lead_id)
      data.append('jwt', this.jwt)
      data.append('medio', medio_comunication)


    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/insert_comunicacion_call_by_lead_id`, data))


    if (response.success = "true") {
      this.comunicacion = response.comunicacion;
    }




  }


    async programar_llamada() {
    const dialogRef = this.modalService.open(ModalProgramarLLamadaSemiNuevoComponent,
      {
        size: 'xl'
      })
    dialogRef.componentInstance.lead_id = this.lead_id
    dialogRef.componentInstance.jwt = this.jwt
    dialogRef.componentInstance.tienda_id = this.tienda_id

    dialogRef.result.then((data) => {
      if (data.success) {
        const lead_id__selected = data.lead_id
        this.redireccionarConNuevoId(lead_id__selected)
      }
    })


  }



redireccionarConNuevoId(nuevoId = '') {
    const nuevaUrl = `/leads/tienda/13/${nuevoId}`;
    this.router.navigateByUrl(nuevaUrl);
    this.lead_id = nuevoId
}



  async guardarLlamada(contesto) {


      const data = new FormData()

      data.append('lead_id', this.lead_id)
      data.append('jwt', this.jwt)
      data.append('contesto', contesto)

      data.append('comunicacion', this.comunicacion)
      data.append('resumenLlamada', this.resumenLlamada)

      const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/update_comunicacion_call_by_lead_id`, data))

      if(response.success){
        this.activeModal.close();
      }
     
    
}

}

import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../../../environments/environment';
import { Subscription, lastValueFrom } from 'rxjs';
import { HttpClient } from "@angular/common/http";

import { ActivatedRoute, Router } from '@angular/router';


import { ModalProgramarLlamadaComponent } from '../../modal-programar-llamada/modal-programar-llamada.component';

@Component({
  selector: 'app-modal-llamada-lead',
  templateUrl: './modal-llamada-lead.component.html',
  styleUrls: ['./modal-llamada-lead.component.scss']
})
export class ModalLlamadaLeadComponent implements OnInit {

  constructor(public activeModal: NgbActiveModal,    private http: HttpClient,    private modalService: NgbModal,    public router: Router,


    ) {}

  @Input() private lead_id
  @Input() private jwt
  @Input() private celular
  @Input() private nombres

  @Input() private tienda_id
  @Input() private modelo;

  celular_lead: string 
  nombre_lead: string 

  resumenLlamada: string = '';
  comunicacion: string = '';
  modeloData;
  async ngOnInit() {

    const data = new FormData()

    data.append('lead_id', this.lead_id)
    data.append('jwt', this.jwt)

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/insert_comunicacion_call_by_lead_id`, data))


    if (response.success = "true") {
      this.comunicacion = response.comunicacion;
    }


    this.celular_lead = this.celular;
    this.modeloData = this.modelo;
    this.nombre_lead = this.nombres;

  }

    async programar_llamada() {
    const dialogRef = this.modalService.open(ModalProgramarLlamadaComponent,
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



  async redireccionarConNuevoId(nuevoId = '') {

    const data = new FormData()

    data.append('lead_id', nuevoId)
    data.append('jwt', this.jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_dealer_id`, data))


    if (response.success) {
      const nuevaUrl = `/leads/tienda/${response.concesionario_id}/${nuevoId}`;
      this.router.navigateByUrl(nuevaUrl);
      this.lead_id = nuevoId
    }
   
  }



  async guardarLlamada(contesto) {


      const data = new FormData()

      data.append('lead_id', this.lead_id)
      data.append('jwt', this.jwt)
      data.append('contesto', contesto)

      data.append('comunicacion', this.comunicacion)
      data.append('resumenLlamada', this.resumenLlamada)

      const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/update_comunicacion_call_by_lead_id`, data))

      if(response.success){
        this.activeModal.close();
      }
     
    
}

}

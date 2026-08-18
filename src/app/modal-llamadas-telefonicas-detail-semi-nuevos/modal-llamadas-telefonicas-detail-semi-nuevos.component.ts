import { Input, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Subscription, lastValueFrom, timer } from 'rxjs';
import { HttpClient } from "@angular/common/http";
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-modal-llamadas-telefonicas-detail-semi-nuevos',
  templateUrl: './modal-llamadas-telefonicas-detail-semi-nuevos.component.html',
  styleUrls: ['./modal-llamadas-telefonicas-detail-semi-nuevos.component.scss']
})
export class ModalLlamadasTelefonicasDetailSemiNuevosComponent implements OnInit {

  @Input() private comunicacion_id
  @Input() private jwt


  comunicacion: any = {
    'attachment' : ''
  }
  

  constructor(
    private http: HttpClient
  ) { }

  async ngOnInit() {
    const data = new FormData()
    data.append('comunicacion_id', this.comunicacion_id)
    data.append('jwt', JSON.parse(localStorage.user).jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/get_info_call_by_comunicacion_id`, data))
    if(response.success){
      this.comunicacion = response.comunicaciones
      console.log(this.comunicacion)
    }
  }

}
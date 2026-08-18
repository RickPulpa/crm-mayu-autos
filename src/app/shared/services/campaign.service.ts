import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { lastValueFrom } from 'rxjs'
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})

export class CampaignService {

    constructor(private http: HttpClient) { }

    async actualizarCantidad(modelo_id, modelo_cantidad, fecha, tipo) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('modelo_id', modelo_id)
        data.append('modelo_cantidad', modelo_cantidad)
        data.append('fecha', fecha)
        data.append('tipo', tipo)

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/insert_proyectado_mes`, data))
        return response
    }

    async campaign_service_init_general(type) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt);
        data.append('type', type)

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_payload_init_general`, data))
        return response
      }

    async insert_saldo_mes(saldo, mes, type) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('saldo', saldo)
        data.append('mes', mes)
        data.append('type', type)
        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/insert_saldo_mes`, data))
        return response
    }

      async campaign_service_saldo_email() {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_saldo_email`, data))
        return response
    }

    async campaign_service_saldo_by_filter(filtros, type) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('filtros', JSON.stringify(filtros));
        data.append('type', type)

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_saldo_campaign`, data))
        return response
    }

    // WhatsApp
    
    async campaign_service_gasto_whatsapp(filtros) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('filtros', JSON.stringify(filtros));

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_gasto_whatsapp`, data))
        return response
    } //



    

    async campaign_service_saldo_whatsapp() {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_saldo_whatsapp`, data))
        return response
    }

    async get_all_campaign() {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_all_campaigns`, data));
        return response
    }

    async get_campaign_filter(filtros, type) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('filtros', JSON.stringify(filtros));
        data.append('type', type);

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_campaigns_by_filter`, data));
        return response
    }

  

    async makeCampaign(campaign_data) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('data', JSON.stringify(campaign_data))
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/makeCampaign`, data));
        return response
    }

    async makeCampaignWhatsapp(campaign_data) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('data', JSON.stringify(campaign_data))
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/makeCampaignWhatsapp`, data));
        return response
    }

    async makeCampaignSMS(campaign_data) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('data', JSON.stringify(campaign_data))
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/makeCampaignSMS`, data));
        return response
    }

    // SMS

    async tag_sms(tag) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('tag', tag);

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/validar_tag_sms`, data))
        return response
    }

    async desactivarCampaign(campaign_id, status, type) {

        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('campaign_id', campaign_id);
        data.append('status', status);

        data.append('type', type);

        const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/desactivar_campaign`, data));
        return response
    }


}

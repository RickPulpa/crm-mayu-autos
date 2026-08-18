import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { lastValueFrom } from 'rxjs'
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})


export class LeadsService {

  private list_of_campus
  constructor(private http: HttpClient) { }

  async lead_service_init(campus_id: Number) {

    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('campus_id', `${campus_id}`)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_payload_init`, data))
    return response
  }


  async lead_service_init_general() {

    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_payload_init_general`, data))
    return response
  }

  async make_filter(filters: any) {
    const data = new FormData()
    filters.jwt = JSON.parse(localStorage.getItem("user")).jwt
    data.append('user_type_id', JSON.parse(localStorage.getItem("user")).user_type_id)

    data.append('data', JSON.stringify(filters))
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_leads_test_general`, data))
    return response
  }

  async make_filter_for_audience(filters: any, audiencia_type:string) {
    const data = new FormData()
    filters.jwt = JSON.parse(localStorage.getItem("user")).jwt
    data.append('data', JSON.stringify(filters))
    data.append('type', audiencia_type )

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Audience/get_leads_test_general`, data))
    return response
  }

}

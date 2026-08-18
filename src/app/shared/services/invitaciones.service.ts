import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { lastValueFrom } from 'rxjs'
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class InvitacionesService {

  constructor(private http: HttpClient) { }


  async get_dealers_bbdd_invitaciones(id_bbdd) {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('id_bbdd',id_bbdd)

    const response = await lastValueFrom(this.http.post(`${environment.url_api}BBDD_API/get_dealers_bbdd_invitaciones`, data));
    return response
}
  async get_bbdd_invitaciones() {
      const data = new FormData()
      data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
      const response = await lastValueFrom(this.http.post(`${environment.url_api}BBDD_API/get_bbdd_invitaciones`, data));
      return response
  }

  async validate_bddd(nombre) {
      const data = new FormData()
      data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
      data.append('nombre', nombre)

      const response = await lastValueFrom(this.http.post(`${environment.url_api}BBDD_API/validar_bbdd_invitaciones`, data));
      return response
  }

  async insert_bbdd_invitacion(nombre) {
      const data = new FormData()
      data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
      data.append('nombre', nombre)

      const response = await lastValueFrom(this.http.post(`${environment.url_api}BBDD_API/insert_bbdd_invitaciones`, data));
      return response
  }

  async update_dealers_modulo_by_id(id, dealers) {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('id', id)
  data.append('dealers', JSON.stringify(dealers));

    const response = await lastValueFrom(this.http.post(`${environment.url_api}BBDD_API/update_dealers_modulo`, data));
    return response
  }
}

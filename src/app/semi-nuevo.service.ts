import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { lastValueFrom } from 'rxjs'
import { environment } from '../environments/environment';
const Swal = require('sweetalert2')

@Injectable({
  providedIn: 'root'
})
export class SemiNuevoService {

  constructor(private http: HttpClient, public router: Router) { 
    
  }

  async get_product_by_id(id, tienda_selected) {

    const jwt = JSON.parse(localStorage.user).jwt;

    const data = new FormData()
    data.append('jwt', jwt)
    data.append('product_id', id)
    data.append('tienda_selected', tienda_selected)

    // data.append('tienda_selected', tienda_selected)

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_product_id_detail`, data))
    return response;
  }

  async get_combo_by_id( id) {

    const jwt = JSON.parse(localStorage.user).jwt;
    const tienda_selected = JSON.parse(localStorage.tienda_selected);

    const data = new FormData()
    data.append('jwt', jwt)
    data.append('product_id', id)
    data.append('tienda_selected', tienda_selected)

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_combo_id_detail`, data))
    return response
  }

  async get_valores_atributos_by_id(id) {

    const jwt = JSON.parse(localStorage.user).jwt;

    const data = new FormData()
    data.append('jwt', jwt)
    data.append('atributo_id', id)

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_opciones_by_atributo_id`, data))
    return response;
  }


  async get_products_extras() {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)

  
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_product_extras`, data));
    return response
  }

  async get_products_filter(filtros) {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('filtros', JSON.stringify(filtros));
  
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_products_by_filter`, data));
    return response
  }

  async get_products_filter_by_category(categoryID, filtros) {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('filtros', JSON.stringify(filtros));
    data.append('categoryID', categoryID);

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_products_category_by_filter`, data));
    return response
  }


  async get_combos_filter(filtros) {
    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('filtros', JSON.stringify(filtros));
  
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_combos_by_filter`, data));
    return response
  }


  async lead_service_init(campus_id: Number) {

    const data = new FormData()
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
    data.append('campus_id', `${campus_id}`)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/get_payload_init`, data))
    return response
  }

  async lead_service_init_general(jwt) {

    console.log(jwt);
    const data = new FormData()
    data.append('jwt', jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_payload_init_general`, data))
    return response
  }

   async lead_logica_goteo_by_dealer(jwt, dealer_id) {

    console.log(jwt);
    const data = new FormData()
    data.append('jwt', jwt)
    data.append('dealer_id', dealer_id)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/get_payload_goteo`, data))
    return response
  }


  async guardar_logica_goteo(jwt, dealer_id, payload) {
    
    const data = new FormData()
    data.append('jwt', jwt)
    data.append('dealer_id', dealer_id)
    data.append('payload', JSON.stringify(payload))
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/guardar_logica_goteo`, data))
    return response
  }




  async generateProduct(data) {
  
    // const tienda_selected = JSON.parse(localStorage.tienda_selected);
    // data.append('tienda_selected', tienda_selected)

    const response = await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/generate_product`, data));

    return response
  }

  async generateCombo(data) {
    const tienda_selected = JSON.parse(localStorage.tienda_selected);
    data.append('tienda_selected', tienda_selected)
    const response = await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/generate_combo`, data));

    return response
  }

  async editProduct(data) {
    
    const response = await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/edit_product`, data));

    return response
  }

  async editCombo(data) {
    
    const response = await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/edit_combo`, data));

    return response
  }

  async eliminar_product( encuesta_id: any) {
    const data = new FormData()
    data.append('id', encuesta_id)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/EliminarProduct`, data))
    return response
  }
  
  async eliminar_products_seleccionados( select: any) {
    const data = new FormData()
    data.append('seleccionados', JSON.stringify(select));
  
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/EliminarProductstSeleccionados`, data))
    return response
  }
  

  async eliminar_combo( encuesta_id: any) {
    const data = new FormData()
    data.append('id', encuesta_id)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/EliminarCombo`, data))
    return response
  }
  
  async eliminar_combos_seleccionados( select: any) {
    const data = new FormData()
    data.append('seleccionados', JSON.stringify(select));
  
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}Semi_Nuevos/EliminarCombosSeleccionados`, data))
    return response
  }


  async eliminar_lead( lead_id: any) {
    const data = new FormData()
    const jwt = JSON.parse(localStorage.user).jwt;

    data.append('id', lead_id)
    data.append('jwt', jwt)
    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPISemiNuevo/EliminarLead`, data))
    return response
  }
  

importarVehiculosDesdeExcel(datos: any): Promise<any> {
    const formData = new FormData();
    formData.append('send_data', JSON.stringify(datos));
    
    return this.http.post(`${environment.url_api}Semi_Nuevos/generar_vehiculos_desde_excel`, formData)
        .toPromise()
        .then((response: any) => response)
        .catch(error => {
            throw error;
        });
}


async actualizarEstadoMasivo(ids: number[], estado: number) {

  const jwt = JSON.parse(localStorage.user).jwt;

  const data = new FormData();
  data.append('jwt', jwt);
  data.append('ids', JSON.stringify(ids));
  data.append('active', estado.toString());

  const response = await lastValueFrom(
    this.http.post(
      `${environment.url_api}Semi_Nuevos/actualizar_estado_masivo`,
      data
    )
  );

  return response;
}

}

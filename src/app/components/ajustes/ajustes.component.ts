import { Component, OnInit } from '@angular/core';
import { Subscription, lastValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HttpClient } from "@angular/common/http";

@Component({
  selector: 'app-ajustes',
  templateUrl: './ajustes.component.html',
  styleUrls: ['./ajustes.component.scss']
})
export class AjustesComponent implements OnInit {

  

  settings_edit = {
    emailStatus: false,     // Estado inicial para comunicaciones por Email
    callStatus: false,     // Estado inicial para comunicaciones por Llamada
    whatsappStatus: false   // Estado inicial para comunicaciones por WhatsApp
  };

  constructor(private http: HttpClient,
  ) {}

  async ngOnInit() {
    const data = new FormData();
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt);
  
    try {
      const response: any = await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/get_setting_general`, data));
  
      console.log(response);
  
      if (response.success) {
        // Mapeo de los datos recibidos a settings_edit
        response.data.forEach(setting => {

          console.log(this.settings_edit.hasOwnProperty(setting.media));
          if (this.settings_edit.hasOwnProperty(setting.media)) {
            this.settings_edit[setting.media] = setting.active == "1"; // Convertir "1" en true y "0" en false
          }
        });
      }
    } catch (error) {
      console.error("Error al obtener los datos:", error);
    }
  }


  async actualizar() {
    const data = new FormData()
    data.append('settings_edit', JSON.stringify(this.settings_edit))
    data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt);

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}LeadAPI/update_setting_general`, data))
    return response;
  }
  

  // Método opcional para manejar cambios en los switches
  toggleCommunication() {
    this.actualizar();
  }

}

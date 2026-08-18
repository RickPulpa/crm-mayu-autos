import { Component, OnInit } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { environment } from '../../environments/environment';

interface Tienda {
  id: number;
  region: string;
  name_sn: string;
}

@Component({
  selector: 'app-tiendas-modelos-semi-nuevos',
  templateUrl: './tiendas-modelos-semi-nuevos.component.html',
  styleUrls: ['./tiendas-modelos-semi-nuevos.component.scss']
})
export class TiendasModelosSemiNuevosComponent implements OnInit {

  tiendas: Tienda[] = [];
  tienda_selected: number | null = null;
  user_type_id: number | null = null;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  pickTienda(id: number): void {
    this.tienda_selected = id;
    this.router.navigate(['/modelos-semi-nuevos', id]);
  }

  async ngOnInit(): Promise<void> {
    try {
      const userRaw = localStorage.getItem("user");
      if (!userRaw) {
        console.warn("No hay usuario en localStorage");
        return;
      }

      const user = JSON.parse(userRaw);
      this.user_type_id = user.user_type_id;

      const data = new FormData();
      data.append('jwt', user.jwt);
      data.append('user_type_id', user.user_type_id);

      const response: any = await lastValueFrom(
        this.http.post(`${environment.url_api}ClientAPI/get_campus_assigned_by_user_id`, data)
      );

      if (response?.success && Array.isArray(response.campus)) {
        this.tiendas = response.campus;
      } else {
        console.warn("Respuesta sin campus:", response);
      }

    } catch (error) {
      console.error("Error cargando tiendas:", error);
    }
  }
}

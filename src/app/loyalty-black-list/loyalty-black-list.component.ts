import { Component, OnInit } from '@angular/core';
import { BlackListService } from '../../../src/app/black-list.service';

import { lastValueFrom } from 'rxjs'
import { HttpClient, HttpHeaders, HttpClientModule } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-loyalty-black-list',
  templateUrl: './loyalty-black-list.component.html',
  styleUrls: ['./loyalty-black-list.component.scss']
})
export class LoyaltyBlackListComponent implements OnInit {

  protected persons = []

  // ARRAY CON FILTROS
  filtros
  buttonFiltrarTexto
  isCollapsed
  default_values

  constructor(
    private BlackListService: BlackListService,
    private http: HttpClient,
  ) { 

    this.filtros = {}

    if (localStorage.getItem("persons_filtros")) {
      this.filtros = JSON.parse(localStorage.getItem("persons_filtros"))
    }
  
    this.default_values = {}


  }

  

  detallado_person = {
    correo: 0,
    celular: 0,
    total: 0,
  }
  
  async ngOnInit() {
    this.load_persons()
    this.load_values()
  }

  rerender(): void {


    localStorage.setItem("persons_filtros", JSON.stringify(this.filtros))

    this.buttonFiltrarTexto = `Cargando...`
    this.load_persons();

    this.buttonFiltrarTexto = "Filtrar"

  }


  async load_values() {

    this.buttonFiltrarTexto = "Filtrar"


  }

  selectedPersons = [];

  eliminar_seleccionados(){
    if(this.selectedPersons.length != 0){

      var message = 'Se eliminarán las ' + this.selectedPersons.length + ' personas completamente';

      if(this.selectedPersons.length == 1){
         message = 'Se eliminará completamente';
      }  

      Swal.fire({
        title: '¿Estás seguro?',
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      }).then(async (result) => {
        if (result.isConfirmed) {

          
  
          const response = await this.BlackListService.eliminar_persons_seleccionados(this.selectedPersons);
  
          if (response.success) {
  
            Swal.fire(
              'Eliminados!',
              'Las Personas han sido eliminadas del Black List',
              'success'
            );
  
            this.load_persons();
  
          }

        }


      });

    } else {
      Swal.fire({
        title: "No hay elementos seleccionados",
        text: "Selecciona al menos una persona",
        icon: "warning"
      });
    }
  }

  updateSelection(person) {
    if (person.selected) {
      this.selectedPersons.push(person);
    } else {
      this.selectedPersons = this.selectedPersons.filter(p => p.id !== person.id);
    }
    console.log(this.selectedPersons)

  }

  selectAll(event) {
    const isChecked = event.target.checked;
    this.selectedPersons = isChecked ? [...this.persons] : [];
    this.persons.forEach(person => person.selected = isChecked);
    console.log(this.selectedPersons)

  }


  validarCorreo(correo: string): boolean {
    const cadena = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
    if (correo) {
      return cadena.test(correo);
    } else {
      return false;
    }
  }

  validarCelular(celular: string): boolean {
    if (celular) {
      if (this.isNumber(celular)) {
        if (celular.length === 9) {
          return true;
        }
      }
    }
    return false;
  }

  private isNumber(n: any): boolean {
    return !isNaN(parseFloat(n)) && isFinite(n);
  }



   openFormModal() {
    Swal.fire({
      title: 'Agregar Persona',
      html:
        `<input type="text" id="correo" class="swal2-input" placeholder="Correo electrónico">
         <input type="text" id="celular" class="swal2-input" placeholder="Celular">`,
      showCancelButton: true,
      confirmButtonText: 'Agregar',
      preConfirm: () => {
        const correo = (Swal.getPopup().querySelector('#correo') as HTMLInputElement).value;
        const celular = (Swal.getPopup().querySelector('#celular') as HTMLInputElement).value;

        if (correo || celular) {

          if(correo){
            if(!this.validarCorreo(correo)){
              Swal.showValidationMessage(`Por favor ingrese un correo válido`);
            }
          }

          if(celular){
            if(!this.validarCelular(celular)){
              Swal.showValidationMessage(`Por favor ingrese un celular válido`);
            }
          }

        } else {
          Swal.showValidationMessage(`Por favor ingrese al menos un valor campos`);
        }

        return { correo, celular };

      }
    }).then((result) => {

      if (result.isConfirmed) {

        const newPerson = {
          correo_electronico: result.value.correo,
          celular: result.value.celular,
        };

        var creado = this.crear_black_person(newPerson);

        if (creado) {
  
          Swal.fire(
            'Agregado',
            'Se agregó nuevo registro',
            'success'
          );


        }

      }

    });
  }

  async crear_black_person (newPerson){
    const res = await this.BlackListService.new_persons_person_black_list(newPerson);
    if (res.success) {
      this.load_persons();

      return true;
    } else {
      return false;
    }
  }

  async openDeleteConfirmationModal(id: string) {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Se eliminará completamente',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {

        const response = await this.BlackListService.eliminar_person(id);

        if (response.success) {

          Swal.fire(
            'Eliminado!',
            'La encuesta ha sido eliminada.',
            'success'
          );

          this.load_persons();

        }



      }
    });
    
  }

  async load_persons() {
    Swal.showLoading()

    const res = <any>await this.BlackListService.get_person_black_list_filter(this.filtros);

    if (res.success) {
      
      this.persons = res.persons;

      this.detallado_person = {
        correo: res.detallado_leads.correo  ? res.detallado_leads.correo  : 0 ,
        celular: res.detallado_leads.celular ? res.detallado_leads.celular  : 0 ,
        total: res.detallado_leads.total ? res.detallado_leads.total  : 0 ,
      }
    }
    Swal.close()
  }

}

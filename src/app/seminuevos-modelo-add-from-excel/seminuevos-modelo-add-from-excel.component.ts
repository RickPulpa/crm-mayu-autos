import { HttpClient, HttpEventType } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { SemiNuevoService } from '../semi-nuevo.service';
import { Subscription } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router, ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';


@Component({
  selector: 'app-seminuevos-modelo-add-from-excel',
  templateUrl: './seminuevos-modelo-add-from-excel.component.html',
  styleUrls: ['./seminuevos-modelo-add-from-excel.component.scss']
})
export class SeminuevosModeloAddFromExcelComponent implements OnInit {

  files: File[] = [];
  title = 'crm';
  file?: File;
  timeout: any;
  uploadProgress: number = 0;
  uploadSub?: Subscription;
  rows = [];
  rows_to_show = []
  cabeceras = []
  
  // Para validación y edición
  erroresValidacion: any[] = [];
  filasConError: Set<number> = new Set();
  editandoCelda: { fila: number, columna: string } = null;
  valorEditando: any = '';
  
  // Columnas obligatorias según tu validateFields()
  columnasObligatorias = ['nombre', 'precio', 'tipo', 'is_certificado'];
  columnasMapeo = {
    'nombre': 'Nombre Modelo Honda',
    'activo': 'Estado Publicación',
    'version': 'Versión Honda',
    'anio': 'Año modelo',
    'tipo': 'Tipo de vehículo',
    'color': 'Color',
    'is_certificado': 'Tipo de Seminuevo',
    'precio': 'Precio',
    'km': 'Kilometraje',
    'placa_sm': 'Placa Seminuevo',
    'combustible': 'Combustible',
    'motor': 'Motor',
    'traccion': 'Tracción',
    'transmision': 'Transmisión',
    'cilindrada': 'Cilindrada (L)',
    'airbags': 'Airbags',
    'camara_retroceso': 'Cámara de retroceso',
    'android_apple': 'Android Auto / Apple CarPlay',
    'pantalla': 'Pantalla táctil',
    'bluetooth': 'Bluetooth',
    'sensores': 'Sensores de proximidad',
    'aire_acondicionado': 'Aire acondicionado',
    'unicoDueno': 'Único dueño',
    'vendido': '¿Vendido?',
    'date_vendido': 'Fecha de venta',
    'marca': 'Otras Marcas',
    'modelos_otras_marcas': 'Nombre Modelo Otras Marcas',
    'year_garantia': 'Garantía Extendida Certificado',
    'tradeIn': 'Trade-In (fecha)',
    'imagen_url': 'Imagenes URL'  
  };


  columnasSelect: {
  [key: string]: { value: any; label: string }[]
  } = {
    activo: [
      { value: 1, label: 'Activo' },
      { value: 0, label: 'Inactivo' }
    ],
    vendido: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    unicoDueno: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    android_apple: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    camara_retroceso: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    bluetooth: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    sensores: [
      { value: "Delantero" , label: "Delantero" },
      { value: "Posterior" , label: "Posterior" },
      { value: "Delantero y posterior" , label: "Delantero y posterior" },
      { value: "No" , label: "No" }
    ],
    aire_acondicionado: [
      { value: 1, label: 'Sí' },
      { value: 0, label: 'No' }
    ],
    is_certificado: [
      { value: 1, label: 'Certificado' },
      { value: 0, label: 'No certificado' },
      { value: 2, label: 'Otras marcas' }
    ],

    year_garantia: [
      { value: 1, label: '1' },
      { value: 2, label: '2' },
    ],

    nombre: [
      { value: "ACCORD", label: "ACCORD" },
      { value: "CR-V", label: "CR-V" },
      { value: "CR-V ADVANCED HYBRID", label: "CR-V ADVANCED HYBRID" },
      { value: "ZR-V", label: "ZR-V" },
      { value: "HR-V", label: "HR-V" },
      { value: "PILOT", label: "PILOT" },
      { value: "CIVIC", label: "CIVIC" },
      { value: "CITY SPORT", label: "CITY SPORT" },
      { value: "CITY SEDAN", label: "CITY SEDAN" },
      { value: "WR-V", label: "WR-V" },
      { value: "TYPE R", label: "TYPE R" },
      { value: "FIT", label: "FIT" },
      { value: "ODYSSEY", label: "ODYSSEY" },

    ],
    tipo:[],
    combustible: [],
    motor: [],
    traccion: [],
    transmision: [],
    dealer: []
  };


columnasSelectBooleanas = [
  'activo',
  'vendido',
  'unicoDueno',
  'android_apple',
  'camara_retroceso',
  'is_certificado',
  'bluetooth',
  'aire_acondicionado',
  'year_garantia'
];

columnasFecha = ['date_vendido', 'tradeIn'];

esSelectBooleano(columna: string): boolean {
  return this.columnasSelectBooleanas.includes(columna);
}


esColumnaSelect(columna: string): boolean {
  return !!this.columnasSelect[columna];
}


  constructor(
    private seminuevoService: SemiNuevoService,
    private http: HttpClient,
    public router: Router,
    private route: ActivatedRoute
  ) {}

  columnasGuia: {
  key: string;
  label: string;
  tipo: string;
  opciones?: string;
  obligatoria: boolean;
}[] = [];


  userType;
  private routeSub: Subscription;
  tienda_selected;

  ngOnInit(): void {

       const userRaw = localStorage.getItem('user');

          if (!userRaw) {
            this.router.navigate(['/login']);
            return;
          }

      this.routeSub = this.route.params.subscribe(parametros => {

        const tiendaId = Number(parametros['tienda_id']); // convertir a número

        if (tiendaId && !isNaN(tiendaId) && tiendaId > 0) {

          this.tienda_selected = tiendaId;

        } else {

   
          const user = JSON.parse(userRaw);
          this.userType = user.user_type_id;

          if (this.userType == 8) {
            // usuario tipo admin o similar → ver todas
            this.tienda_selected = null;
            this.columnasObligatorias = ['nombre', 'precio', 'tipo', 'is_certificado', 'dealer'];
            this.columnasMapeo['dealer'] = 'Dealer';


          } else {
            // usuario normal → obligarlo a elegir tienda
            this.router.navigate(['/tiendas-modelos-semi-nuevos']);
          }
        }

      });

 

    this.init_service();
  }

  marcas = [];
  opcionesTipo = [];
  opcionesCombustible = [];
  opcionesMotor = [];
  opcionesTraccion = [];
  opcionesTransmision = [];
  tasaDeCambio = 0;
  dealers = [];
  jwt = '';

    async init_service() {
    this.jwt = JSON.parse(localStorage.user).jwt;
    const res = <any>await this.seminuevoService.lead_service_init_general(this.jwt);
    if (res.success) {


      this.opcionesTipo = res.payload.Tipo;
      this.opcionesCombustible = res.payload.Combustible;
      this.opcionesMotor = res.payload.Motor;
      this.opcionesTraccion = res.payload.Traccion;
      this.opcionesTransmision = res.payload.Transmision;
      this.tasaDeCambio = res.payload.tasaDeCambio;
      this.dealers = res.payload.campus;
      this.marcas = res.payload.marcas;


      console.log(this.marcas);
      // Asignar opciones a columnasSelect
      this.columnasSelect['tipo'] = this.mapToSelectOptions(this.opcionesTipo);
      this.columnasSelect['combustible'] = this.mapToSelectOptions(this.opcionesCombustible);
      this.columnasSelect['motor'] = this.mapToSelectOptions(this.opcionesMotor);
      this.columnasSelect['traccion'] = this.mapToSelectOptions(this.opcionesTraccion);
      this.columnasSelect['transmision'] = this.mapToSelectOptions(this.opcionesTransmision);

      this.columnasSelect['dealer'] = this.mapToSelectOptionsDealer(this.dealers);
      

      this.columnasSelect['marca'] = this.mapToSelectOptionsText(this.marcas);

              
      this.columnasGuia = Object.keys(this.columnasMapeo).map(key => {
        const esSelect = this.columnasSelect[key] && this.columnasSelect[key].length > 0;
        const esFecha = this.columnasFecha.includes(key);

        let tipo = 'Texto libre';
        let opciones = '';
        let nota = '';

        if (key === 'imagen_url') {
          tipo = 'Gran texto';
          nota = 'Incluir URLs separadas por comas para múltiples imágenes. Las imagenes deben ser accesibles públicamente. No deben ser pesar más de 5MB cada una. Si falla en caso de incluirlos el producto no se importará.';
        }

        if (esFecha) {
          tipo = 'Fecha';
          opciones = 'Formato: dd/mm/aaaa (ej: 16/03/2025)';
        } else if (esSelect) {
          tipo = 'Selección';
          opciones = this.columnasSelect[key].map(o => o.label).join(', ');
        }

        // 👉 Regla especial para nombre
        if (key === 'nombre') {
          nota = 'Opcional solo si Tipo de Seminuevo es "Otras marcas" y Nombre Modelo Otras Marcas tiene valor';
        }

        return {
          key,
          label: this.columnasMapeo[key],
          tipo,
          opciones,
          obligatoria: this.columnasObligatorias.includes(key),
          nota
        };
      });




    }
  }

  mapToSelectOptions(arr: any[]): { value: any; label: string }[] {
    return (arr || []).map(item => ({
      value: item,
      label: item
    }));
  }

  mapToSelectOptionsText(marcas: any[]): { value: string; label: string }[] {
    return marcas
      .filter(m => m.status === '1') // opcional: solo activas
      .map(m => ({
        value: m.marca, // 👈 valor REAL que se guarda
        label: m.marca  // 👈 lo que se muestra
      }));
  }

  mapToSelectOptionsDealer(dealers: any[]): { value: string; label: string }[] {
    return dealers
      .map(m => ({
        value: m.nombre, // 👈 valor REAL que se guarda
        label: m.nombre  // 👈 lo que se muestra
      }));
  }



  onSelect(event: any) {
    this.file = event.addedFiles[0];

    if (this.file) {
      const formData = new FormData();
      formData.append("fileToUpload", this.file);
      formData.append("tienda_id", this.tienda_selected);

      Swal.showLoading();
      const upload$ = this.http.post(
        `${environment.url_api}Semi_Nuevos/importar_excel_modelos`, 
        formData, 
        {
          reportProgress: true,
          observe: 'events'
        }
      );

      this.uploadSub = upload$.subscribe((event: any) => {
        switch (event.type) {
          case HttpEventType.Sent:
            this.uploadProgress = 0;
            break;

          case HttpEventType.UploadProgress:
            this.uploadProgress = Math.round(100 * (event.loaded / event.total));
            break;

          case HttpEventType.Response:
            const body: any = event.body;
            if (!body.success) {
              Swal.fire('Error', body.message, 'error');
              this.reset();
            } else {
              Swal.fire('¡Listo!', `Se encontraron: ${body.data.length} registros`, 'success');
               this.rows = body.data;
              this.cabeceras = body.cabeceras || [];

              if (this.tienda_selected) {

                // Quitar columna dealer de los datos
                this.rows = this.rows.map(row => {
                  const { dealer, ...rest } = row;
                  return rest;
                });

                // Quitar dealer de las cabeceras
                this.cabeceras = this.cabeceras.filter(c => c !== 'dealer');
              }

              this.validarDatos();
              this.generate_preview();
            }
            break;
        }
      });
    }
  }


  valorExisteEnSelect(columna: string, valor: any): boolean {
    if (!this.columnasSelect[columna]) return true; // no es select

    return this.columnasSelect[columna]
      .some(opt => opt.value == valor);
  }

  private normalizarValorSelect(col: string, valor: any): any {
    if (valor === undefined || valor === null || valor === '') return null;

    const opciones = this.columnasSelect[col];
    if (!opciones) return valor; // si no es select, no tocamos

    const valorLimpio = valor.toString().trim().toLowerCase();

    const match = opciones.find(op =>
      op.label.toString().trim().toLowerCase() === valorLimpio ||
      op.value.toString().trim().toLowerCase() === valorLimpio
    );

    return match ? match.value : null; // 👈 si no coincide, lo volvemos vacío
  }


  validarDatos() {
    this.erroresValidacion = [];
    this.filasConError.clear();

    this.rows.forEach((row, index) => {

      // Normalizar selects primero
      Object.keys(this.columnasSelect).forEach(col => {
        row[col] = this.normalizarValorSelect(col, row[col]);
      });


      const erroresFila: string[] = [];

      const isCertificado = Number(row['is_certificado']) === 2;
      const tieneOtrasMarcas = !!row['modelos_otras_marcas'];

      // ================================
      // 🔹 1. VALIDAR COLUMNAS OBLIGATORIAS BASE
      // ================================
      this.columnasObligatorias.forEach(col => {

        if (col === 'nombre' && isCertificado && tieneOtrasMarcas) return;

        if (row[col] === undefined || row[col] === null || row[col].toString().trim() === '') {
          erroresFila.push(`${this.columnasMapeo[col]} es obligatorio`);
        }
      
      });

      // ================================
      // 🔹 2. VALIDACIÓN CONDICIONAL DE NOMBRE
      // ================================
      if (!(isCertificado && tieneOtrasMarcas)) {
        if (!row['nombre'] || row['nombre'].toString().trim() === '') {
          erroresFila.push('Nombre es obligatorio');
        } else if (!this.valorExisteEnSelect('nombre', row['nombre'])) {
          erroresFila.push('Nombre no válido (no existe en la lista)');
        }
      }

      // ================================
      // 🔹 3. PRECIO
      // ================================
      if (row['precio']) {
        const precio = parseFloat(row['precio']);
        if (isNaN(precio)) {
          erroresFila.push('Precio debe ser un número');
        } else if (precio <= 0) {
          erroresFila.push('Precio debe ser mayor a cero');
        }
      }

      // ================================
      // 🔹 4. TIPO
      // ================================
      if (row['tipo'] && row['tipo'].toString().trim() === '') {
        erroresFila.push('Tipo de vehículo es obligatorio');
      }

      // ================================
      // 🔹 5. KM
      // ================================
      if (row['km'] && isNaN(parseInt(row['km']))) {
        erroresFila.push('Kilometraje debe ser un número');
      }

      // ================================
      // 🔹 6. AÑO
      // ================================
      if (row['anio']) {
        const anio = parseInt(row['anio']);
        if (isNaN(anio) || anio < 2005 || anio > 2026) {
          erroresFila.push('Año debe estar entre 2005 y 2026');
        }
      }

      // ================================
      // 🔹 7. REGLA PARA OTRAS MARCAS
      // ================================
      if (isCertificado && !tieneOtrasMarcas) {
        erroresFila.push('Nombre marca es obligatoria para otras marcas');
      }


   


      // ================================
      // 🔹 GUARDAR ERRORES
      // ================================
      if (erroresFila.length > 0) {
        this.erroresValidacion[index] = erroresFila;
        this.filasConError.add(index);
      }
    });
  }

    validarFila(fila: number) {
    const row = this.rows[fila];
    const erroresFila: string[] = [];

    // 🔹 Normalizar selects igual que en validarDatos
    Object.keys(this.columnasSelect).forEach(col => {
      row[col] = this.normalizarValorSelect(col, row[col]);
    });

    const isCertificado = Number(row['is_certificado']) === 2;
    const tieneOtrasMarcas = !!row['modelos_otras_marcas'];

    // ================================
    // 🔹 1. VALIDAR COLUMNAS OBLIGATORIAS BASE
    // ================================
    this.columnasObligatorias.forEach(col => {
      if (col === 'nombre' && isCertificado && tieneOtrasMarcas) return;

      if (row[col] === undefined || row[col] === null || row[col].toString().trim() === '') {
        erroresFila.push(`${this.columnasMapeo[col]} es obligatorio`);
      }
    });

    // ================================
    // 🔹 2. VALIDACIÓN CONDICIONAL DE NOMBRE
    // ================================
    if (!(isCertificado && tieneOtrasMarcas)) {
      if (!row['nombre'] || row['nombre'].toString().trim() === '') {
        erroresFila.push('Nombre es obligatorio');
      } else if (!this.valorExisteEnSelect('nombre', row['nombre'])) {
        erroresFila.push('Nombre no válido (no existe en la lista)');
      }
    }

    // ================================
    // 🔹 3. PRECIO
    // ================================
    if (row['precio']) {
      const precio = parseFloat(row['precio']);
      if (isNaN(precio)) {
        erroresFila.push('Precio debe ser un número');
      } else if (precio <= 0) {
        erroresFila.push('Precio debe ser mayor a cero');
      }
    }

    // ================================
    // 🔹 4. TIPO
    // ================================
    if (row['tipo'] && row['tipo'].toString().trim() === '') {
      erroresFila.push('Tipo de vehículo es obligatorio');
    }

    // ================================
    // 🔹 5. KM
    // ================================
    if (row['km'] && isNaN(parseInt(row['km']))) {
      erroresFila.push('Kilometraje debe ser un número');
    }

    // ================================
    // 🔹 6. AÑO
    // ================================
    if (row['anio']) {
      const anio = parseInt(row['anio']);
      if (isNaN(anio) || anio < 2005 || anio > 2026) {
        erroresFila.push('Año debe estar entre 2006 y 2026');
      }
    }

    // ================================
    // 🔹 7. REGLA PARA OTRAS MARCAS
    // ================================
    if (isCertificado && !tieneOtrasMarcas) {
      erroresFila.push('Marca es obligatoria para otras marcas');
    }

    // ================================
    // 🔹 GUARDAR ERRORES
    // ================================
    if (erroresFila.length > 0) {
      this.erroresValidacion[fila] = erroresFila;
      this.filasConError.add(fila);
    } else {
      delete this.erroresValidacion[fila];
      this.filasConError.delete(fila);
    }
  }




  iniciarEdicion(fila: number, columna: string, valor: any) {
    this.editandoCelda = { fila, columna };

    if (this.esSelectBooleano(columna)) {
      this.valorEditando = valor !== null && valor !== undefined
        ? Number(valor)
        : null;
    } else {
      this.valorEditando = valor !== null && valor !== undefined
        ? valor
        : '';
    }
  }


  guardarEdicion() {
    if (!this.editandoCelda) return;

    const { fila, columna } = this.editandoCelda;

    const valorFinal = this.esSelectBooleano(columna)
      ? (this.valorEditando !== null ? Number(this.valorEditando) : null)
      : this.valorEditando;

    this.rows[fila][columna] = valorFinal;

    const rowPreview = this.rows_to_show.find(r => r.index === fila);
    if (rowPreview) {
      rowPreview[columna] = valorFinal;
    }

    this.validarFila(fila);
    this.cancelarEdicion();
  }




  cancelarEdicion() {
    this.editandoCelda = null;
    this.valorEditando = '';
  }

  tieneError(fila: number, columna: string): boolean {
    if (!this.filasConError.has(fila)) return false;
    
    const errores = this.erroresValidacion[fila];
    if (!errores) return false;
    
    // Verificar si el error está relacionado con esta columna
    const columnaMapeada = this.obtenerNombreColumna(columna);
    
    return errores.some(error => {
      if (error.includes('Nombre') && columna === 'nombre') return true;
      if (error.includes('Precio') && columna === 'precio') return true;
      if (error.includes('Tipo') && columna === 'tipo') return true;
      if (error.includes('Kilometraje') && columna === 'km') return true;
      if (error.includes('Año') && columna === 'anio') return true;
      if (error.includes('Marca') && columna === 'marca') return true;
      return false;
    });
  }

  obtenerNombreColumna(key: string): string {
    return this.columnasMapeo[key] || key;
  }

  generate_preview() {
    this.rows_to_show = this.rows.map((row, index) => ({
      ...row,
      index
    }));
  }


  async importarVehiculos() {
    if (this.rows.length < 1) {
      Swal.fire('Debe ingresar un excel con contenido', '', 'error');
      return false;
    }

    // Verificar si hay filas con errores
    const filasValidas = this.rows.filter((_, index) => !this.filasConError.has(index));
    
        
    if (filasValidas.length === 0) {
      Swal.fire('Error', 'No hay registros válidos para importar', 'error');
      return;
    }

    Swal.fire({
      title: '¿Estás seguro?',
      text: `Importarás ${filasValidas.length} vehículos (${this.filasConError.size} registros con errores serán ignorados).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#000',
      confirmButtonText: 'Importar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {


        await this.ejecutarImportacion(filasValidas);
      }
    });
  }

  /*

  mapToSelectOptionsDealer(dealers: any[]): { value: string; label: string }[] {
    return dealers
      .map(m => ({
        value: m.nombre, // 👈 valor REAL que se guarda
        label: m.nombre  // 👈 lo que se muestra
      }));
  }
 */

  private mapaDealerPorNombre: { [key: string]: string } = {};

  private construirMapaDealers() {
    this.mapaDealerPorNombre = {};

    this.dealers.forEach(d => {
      if (d.nombre && d.concesionario_id) {
        this.mapaDealerPorNombre[d.nombre.toString().trim().toLowerCase()] = d.concesionario_id;
      }
    });
  }


  normalizarTexto(texto: any): string {
    if (!texto) return '';

    return texto
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ''); // quita tildes
  }

  marcasMap: { [key: string]: string } = {}; // 👈 AGREGA ESTA

  async ejecutarImportacion(filasValidas: any[]) {

    // Asegurarnos de tener el mapa de marcas listo
    if (!this.marcasMap || Object.keys(this.marcasMap).length === 0) {
      this.marcasMap = {};
      this.marcas.forEach(m => {
        this.marcasMap[this.normalizarTexto(m.marca)] = m.id;
      });
    }

    // Si no hay tienda fija, construimos mapa de dealers
    if (!this.tienda_selected) {
      this.construirMapaDealers();
    }

    filasValidas.forEach(row => {


      if (!this.tienda_selected) {
        const nombreDealer = this.normalizarTexto(row['dealer']);

        if (nombreDealer && this.mapaDealerPorNombre[nombreDealer]) {
          row['concesionario_id'] = this.mapaDealerPorNombre[nombreDealer].toString();
        } else {
          row['concesionario_id'] = null;
        }
      } else {
        // Si hay tienda fija, se usa esa
        row['concesionario_id'] = this.tienda_selected;
      }


      const nombreMarca = this.normalizarTexto(row['marca']);

      if (nombreMarca && this.marcasMap[nombreMarca]) {
        row['marca_id'] = this.marcasMap[nombreMarca];
      } else {
        row['marca_id'] = null;
      }

    });


    
    const datosImportar = {
      tienda_id: this.tienda_selected,
      vehiculos: filasValidas,
      total_registros: this.rows.length,
      registros_validos: filasValidas.length,
      registros_invalidos: this.filasConError.size
    };
    console.log(datosImportar);


    try {
      const res = await this.seminuevoService.importarVehiculosDesdeExcel(datosImportar);
      
      if (res.success) {
        Swal.fire({
          title: '¡Importación Exitosa!',
          html: `
            <p>${res.message}</p>
            <p><strong>Total procesados:</strong> ${res.total}</p>
            <p><strong>Creados exitosamente:</strong> ${res.creados}</p>
            <p><strong>Con errores:</strong> ${res.errores}</p>
          `,
          icon: 'success',
          confirmButtonText: 'Aceptar'
        });
        
        if (this.tienda_selected) {
          this.router.navigate([`/modelos-semi-nuevos/${this.tienda_selected}`]);
        } else {
          this.reset();

        }
        
      } else {
        Swal.fire('Error', res.message || 'Error al importar vehículos', 'error');
      }
    } catch (error) {
      Swal.fire('Error', 'Error en la conexión con el servidor', 'error');
    }
  }

  reset() {
    this.file = undefined;
    this.uploadProgress = 0;
    this.uploadSub = undefined;
    this.rows = [];
    this.rows_to_show = [];
    this.cabeceras = [];
    this.erroresValidacion = [];
    this.filasConError.clear();
    this.editandoCelda = null;
    this.valorEditando = '';
  }

  getColumnName(index: number): string {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let columnName = '';

    while (index >= 0) {
      columnName = letters[index % 26] + columnName;
      index = Math.floor(index / 26) - 1;
    }

    return columnName;
  }


  obtenerValorVisible(columna: string, valor: any): string {
  if (this.columnasSelect[columna]) {
    const opt = this.columnasSelect[columna]
      .find(o => o.value == valor);
    return opt ? opt.label : '-';
  }
  return valor || '-';
}



exportarExcel() {
  let url = '';

  if (this.tienda_selected) {
        url = 'https://honda4w-ci.mayu.digital/resources/seminuevos/Sync-Estructura-Tienda-26.xlsx';

  } else {

        url = 'https://honda4w-ci.mayu.digital/resources/seminuevos/Sync-Estructura-Admin-26.xlsx';

  }

  window.open(url, '_blank');
}


}
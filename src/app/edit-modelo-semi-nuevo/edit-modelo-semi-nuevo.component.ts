
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SemiNuevoService } from '../semi-nuevo.service';
import Swal from 'sweetalert2';  // Importa SweetAlert
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, lastValueFrom, timer } from 'rxjs';
import { Console } from 'console';
import { DecimalPipe } from '@angular/common';
import { version } from 'os';
import { CdkDragDrop, moveItemInArray, CdkDragSortEvent, CDK_DRAG_CONFIG } from '@angular/cdk/drag-drop';


@Component({
  selector: 'app-edit-modelo-semi-nuevo',
  templateUrl: './edit-modelo-semi-nuevo.component.html',
  styleUrls: ['./edit-modelo-semi-nuevo.component.scss'],

  providers: [DecimalPipe,
    {
      provide: CDK_DRAG_CONFIG,
      useValue: {
        dragStartThreshold: 10,   // px que debe moverse antes de activar el drag
        pointerDirectionChangeThreshold: 5,
        zIndex: 10000
      }
    }
  ],

})
export class EditModeloSemiNuevoComponent implements OnInit {
  private routeSub: Subscription;

  constructor(
    private cd: ChangeDetectorRef,
    private SemiNuevoService: SemiNuevoService,
    private route: ActivatedRoute,
    private router: Router,
    private decimalPipe: DecimalPipe,
  ) {}

  jwt: string;
  categorias = [];
  size = [];
  tipo = [];
  is_loading = false;
  attributes = [];

  vehiculo_a_crear = {
    concesionario_id: '',
    active: 1, 
    is_certificado:  1, 
    year_garantia: 1,
    tradeIn: "",
    marca: 1,
    modelos_otras_marcas: "", // Nuevo campo para el Nombre Modelo Honda en otras marcas
    nombre: "",
    version: "",
    placa_sm: "",
    precio: 0,
    anio:'',
    tipo: "",
    color: "",
    km: 0,
    combustible: "",
    motor: "",
    traccion: "",
    transmision: "",
    placa: "",
    unicoDueno: false,
    specs: [], 
    legal: "",
    fotos: [],
    imagen: "",

    // Nuevos campos
    cilindrada: 0,               // Número (litros)
    airbags: 0 || null,                   // Número
    camara_retroceso: "",           // "Sí" | "No"
    android_apple: "",              // "Sí" | "No"
    pantalla: 0 || null,                 // Número (pulgadas)
    bluetooth: "",                  // "Sí" | "No"
    sensores: "",                   // "Delantero" | "Posterior" | "Delantero y posterior" | "No"
    aire_acondicionado: "",          // "Sí" | "No"
    vendido: false,
    date_vendido: ''
    
  };

  opcionesTipo = [];
  opcionesCombustible = [];
  opcionesMotor = [];
  opcionesTraccion = [];
  opcionesTransmision = [];
  dealers = [];


  tienda_selected;
  producto_id;



  modelos = [
  { name: "ACCORD" },
  { name: "CR-V" },
  { name: "CR-V ADVANCED HYBRID" },
  { name: "ZR-V" },
  { name: "HR-V" },
  { name: "PILOT" },
  { name: "CIVIC" },
  { name: "CITY SPORT" },
  { name: "CITY SEDAN" },
  { name: "WR-V" },
  { name: "TYPE R" },
  { name: "FIT" },
  { name: "ODYSSEY" },

];


  isNombreOtro(): boolean {
    return !!this.vehiculo_a_crear.nombre &&
          !this.modelos.some(m => m.name === this.vehiculo_a_crear.nombre);
  }
  anios: number[] = [];
  user_type_id;

  ngOnInit(): void {
  
     const userRaw = localStorage.getItem('user');
    const user = JSON.parse(userRaw);
    this.user_type_id = user.user_type_id;


    this.routeSub = this.route.params.subscribe(parametros => {

   
      if (this.user_type_id  != 8) {
        if (isNaN(parametros.tienda_id) || parametros.tienda_id <= 0) {
          this.router.navigate(['/tiendas-modelos-semi-nuevos']);
        }
      }
     

      this.tienda_selected = parametros.tienda_id

      if (isNaN(parametros.id) || parametros.id <= 0) { // Verifica si no es un número válido
        this.router.navigate(['/modelos-semi-nuevos/' + this.tienda_selected]); // Redirige a otra ruta
      }

      this.producto_id = parametros.id
      this.vehiculo_a_crear.concesionario_id = this.tienda_selected;

      this.init_producto_by_id(this.producto_id);

    })

    for (let y = 2005; y <= 2026; y++) {
      this.anios.push(y);
    }



    this.init_service();
  }

  precioEnSoles: number = 0; // Precio en soles
  tasaDeCambio: number = 0; // Ejemplo: 1 USD = 3.75 PEN

  convertirADolaresASoles(): void {
    console.log(this.vehiculo_a_crear.precio);
    
    // Verificar si el precio es null o undefined
    if (this.vehiculo_a_crear.precio == null) { // Usa 'null' en minúsculas
      this.vehiculo_a_crear.precio = 0;
    }
    
    const conversion = this.vehiculo_a_crear.precio * this.tasaDeCambio;
    this.precioEnSoles = parseFloat(conversion.toFixed(2));
  }


  async init_producto_by_id(id) {

    const res = <any>await this.SemiNuevoService.get_product_by_id(id, this.tienda_selected);


    if (res.success) {

      this.mainImageIndex = res.main;
      
      this.vehiculo_a_crear = {
        concesionario_id: res.modelo.concesionario_id, 
        active: res.modelo.active, 
        tradeIn: res.modelo.tradeIn ? String(res.modelo.tradeIn).substring(0, 10) : '',
                is_certificado: Number(res.modelo.is_certificado), 

        marca: Number(res.modelo.is_certificado) === 2 
          ? res.modelo.marca 
          : 1,

        modelos_otras_marcas: Number(res.modelo.is_certificado) === 2 
          ? res.modelo.modelos_otras_marcas 
          : "", // Nuevo campo para el Nombre Modelo Honda en otras marcas

        year_garantia: Number(res.modelo.year_garantia), 
        nombre: res.modelo.nombre, 
        version: res.modelo.version, 
        placa_sm: res.modelo.placa_sm,
        precio: parseFloat(res.modelo.price), 
        anio: res.modelo.year,
        tipo: res.modelo.type,
        color: res.modelo.color, 
        km: res.modelo.km, 
        combustible: res.modelo.combustible, 
        motor: res.modelo.motor, 
        traccion:res.modelo.traccion, 
        transmision: res.modelo.transmision, 
        placa: res.modelo.placa, 
        unicoDueno: res.modelo.unique_owner === "true",
        specs: res.speecs,
        legal: res.modelo.legal,
        fotos: res.images,
        imagen: res.modelo.imagen,

        // Nuevos campos
        cilindrada: res.modelo.cilindrada,               // Número (litros)
        airbags: res.modelo.airbags,                  // Número
        camara_retroceso: res.modelo.camara_retroceso,          // "Sí" | "No"
        android_apple: res.modelo.android_apple,             // "Sí" | "No"
        pantalla: res.modelo.pantalla,                 // Número (pulgadas)
        bluetooth: res.modelo.bluetooth,                 // "Sí" | "No"
        sensores: res.modelo.sensores,                  // "Delantero" | "Posterior" | "Delantero y posterior" | "No"
        aire_acondicionado: res.modelo.aire_acondicionado,          // "Sí" | "No"
        vendido: res.modelo.vendido == 1 ? true : false,
        date_vendido:  res.modelo.date_vendido.substring(0, 10)
    };

    if(this.vehiculo_a_crear.pantalla == null){
      this.pantallaHabilitada = false;
    } else {
      this.pantallaHabilitada = true;
    }

    if(this.vehiculo_a_crear.airbags == null){
      this.airbagsHabilitada = false;
    } else {
       this.airbagsHabilitada = true;
    }

    if (res.modelo.imagen) {
      this.imagePreview = res.modelo.imagen;
    }
  

    if (this.vehiculo_a_crear.specs.length == 0) {
      this.addSpec();
    }
    
    this.convertirADolaresASoles();


    } else {
      this.router.navigate(['/modelos-semi-nuevos/' + this.tienda_selected]); // Redirige a otra ruta
    }
  }


  atributosExtra: any[]; // Lista para almacenar selects adicionales
  marcas: any[];

  async init_service() {
    this.jwt = JSON.parse(localStorage.user).jwt;
    const res = <any>await this.SemiNuevoService.lead_service_init_general(this.jwt);
    if (res.success) {
      this.marcas = res.payload.marcas;

      this.opcionesTipo = res.payload.Tipo;
      this.opcionesCombustible = res.payload.Combustible;
      this.opcionesMotor = res.payload.Motor;
      this.opcionesTraccion = res.payload.Traccion;
      this.opcionesTransmision = res.payload.Transmision;
      this.tasaDeCambio = res.payload.tasaDeCambio;

      this.dealers = res.payload.campus;

      this.convertirADolaresASoles();
      
      if (!this.dealers.some(dealer => dealer.concesionario_id == this.tienda_selected)) {
        this.router.navigate(['/tiendas-modelos-semi-nuevos']);
      } 
    }
  }


  eliminarSpec(index: number): void {
    this.vehiculo_a_crear.specs.splice(index, 1);
  }

  validateFields(): boolean {
    if (
    this.vehiculo_a_crear.is_certificado !== 2 ||
    !this.vehiculo_a_crear.modelos_otras_marcas
    ) {
      // Aquí SÍ es obligatorio el nombre
      if (!this.vehiculo_a_crear.nombre) {
        Swal.fire('Error', 'El nombre es obligatorio.', 'error');
        return false;
      }
    }


    if (this.vehiculo_a_crear.precio <= 0) {
      Swal.fire('Error', 'El precio debe ser mayor a cero.', 'error');
      return false;
    }
    if (!this.vehiculo_a_crear.tipo) {
      Swal.fire('Error', 'El tipo de vehículo es obligatorio.', 'error');
      return false;
    }
    return true;
  }

   
  formatDecimal(value: number): string {
    return this.decimalPipe.transform(value, '1.2-2')!;
  }

  formatNumber(value: number): string {
    return this.decimalPipe.transform(value, '1.0-0')!;
  }


  async onSubmit(): Promise<void> {
    if (!this.validateFields()) return;

    this.is_loading = true;

    const formData = new FormData();
    const jwt = localStorage.getItem("user");

    if (jwt) {
      formData.append('jwt', JSON.parse(jwt).jwt);
    }

    // Datos simples
    formData.append('active', this.vehiculo_a_crear.active.toString());
    formData.append('concesionario_id', this.vehiculo_a_crear.concesionario_id);
    formData.append('producto_id', this.producto_id || '');
    formData.append('nombre', this.vehiculo_a_crear.nombre);
    formData.append('version', this.vehiculo_a_crear.version);

    formData.append('placa_sm', this.vehiculo_a_crear.placa_sm);

    formData.append('is_certificado', this.vehiculo_a_crear.is_certificado.toString());
    formData.append('year_garantia', this.vehiculo_a_crear.year_garantia.toString());
    formData.append('tradeIn', this.vehiculo_a_crear.tradeIn.toString());


    formData.append('marca', 
      Number(this.vehiculo_a_crear.is_certificado) === 2
        ? this.vehiculo_a_crear.marca.toString()
        : '1'
    );
       
    formData.append('modelos_otras_marcas', 
      Number(this.vehiculo_a_crear.is_certificado) === 2
        ? this.vehiculo_a_crear.modelos_otras_marcas.toString()
        : ''
    );

    formData.append('precio', this.vehiculo_a_crear.precio.toString());
    formData.append('anio', this.vehiculo_a_crear.anio?.toString() || '');
    formData.append('tipo', this.vehiculo_a_crear.tipo || '');
    formData.append('color', this.vehiculo_a_crear.color || '');
    formData.append('km', this.vehiculo_a_crear.km?.toString() || '');
    formData.append('combustible', this.vehiculo_a_crear.combustible || '');
    formData.append('motor', this.vehiculo_a_crear.motor || '');
    formData.append('traccion', this.vehiculo_a_crear.traccion || '');
    formData.append('transmision', this.vehiculo_a_crear.transmision || '');
    formData.append('placa', this.vehiculo_a_crear.placa || '');
    formData.append('unicoDueno', String(this.vehiculo_a_crear.unicoDueno));
    formData.append('legal', this.vehiculo_a_crear.legal || '');

    // Especificaciones extendidas
    formData.append('cilindrada', this.vehiculo_a_crear.cilindrada?.toString() || '');
    formData.append('airbags', this.vehiculo_a_crear.airbags || '');
    formData.append('camara_retroceso', this.vehiculo_a_crear.camara_retroceso || '');
    formData.append('android_apple', this.vehiculo_a_crear.android_apple || '');
    formData.append('pantalla', this.vehiculo_a_crear.pantalla || '');
    formData.append('bluetooth', this.vehiculo_a_crear.bluetooth || '');
    formData.append('sensores', this.vehiculo_a_crear.sensores || '');
    formData.append('aire_acondicionado', this.vehiculo_a_crear.aire_acondicionado || '');

    formData.append('vendido', this.vehiculo_a_crear.vendido  ? '1' : '0');
    formData.append('date_vendido', this.vehiculo_a_crear.date_vendido || '');




    formData.append('specs', JSON.stringify(this.vehiculo_a_crear.specs || []));
    formData.append('elimino_imagen', this.elimino_imagen ? 'si' : 'no');

    // Imagen principal
    if (this.vehiculo_a_crear.imagen) {
      formData.append('imagen', this.vehiculo_a_crear.imagen);
    }

    // 🔥 Enviar imágenes nuevas como archivos planos
    const metadataFotos = [];
    this.vehiculo_a_crear.fotos.forEach((foto, index) => {
      if (!foto.crm && foto.file) {
        formData.append('fotos[]', foto.file); // Envío como array plano de archivos

        metadataFotos.push({
          id: foto.id || '',
          index,
          main: index === this.mainImageIndex,
          nombre: foto.file.name
        });
      } else {
        metadataFotos.push({
          id: foto.id,
          index,
          main: index === this.mainImageIndex,
          crm: true
        });
      }
    });

    formData.append('fotos_enviadas', JSON.stringify(metadataFotos));

    try {
      const res: any = await this.SemiNuevoService.editProduct(formData);
      this.is_loading = false;

      if (res.success) {
        Swal.fire({
          title: '¡Vehículo Editado!',
          text: 'El vehículo se ha editado exitosamente.',
          icon: 'success',
          confirmButtonText: 'OK'
        });

          this.router.navigate([`/edit-modelo-semi-nuevo/`+ res.concesionario_id +`/`+`${res.id_product}`]);
      } else {
        throw new Error('Error en la respuesta del servidor');
      }
    } catch (error) {
      this.is_loading = false;
      Swal.fire({
        title: 'Error',
        text: 'No se pudo editar el vehículo. Inténtalo nuevamente.',
        icon: 'error',
        confirmButtonText: 'Entendido'
      });
    }
  }



  onCancel(): void {
    Swal.fire('Cancelado', 'La creación del vehículo ha sido cancelada.', 'info');
    this.router.navigate(['/modelos-semi-nuevos/' + this.tienda_selected]);
  }


    specsInput = ''; 
  
    updateSpecs() {
      const specs = this.specsInput
        .split(',')
        .map((spec) => spec.trim())
        .filter((spec) => spec.length > 0);
      this.vehiculo_a_crear.specs = specs;
    }
  

  



mainImageIndex: number | null = null;

// Método para activar el input de archivos
triggerFileInput() {
    const fileInput = document.getElementById('fotos') as HTMLInputElement;
    if (fileInput) {
        fileInput.click();
    }
}

// Manejar evento drag over
onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const dropArea = event.currentTarget as HTMLElement;
    dropArea.classList.add('drag-over');
}

// Manejar evento drag leave
onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const dropArea = event.currentTarget as HTMLElement;
    dropArea.classList.remove('drag-over');
}

// Manejar evento drop
onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    
    const dropArea = event.currentTarget as HTMLElement;
    dropArea.classList.remove('drag-over');
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
        this.processFiles(files);
    }
}

// Procesar archivos (reutilizable)
processFiles(files: FileList) {
    if (files.length + this.vehiculo_a_crear.fotos.length > 13) {
        Swal.fire(
            'Demasiadas imágenes',
            'Solo puedes agregar hasta 13 imágenes.',
            'error'
        );
        return;
    }
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validar tipo de archivo
        if (!file.type.match(/image\/(png|jpeg|jpg|gif)/)) {
            Swal.fire(
                'Formato no válido',
                'Solo se permiten imágenes PNG, JPG, JPEG o GIF.',
                'error'
            );
            continue;
        }
        
        if (this.vehiculo_a_crear.fotos.length < 13) {
            const reader = new FileReader();
            reader.onload = () => {
                const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                
                this.vehiculo_a_crear.fotos.push({
                    file: file,
                    url: reader.result as string,
                    isMain: false,
                    crm: false,
                    id: uniqueId,
                });
            };
            reader.readAsDataURL(file);
        }
    }
}

// Modificar el método existente
onFotosSelected(event: any) {
    const files: FileList = event.target.files;
    this.processFiles(files);
    
    // Limpiar el input para permitir seleccionar el mismo archivo nuevamente
    event.target.value = '';
}
  

  
  toggleMainImage(index: number): void {
    const image = this.vehiculo_a_crear.fotos[index];

    // Alterna el estado de la imagen seleccionada
    if (image.isMain) {
        // Si ya es principal, deselecciónala
        image.isMain = false;
        this.mainImageIndex = null; // Sin imagen principal
    } else {
        // Si no es principal, selecciona esta y deselecciona otras
        this.vehiculo_a_crear.fotos.forEach((foto) => foto.isMain = false);
        image.isMain = true;
        this.mainImageIndex = index;
    }
}
  
  moveImage(index: number, direction: 'up' | 'down') {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= this.vehiculo_a_crear.fotos.length) {
      return; // No mover si está fuera de rango
    }
  
    // Intercambiar imágenes
    const temp = this.vehiculo_a_crear.fotos[index];
    this.vehiculo_a_crear.fotos[index] = this.vehiculo_a_crear.fotos[targetIndex];
    this.vehiculo_a_crear.fotos[targetIndex] = temp;
  
    // Actualizar el índice de la imagen principal si se mueve
    if (this.mainImageIndex === index) {
      this.mainImageIndex = targetIndex;
    } else if (this.mainImageIndex === targetIndex) {
      this.mainImageIndex = index;
    }
  }
  
  removeImage(index: number) {
    this.vehiculo_a_crear.fotos.splice(index, 1); // Eliminar imagen
    if (this.mainImageIndex === index) {
      this.mainImageIndex = null; // Si era principal, reiniciar
    } else if (this.mainImageIndex !== null && this.mainImageIndex > index) {
      this.mainImageIndex--; // Ajustar el índice de la principal si es necesario
    }
  }
        
  
  addSpec() {
    const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`; // Generar ID único

    this.vehiculo_a_crear.specs.push({ value: '', id: uniqueId, index: this.vehiculo_a_crear.specs.length });
  }

  removeSpec(index: number) {
    this.vehiculo_a_crear.specs.splice(index, 1);
  }

  moveSpecUp(index: number) {
    if (index > 0) {
      const temp = this.vehiculo_a_crear.specs[index];
      this.vehiculo_a_crear.specs[index] = this.vehiculo_a_crear.specs[index - 1];
      this.vehiculo_a_crear.specs[index - 1] = temp;
    }
  }

  moveSpecDown(index: number) {
    if (index < this.vehiculo_a_crear.specs.length - 1) {
      const temp = this.vehiculo_a_crear.specs[index];
      this.vehiculo_a_crear.specs[index] = this.vehiculo_a_crear.specs[index + 1];
      this.vehiculo_a_crear.specs[index + 1] = temp;
    }
  }


  
      imagePreview;
  
      onFileSelected(event: any) {
        const file = event.target.files[0];
  
        if (!file) {
            return;
        }
  
        const maxSizeInMB = 2;
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  
        if (file.size > maxSizeInBytes) {
            Swal.fire('Archivo muy grande', `El archivo debe ser menor a ${maxSizeInMB}MB`, 'error');
            return;
        }
  
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
        if (!validTypes.includes(file.type)) {
            Swal.fire('Tipo de archivo no permitido', 'Solo se permiten imágenes (PNG, JPG, GIF)', 'error');
            return;
        }
  
        const reader = new FileReader();
        reader.onload = () => {
            this.imagePreview = reader.result;
        };
        reader.readAsDataURL(file);
  
        this.vehiculo_a_crear.imagen = file;
    }


    elimino_imagen: boolean = false;

  
    clearImage(): void {
  
      this.imagePreview = null;
      this.elimino_imagen = true;

  
      const fileInput = document.getElementById('imagenProducto') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
      }
    }
    

    pantallaHabilitada: boolean = false;
    airbagsHabilitada: boolean = false;

    onPantallaChange() {
      if (!this.pantallaHabilitada) {
        this.vehiculo_a_crear.pantalla = null; // Valor string
      } else if (typeof this.vehiculo_a_crear.pantalla !== 'number') {
        this.vehiculo_a_crear.pantalla = 0; // Limpiar si no hay número
      }
    }

    onAirbagsChange() {
      if (!this.airbagsHabilitada) {
        this.vehiculo_a_crear.airbags = null; // Valor string
      } else if (typeof this.vehiculo_a_crear.airbags !== 'number') {
        this.vehiculo_a_crear.airbags = 0;
      }
    }


    onVendidoChange() {
      if (!this.vehiculo_a_crear.vendido) {
        this.vehiculo_a_crear.date_vendido = ''; // limpiar cuando se desmarca
      }
    }



drop(event: CdkDragDrop<any[]>) {
  if (event.previousIndex === event.currentIndex) return;

  moveItemInArray(
    this.vehiculo_a_crear.fotos,
    event.previousIndex,
    event.currentIndex
  );

  // mantener imagen principal correcta
  if (this.mainImageIndex === event.previousIndex) {
    this.mainImageIndex = event.currentIndex;
  } else if (this.mainImageIndex === event.currentIndex) {
    this.mainImageIndex = event.previousIndex;
  }
}

 }
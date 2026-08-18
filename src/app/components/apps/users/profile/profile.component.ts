import { Component, OnInit } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from "@angular/common/http";
import Swal from 'sweetalert2';

import {
  ButtonsConfig,
  ButtonsStrategy,
  // GalleryService,
  Image,
  KS_DEFAULT_BTN_CLOSE,
  KS_DEFAULT_BTN_DOWNLOAD,
  KS_DEFAULT_BTN_EXTURL,
  KS_DEFAULT_BTN_FULL_SCREEN,
  ButtonEvent,
  ButtonType,
  PlainGalleryConfig,
  PlainGalleryStrategy,
  ModalGalleryService,
  PlainLibConfig,
  LineLayout,
  ModalGalleryRef,
  // AdvancedLayout,
} from '@ks89/angular-modal-gallery';

import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {

  public url: any;

  images: Image[] = [
    new Image(
      0,
      {
        img: 'assets/images/other-images/profile-style-img.png',
        extUrl: 'http://www.google.com'
      })
  ]
  images1: Image[] = [
    new Image(
      0,
      {
        img: 'assets/images/blog/img.png',
        extUrl: 'http://www.google.com'
      })
  ]

  constructor(private modalGalleryService: ModalGalleryService,
        private http: HttpClient
    
  ) {}

  libConfigPlainGalleryRow: PlainLibConfig = {
    plainGalleryConfig: {
      strategy: PlainGalleryStrategy.ROW,
      layout: new LineLayout({ width: '80px', height: '80px' }, { length: 2, wrap: true }, 'flex-start')
    }
  };

  onShow(id: number, index: number, images: Image[] = this.images): void {
    const dialogRef: ModalGalleryRef = this.modalGalleryService.open({
      id,
      images,
      currentImage: images[index]
    }) as ModalGalleryRef;
  }

  user;
  roles;
  editableUser;

   async datos_usuario() {
  
      const jwt = JSON.parse(localStorage.getItem("user")).jwt
      const data = new FormData()
      data.append('jwt', jwt)
      const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}UserAPI/get_info_by_session`, data))

      this.user = response.usuario;
      this.roles = response.roles;
      this.editableUser = response.usuario;
      console.log(response);
    
    }


  buttonsConfigDefault: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.DEFAULT
  };
  buttonsConfigSimple: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.SIMPLE
  };
  buttonsConfigAdvanced: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.ADVANCED
  };
  buttonsConfigFull: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.FULL
  };
  buttonsConfigCustom: ButtonsConfig = {
    visible: true,
    strategy: ButtonsStrategy.CUSTOM,
    buttons: [
      KS_DEFAULT_BTN_FULL_SCREEN,
      KS_DEFAULT_BTN_EXTURL,
      KS_DEFAULT_BTN_DOWNLOAD,
      KS_DEFAULT_BTN_CLOSE
    ]
  };



  private getCurrentIndexCustomLayout(image: Image, images: Image[]): number {
    return image ? images.indexOf(image) : -1;
  };
  onButtonAfterHook(event: ButtonEvent) {
    if (!event || !event.button) {
      return;
    }
  }

  onCustomButtonBeforeHook(event: ButtonEvent, galleryId: number | undefined) {
    if (!event || !event.button) {
      return;
    }

    if (event.button.type === ButtonType.CUSTOM) {
      this.addRandomImage();

      setTimeout(() => {
        // this.galleryService.openGallery(galleryId, this.images.length - 1);
      }, 0);
    }
  }

  onCustomButtonAfterHook(event: ButtonEvent, galleryId: number | undefined) {
    if (!event || !event.button) {
      return;
    }
  }

  addRandomImage() {
    const imageToCopy: Image = this.images[Math.floor(Math.random() * this.images.length)];
    const newImage: Image = new Image(this.images.length - 1 + 1, imageToCopy.modal, imageToCopy.plain);
    this.images = [...this.images, newImage];
  }

  //FileUpload
  readUrl(event: any) {
    if (event.target.files.length === 0)
      return;
    //Image upload validation
    var mimeType = event.target.files[0].type;
    if (mimeType.match(/image\/*/) == null) {
      return;
    }
    // Image upload
    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
    reader.onload = (_event) => {
      this.url = reader.result;
    }
  }

  isEditing = false;

  editName() {
    console.log('Editando nombre');
    this.isEditing = true;
    this.editableUser = { ...this.user }; // Restaurar valores actuales
  }

  async saveName() {
    console.log('Guardando cambios');
    this.user = { ...this.editableUser }; // Guardar los cambios

    const jwt = JSON.parse(localStorage.getItem("user")).jwt

    const data = new FormData()
    data.append('jwt', jwt)
    data.append('user_id', this.user.id);
    data.append('name', this.user.name);
    data.append('last_name', this.user.last_name);

    const response = <any>await lastValueFrom(this.http.post(`${environment.url_api}UserAPI/update_name_user`, data))


    this.isEditing = false;
  }

  cancelEdit() {
    console.log('Cancelando edición');
    this.isEditing = false;
  }

  ngOnInit() {

    this.datos_usuario();
   }


   isResettingPassword = false;
   password = { old: '', new: '' };
 
   resetPassword() {
     console.log('Mostrando campos para cambiar contraseña');
     this.isResettingPassword = true;
   }
 

   async savePassword() {
    console.log('Guardando nueva contraseña:', this.password);

    const data = new FormData();
    const jwt = JSON.parse(localStorage.getItem("user")).jwt;
    data.append('jwt', jwt);
    data.append('old_password', this.password.old);
    data.append('new_password', this.password.new);

    try {
      const response: any = await lastValueFrom(this.http.post(`${environment.url_api}UserAPI/reset_password`, data));

      if (response.success) {
        Swal.fire({
          title: 'Éxito',
          text: response.message,
          icon: 'success',
          confirmButtonText: 'Aceptar'
        });

        this.isResettingPassword = false;
        this.password = { old: '', new: '' }; // Resetear campos
      } else {
        Swal.fire({
          title: 'Error',
          text: response.message,
          icon: 'error',
          confirmButtonText: 'Intentar de nuevo'
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Hubo un problema con la solicitud. Inténtelo nuevamente.',
        icon: 'error',
        confirmButtonText: 'Cerrar'
      });
    }

  
  }
 
   cancelReset() {
     console.log('Cancelando cambio de contraseña');
     this.isResettingPassword = false;
     this.password = { old: '', new: '' }; // Resetea los campos
   }
}


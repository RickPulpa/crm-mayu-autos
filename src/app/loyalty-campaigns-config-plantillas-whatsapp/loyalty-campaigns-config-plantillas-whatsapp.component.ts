import { Component, OnInit } from '@angular/core';
import { TemplateAddModalWhatsappComponent } from '../template-add-modal-whatsapp/template-add-modal-whatsapp.component';
import { TemplateEditModalWhatsappComponent } from '../template-edit-modal-whatsapp/template-edit-modal-whatsapp.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TemplateService } from '../shared/services/template.service';


@Component({
  selector: 'app-loyalty-campaigns-config-plantillas-whatsapp',
  templateUrl: './loyalty-campaigns-config-plantillas-whatsapp.component.html',
  styleUrls: ['./loyalty-campaigns-config-plantillas-whatsapp.component.scss']
})
export class LoyaltyCampaignsConfigPlantillasWhatsappComponent implements OnInit {



  templates = [
  ]

  constructor(
    private modalService: NgbModal,
    private templateService: TemplateService
  ) { }

  ngOnInit(): void {
    this.load_templates()
  }

  async load_templates() {
    const res = <any>await this.templateService.get_all_templates_whatsapp()
    if (res.success) {
      this.templates = res.templates
    }
  }

  ver_template(template_id) {
    const dialogRef = this.modalService.open(TemplateEditModalWhatsappComponent, {
      size: 'xl'
    });

    dialogRef.componentInstance.template_id = template_id

    dialogRef.result.then(
      (data) => {
        console.log(data)
      },
      (reason) => {
        console.log('Modal cerrado con motivo:', reason);
      }
    );
  }

  subir_plantilla() {
    const dialogRef = this.modalService.open(TemplateAddModalWhatsappComponent, {
      size: 'xl'
    });

    dialogRef.componentInstance.data = {
      nombres: 'ricardo',
      apellidos: 'garcia'
    };

    dialogRef.result.then(
      (data) => {
        if (data.success) {
          this.load_templates()
        }
      },
      (reason) => {
        console.log('Modal cerrado con motivo:', reason);
      }
    );
  }


}

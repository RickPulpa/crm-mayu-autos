import { Component, OnInit } from '@angular/core';
import { AudienceService } from '../shared/services/audience.service';
@Component({
  selector: 'app-loyalty-campaigns-audience',
  templateUrl: './loyalty-campaigns-audience.component.html',
  styleUrls: ['./loyalty-campaigns-audience.component.scss']
})
export class LoyaltyCampaignsAudienceComponent implements OnInit {

  protected audiences = []

  constructor(
    protected audienceService: AudienceService
  ) { }

  async ngOnInit() {
    this.loadAudiences()
  }


  async loadAudiences() {
    const res = <any>await this.audienceService.get_all_audiences__disponibles()
    if (res.success) {
      this.audiences = res.audiences
      console.log(this.audiences)
    }
  }
}
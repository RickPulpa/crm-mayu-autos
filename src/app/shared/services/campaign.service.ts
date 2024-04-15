import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { lastValueFrom } from 'rxjs'
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})

export class CampaignService {

    constructor(private http: HttpClient) { }

    async get_all_campaign() {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/get_all_campaigns`, data));
        return response
    }

    async makeCampaign(campaign_data) {
        const data = new FormData()
        data.append('jwt', JSON.parse(localStorage.getItem("user")).jwt)
        data.append('data', JSON.stringify(campaign_data))
        const response = await lastValueFrom(this.http.post(`${environment.url_api}CampaignAPI/makeCampaign`, data));
        return response
    }

}

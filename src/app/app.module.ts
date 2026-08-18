import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DragulaModule } from 'ng2-dragula';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SharedModule } from "./shared/shared.module";
import { AppRoutingModule } from './app-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ToastrModule } from 'ngx-toastr';
import { NgSelectModule } from '@ng-select/ng-select';
// // for HttpClient import:
import { LoadingBarHttpClientModule } from '@ngx-loading-bar/http-client';
// // for Router import:
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
// // for Core import:
import { LoadingBarModule } from '@ngx-loading-bar/core';




// import { AuthService } from './shared/services/firebase/auth.service';
import { CampusService } from './shared/services/campus.service'
import { LeadsService } from './shared/services/leads.service'
import { AudienceService } from './shared/services/audience.service'
import { EncuestaService } from './shared/services/encuesta.service'
import { TemplateService } from './shared/services/template.service'
import { CampaignService } from './shared/services/campaign.service'

import { UsersService } from './logueo/users.service'
import { AdminGuard } from './shared/guard/admin.guard';
import { SecureInnerPagesGuard } from './shared/guard/SecureInnerPagesGuard.guard';
import { CookieService } from 'ngx-cookie-service';
import { AngularFireModule } from "@angular/fire/compat";
import { AngularFireAuthModule } from "@angular/fire/compat/auth";

import { environment } from '../environments/environment';
import { AngularFirestoreModule } from '@angular/fire/compat/firestore';


/** FULL CALENDAR */
import { FullCalendarModule } from '@fullcalendar/angular';


import { AppComponent } from './app.component';
import { LoginComponent } from './auth/login/login.component';

import { OverlayModule } from '@angular/cdk/overlay';
import { LeadsComponent } from './components/leads/leads.component';
import { SelectTiendaComponent } from './components/select-tienda/select-tienda.component';

import { DataTablesModule } from "angular-datatables";
import { LeadDetalleComponent } from './components/lead-detalle/lead-detalle.component';
import { ReportesComponent } from './reportes/reportes.component';
import { AsesorSelectTiendaComponent } from './asesor-select-tienda/asesor-select-tienda.component';
import { ChartModule } from 'angular-highcharts';

import { NgxChartsModule } from '@swimlane/ngx-charts';
import { RegistrarPedidoComponent } from './components/registrar-pedido/registrar-pedido.component';
import { ColaDeRequerimientoComponent } from './components/cola-de-requerimiento/cola-de-requerimiento.component';
import { RegistrosComponent } from './components/registros/registros.component';
import { LeadWhatsappComponent } from './components/lead-whatsapp/lead-whatsapp.component';
import { LeadMailComponent } from './components/lead-mail/lead-mail.component';
import { UsersComponent } from './components/users/users.component';
import { UsersDescansoComponent } from './components/users-descanso/users-descanso.component';
import { UsersActividadComponent } from './components/users-actividad/users-actividad.component';
import { ConcesionariosComponent } from './components/concesionarios/concesionarios.component';
import { DashboardSesionComponent } from './components/dashboard-sesion/dashboard-sesion.component';
import { ModalAddConcesionarioComponent } from './components/modales-generados/modal-add-concesionario/modal-add-concesionario.component';
import { VincularUsuarioConcesionarioComponent } from './components/modales-generados/vincular-usuario-concesionario/vincular-usuario-concesionario.component';
import { SendCotizacionComponent } from './components/modales-generados/send-cotizacion/send-cotizacion.component';

import { NgxDropzoneModule } from 'ngx-dropzone';
import { LeadHistoryInfoComponent } from './components/modales-generados/lead-history-info/lead-history-info.component';
import { CreateLeadComponent } from './create-lead/create-lead.component';
import { ModalCreateLeadComponent } from './modal-create-lead/modal-create-lead.component';
import { ModalCreateUserComponent } from './modal-create-user/modal-create-user.component';
import { JefeSelectTiendaComponent } from './jefe-select-tienda/jefe-select-tienda.component';
import { ChangeStoreComponent } from './change-store/change-store.component';
import { ModalReasignarLeadComponent } from './modal-reasignar-lead/modal-reasignar-lead.component';
import { ModalReasignarmasivoLeadComponent } from './modal-reasignarmasivo-lead/modal-reasignarmasivo-lead.component';
import { DashboardUsuariosHoraActividadComponent } from './dashboard-usuarios-hora-actividad/dashboard-usuarios-hora-actividad.component';
import { DashboardUsuariosDiasConexionComponent } from './dashboard-usuarios-dias-conexion/dashboard-usuarios-dias-conexion.component';
import { DashboardHistorialUsuarioActividadesComponent } from './dashboard-historial-usuario-actividades/dashboard-historial-usuario-actividades.component';
import { DashboardUsuarioTiempoPromedioComponent } from './dashboard-usuario-tiempo-promedio/dashboard-usuario-tiempo-promedio.component';
import { DashboardUsuarioPorcentajesComponent } from './dashboard-usuario-porcentajes/dashboard-usuario-porcentajes.component';
import { DashboardUsuarioCantidadesLeadComponent } from './dashboard-usuario-cantidades-lead/dashboard-usuario-cantidades-lead.component';
import { DashboardCantidadLeadPorStatusComponent } from './dashboard-cantidad-lead-por-status/dashboard-cantidad-lead-por-status.component';
import { DashboardCantidadLeadPorFuenteComponent } from './dashboard-cantidad-lead-por-fuente/dashboard-cantidad-lead-por-fuente.component';
import { DashboardLeadsPorConcesionarioComponent } from './dashboard-leads-por-concesionario/dashboard-leads-por-concesionario.component';
import { DashboardUserComparativaComponent } from './dashboard-user-comparativa/dashboard-user-comparativa.component';
import { HistoryComunicationComponent } from './history-comunication/history-comunication.component';
import { ModalLlamadasTelefonicasDetailComponent } from './modal-llamadas-telefonicas-detail/modal-llamadas-telefonicas-detail.component';
import { ModalCorreoDetailComponent } from './modal-correo-detail/modal-correo-detail.component';
import { ModalSeeUtmsHistoryComponent } from './modal-see-utms-history/modal-see-utms-history.component';
import { DashboardModelosCotizadosComponent } from './dashboard-modelos-cotizados/dashboard-modelos-cotizados.component';
import { DashboardModelosCotizadosDetalleModeloComponent } from './dashboard-modelos-cotizados-detalle-modelo/dashboard-modelos-cotizados-detalle-modelo.component';
import { ModalProgramarLlamadaComponent } from './modal-programar-llamada/modal-programar-llamada.component';
import { ModalProgramarLlamadaHourpickerComponent } from './modal-programar-llamada-hourpicker/modal-programar-llamada-hourpicker.component';
import { NotificacionesComponent } from './notificaciones/notificaciones.component';
import { LoyaltyCampaignsComponent } from './loyalty-campaigns/loyalty-campaigns.component';
import { LoyaltyCampaignsAddComponent } from './loyalty-campaigns-add/loyalty-campaigns-add.component';
import { LoyaltyCampaignsDetailComponent } from './loyalty-campaigns-detail/loyalty-campaigns-detail.component';
import { LoyaltyCampaignsConfigComponent } from './loyalty-campaigns-config/loyalty-campaigns-config.component';
import { LoyaltyCampaignsConfigReportesComponent } from './loyalty-campaigns-config-reportes/loyalty-campaigns-config-reportes.component';
import { LoyaltyCampaignsConfigPlantillasComponent } from './loyalty-campaigns-config-plantillas/loyalty-campaigns-config-plantillas.component';
import { LoyaltyCampaignsConfigCampaigntypeComponent } from './loyalty-campaigns-config-campaigntype/loyalty-campaigns-config-campaigntype.component';
import { LoyaltyCampaignsAudienceComponent } from './loyalty-campaigns-audience/loyalty-campaigns-audience.component';
import { LoyaltyCampaignsAudienceAddFromCrmComponent } from './loyalty-campaigns-audience-add-from-crm/loyalty-campaigns-audience-add-from-crm.component';
import { LoyaltyCampaignsAudienceAddFromExcelComponent } from './loyalty-campaigns-audience-add-from-excel/loyalty-campaigns-audience-add-from-excel.component';
import { NpsComponent } from './nps/nps.component';
import { NpsAddComponent } from './nps-add/nps-add.component';
import { NpsAddDatoPersonalModalComponent } from './nps-add-dato-personal-modal/nps-add-dato-personal-modal.component';
import { NpsEditDatoPersonalModalComponent } from './nps-edit-dato-personal-modal/nps-edit-dato-personal-modal.component';
import { TemplateAddModalComponent } from './template-add-modal/template-add-modal.component';
import { TemplateEditModalComponent } from './template-edit-modal/template-edit-modal.component';
import { ModalSelectTemplateComponent } from './modal-select-template/modal-select-template.component';
import { ModalPreviewTemplateLoyaltyComponent } from './modal-preview-template-loyalty/modal-preview-template-loyalty.component';
import { ReportesAntiguosComponent } from './reportes-antiguos/reportes-antiguos.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { TemplatesPickerComponent } from './templates-picker/templates-picker.component';
import { TemplatesMetaComponent } from './templates-meta/templates-meta.component';
import { CampaignTypePickerComponent } from './campaign-type-picker/campaign-type-picker.component';

import { LoyaltyCampaignsWhatsappComponent } from './loyalty-campaigns-whatsapp/loyalty-campaigns-whatsapp.component';
import { LoyaltyCampaignsWhatsappAddComponent } from './loyalty-campaigns-whatsapp-add/loyalty-campaigns-whatsapp-add.component';
import { AudienceTypePickerComponent } from './audience-type-picker/audience-type-picker.component';
import { LoyaltyCampaignsTemplatesComponent } from './loyalty-campaigns-templates/loyalty-campaigns-templates.component';
import { LoyaltyCampaignsConfigPlantillasWhatsappComponent } from './loyalty-campaigns-config-plantillas-whatsapp/loyalty-campaigns-config-plantillas-whatsapp.component';
import { TemplateEditModalWhatsappComponent } from './template-edit-modal-whatsapp/template-edit-modal-whatsapp.component';
import { TemplateAddModalWhatsappComponent } from './template-add-modal-whatsapp/template-add-modal-whatsapp.component';
import { ModalSelectWhatsappTemplateComponent } from './modal-select-whatsapp-template/modal-select-whatsapp-template.component';
import { ModalPreviewTemplateLoyaltyWhatsappComponent } from './modal-preview-template-loyalty-whatsapp/modal-preview-template-loyalty-whatsapp.component';

import { CampaignWhatsappAddComponent } from './campaign-whatsapp-add/campaign-whatsapp-add.component';
import { LoyaltyBlackListComponent } from './loyalty-black-list/loyalty-black-list.component';
import { ImportBlackListComponent } from './import-black-list/import-black-list.component';
import { LoyaltyCampaignsSmsComponent } from './loyalty-campaigns-sms/loyalty-campaigns-sms.component';
import { LoyaltyCampaignsSmsAddComponent } from './loyalty-campaigns-sms-add/loyalty-campaigns-sms-add.component';
import { ReporteConsumoComponent } from './reporte-consumo/reporte-consumo.component';
import { ModalPreviewTemplateLoyaltySMSComponent } from './modal-preview-template-loyalty-sms/modal-preview-template-loyalty-sms.component';
import { ModelosSemiNuevosComponent } from './modelos-semi-nuevos/modelos-semi-nuevos.component';
import { CreateModeloSemiNuevoComponent } from './create-modelo-semi-nuevo/create-modelo-semi-nuevo.component';
import { EditModeloSemiNuevoComponent } from './edit-modelo-semi-nuevo/edit-modelo-semi-nuevo.component';
import { TiendasModelosSemiNuevosComponent } from './tiendas-modelos-semi-nuevos/tiendas-modelos-semi-nuevos.component';
import { LeadsSemiNuevosComponent } from './leads-semi-nuevos/leads-semi-nuevos.component';
import { SelectTiendaLeadsSemiNuevosComponent } from './select-tienda-leads-semi-nuevos/select-tienda-leads-semi-nuevos.component';
import { LeadsDetalleSemiNuevosComponentComponent } from './leads-detalle-semi-nuevos-component/leads-detalle-semi-nuevos-component.component';
import { ModalLlamadaComponentComponent } from './modal-llamada-component/modal-llamada-component.component';
import { ModalLlamadaComponent } from './modal-llamada/modal-llamada.component';
import { HistoryComunicationSemiNuevosComponent } from './history-comunication-semi-nuevos/history-comunication-semi-nuevos.component';
import { ModalLlamadasTelefonicasDetailSemiNuevosComponent } from './modal-llamadas-telefonicas-detail-semi-nuevos/modal-llamadas-telefonicas-detail-semi-nuevos.component';
import { ModalProgramarLLamadaSemiNueviComponent } from './modal-programar-llamada-semi-nuevi/modal-programar-llamada-semi-nuevi.component';
import { ModalProgramarLLamadaSemiNuevoComponent } from './modal-programar-llamada-semi-nuevo/modal-programar-llamada-semi-nuevo.component';
import { TableDetalleLeadComponent } from './table-detalle-lead/table-detalle-lead.component';
import { ModalLlamadaLeadComponent } from './components/modal-llamada-lead/modal-llamada-lead.component';
import { AjustesComponent } from './components/ajustes/ajustes.component';
import { SeminuevosModeloAddFromExcelComponent } from './seminuevos-modelo-add-from-excel/seminuevos-modelo-add-from-excel.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LogicGoteoTiendasComponent } from './logic-goteo-tiendas/logic-goteo-tiendas.component';
import { LogicGoteoComponent } from './logic-goteo/logic-goteo.component';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, "./assets/i18n/", ".json");
}

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    LeadsComponent,
    SelectTiendaComponent,
    LeadDetalleComponent,
    ReportesComponent,
    AsesorSelectTiendaComponent,
    RegistrarPedidoComponent,
    ColaDeRequerimientoComponent,
    RegistrosComponent,
    LeadWhatsappComponent,
    LeadMailComponent,
    UsersComponent,
    UsersDescansoComponent,
    UsersActividadComponent,
    ConcesionariosComponent,
    DashboardSesionComponent,
    ModalAddConcesionarioComponent,
    VincularUsuarioConcesionarioComponent,
    SendCotizacionComponent,
    LeadHistoryInfoComponent,
    CreateLeadComponent,
    ModalCreateLeadComponent,
    ModalCreateUserComponent,
    JefeSelectTiendaComponent,
    ChangeStoreComponent,
    ModalReasignarLeadComponent,
    ModalReasignarmasivoLeadComponent,
    DashboardUsuariosHoraActividadComponent,
    DashboardUsuariosDiasConexionComponent,
    DashboardHistorialUsuarioActividadesComponent,
    DashboardUsuarioTiempoPromedioComponent,
    DashboardUsuarioPorcentajesComponent,
    DashboardUsuarioCantidadesLeadComponent,
    DashboardCantidadLeadPorStatusComponent,
    DashboardCantidadLeadPorFuenteComponent,
    DashboardLeadsPorConcesionarioComponent,
    DashboardUserComparativaComponent,
    HistoryComunicationComponent,
    ModalLlamadasTelefonicasDetailComponent,
    ModalCorreoDetailComponent,
    ModalSeeUtmsHistoryComponent,
    DashboardModelosCotizadosComponent,
    DashboardModelosCotizadosDetalleModeloComponent,
    ModalProgramarLlamadaComponent,
    ModalProgramarLlamadaHourpickerComponent,
    NotificacionesComponent,
    LoyaltyCampaignsComponent,
    LoyaltyCampaignsAddComponent,
    LoyaltyCampaignsDetailComponent,
    LoyaltyCampaignsConfigComponent,
    LoyaltyCampaignsConfigReportesComponent,
    LoyaltyCampaignsConfigPlantillasComponent,
    LoyaltyCampaignsConfigCampaigntypeComponent,
    LoyaltyCampaignsAudienceComponent,
    LoyaltyCampaignsAudienceAddFromCrmComponent,
    LoyaltyCampaignsAudienceAddFromExcelComponent,
    NpsComponent,
    NpsAddComponent,
    NpsAddDatoPersonalModalComponent,
    NpsEditDatoPersonalModalComponent,
    TemplateAddModalComponent,
    TemplateEditModalComponent,
    ModalSelectTemplateComponent,
    ModalPreviewTemplateLoyaltyComponent,
    ReportesAntiguosComponent,
    NotFoundComponent,
    TemplatesPickerComponent,
    TemplatesMetaComponent,

    LoyaltyCampaignsWhatsappComponent,
    LoyaltyCampaignsWhatsappAddComponent,
    AudienceTypePickerComponent,
    LoyaltyCampaignsTemplatesComponent,
    LoyaltyCampaignsConfigPlantillasWhatsappComponent,
    TemplateEditModalWhatsappComponent,
    TemplateAddModalWhatsappComponent,
    ModalSelectWhatsappTemplateComponent,
    ModalPreviewTemplateLoyaltyWhatsappComponent,

    CampaignTypePickerComponent,
    CampaignWhatsappAddComponent,
    LoyaltyBlackListComponent,
    ImportBlackListComponent,
    LoyaltyCampaignsSmsComponent,
    LoyaltyCampaignsSmsAddComponent,
    ReporteConsumoComponent,
    ModalPreviewTemplateLoyaltySMSComponent,
    ModelosSemiNuevosComponent,
    CreateModeloSemiNuevoComponent,
    EditModeloSemiNuevoComponent,
    TiendasModelosSemiNuevosComponent,
    LeadsSemiNuevosComponent,
    SelectTiendaLeadsSemiNuevosComponent,
    LeadsDetalleSemiNuevosComponentComponent,
    ModalLlamadaComponentComponent,
    ModalLlamadaComponent,
    HistoryComunicationSemiNuevosComponent,
    ModalLlamadasTelefonicasDetailSemiNuevosComponent,
    ModalProgramarLLamadaSemiNueviComponent,
    ModalProgramarLLamadaSemiNuevoComponent,
    TableDetalleLeadComponent,
    ModalLlamadaLeadComponent,
    AjustesComponent,
    SeminuevosModeloAddFromExcelComponent,
    LogicGoteoTiendasComponent,
    LogicGoteoComponent
  ],
  imports: [
    DragDropModule,
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    OverlayModule,
    DataTablesModule,
    SharedModule,
    AppRoutingModule,
    HttpClientModule,
    NgSelectModule,
    NgxChartsModule,
    NgbModule,
    ChartModule,
    NgxDropzoneModule,
    ToastrModule.forRoot(),
    DragulaModule.forRoot(),
    AngularFireModule.initializeApp(environment.firebase),
    AngularFirestoreModule,
    AngularFireAuthModule,
    FullCalendarModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      },
    }),
    //     // for HttpClient use:
    LoadingBarHttpClientModule,
    //     // for Router use:
    LoadingBarRouterModule,
    //     // for Core use:
    LoadingBarModule
  ],
  providers: [UsersService, AdminGuard, SecureInnerPagesGuard, CookieService, CampusService, LeadsService, AudienceService, EncuestaService, TemplateService, CampaignService],
  bootstrap: [AppComponent]
})
export class AppModule { }

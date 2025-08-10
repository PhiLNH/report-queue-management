import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AthenaConfirmationModalService } from '@eduloginc/athena-ui/modal';
import { TranslateService } from '@ngx-translate/core';
import { ColDef } from 'ag-grid-community';
import { CancelButtonRendererComponent } from '../cancel-button-renderer/cancel-button-renderer.component';
import { ReportQueueManagementService } from '../services/report-queue-management.service';

@Component({
  selector: 'selector-report-queue-management-detail-panel',
  templateUrl: './report-queue-management-detail-panel.component.html',
  styleUrls: ['./report-queue-management-detail-panel.component.scss'],
  providers: [],
})

export class ReportQueueManagementDetailPanelComponent implements OnInit {

  @Output() changePriority = new EventEmitter<any>();
  @Output() moveQueue = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<any>();

  colDefs: ColDef[] = [];

  constructor(
    public reportQueueManagementService: ReportQueueManagementService,
    private confirmationService: AthenaConfirmationModalService,
    private translate: TranslateService,
  ) { }

  public async ngOnInit(): Promise<void> {
    this.renderColDefs();
  }

  public ngOnDestroy(): void { }

  private renderColDefs(): void {
    this.colDefs = [
      { field: 'reportType', headerName: '' },
      { field: 'reportName', headerName: '' },
      { field: 'scheduledType', headerName: '', cellRenderer: (params: any) => this.translate.instant(`app.modules.athena.custom-report.${params.data?.scheduledType}`) },
      { field: 'scheduledTime', headerName: '', cellRenderer: (params: any) => !!params.data?.scheduledTime ? new Date(params.data?.scheduledTime).toLocaleString() : '' },
      { field: 'runAtTime', headerName: '', cellRenderer: (params: any) => !!params.data?.runAtTime ? new Date(params.data?.runAtTime).toLocaleString() : '' },
      { field: 'nextRunTime', headerName: '', cellRenderer: (params: any) => !!params.data?.nextRunTime ? new Date(params.data?.nextRunTime).toLocaleString() : '' },
      { field: 'userName', headerName: '', hide: true },
      { field: 'userEmail', headerName: '', hide: true },
      { field: 'dataAreaName', headerName: '', hide: true },
      { field: 'cancel', headerName: '',
        cellRendererParams: { onClick: this.cancelJob.bind(this) },
        cellRenderer: CancelButtonRendererComponent,
        cellStyle: { 'text-align': 'center' },
        width: 80,
        filter: false,
        sortable: false,
      },
    ].map((colDef: ColDef) => {
      colDef.headerName = this.translate.instant(`${this.reportQueueManagementService.i18Path}colDefs.${colDef.field}`);
      return colDef;
    });
  }

  onChangePriority(): void {
    this.changePriority.emit();
  }

  onMoveQueue(): void {
    this.moveQueue.emit();
  }

  cancelJob(data: any): void {
    const id = data?.rowData?.id;
    if (!id) {
      this.confirmationService.warning(this.translate.instant(`${this.reportQueueManagementService.i18Path}error.noJobId`));
      return;
    };
    this.confirmationService.confirm(
      this.translate.instant(`${this.reportQueueManagementService.i18Path}cancelJob`)
    ).then(() => {
      this.reportQueueManagementService.startSpinner = true;
      this.reportQueueManagementService.cancelJobWithAdminMode(id)
        .then(() => {
          this.confirmationService.success(this.translate.instant(`${this.reportQueueManagementService.i18Path}success.cancelJob`));
        })
        .catch((error) => {
          console.error('Error canceling job:', error);
          this.confirmationService.error(this.translate.instant(`${this.reportQueueManagementService.i18Path}error.cancelJob`));
          this.reportQueueManagementService.stopSpinner = true;
        }).
        finally(() => {
          this.reportQueueManagementService.stopSpinner = true;
        });
    }).catch(() => { });
  }

}

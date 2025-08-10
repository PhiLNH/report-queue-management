import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ReportQueueManagementService } from '../services/report-queue-management.service';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'selector-report-queue-management-data-panel',
  templateUrl: './report-queue-management-data-panel.component.html',
  styleUrls: ['./report-queue-management-data-panel.component.scss'],
  providers: [],
})

export class ReportQueueManagementDataPanelComponent implements OnInit {

  @Output() selectedQueue = new EventEmitter<any>();

  colDefs: any[] = [];

  constructor(
    public reportQueueManagementService: ReportQueueManagementService,
    private translateService: TranslateService,
  ) { }

  public async ngOnInit(): Promise<void> {
    this.initColDefs();
  }

  public ngOnDestroy(): void { }

  public initColDefs(): void {
    this.colDefs = [
      {
        field: 'id',
        headerName: this.translateService.instant('report-queue-management.poolName'),
        cellRenderer: (params: any) => this.translateService.instant(`report-queue-management.queue`, {index: params.rowIndex + 1})
      },
      {
        field: 'poolName',
        headerName: this.translateService.instant('report-queue-management.poolType'),
        cellRenderer: (params: any) => this.translateService.instant(`report-queue-management.${params.data?.poolName?.toLowerCase()}`)
      },
    ];
  }

  public onSelectedRows(rows: any): void {
    this.selectedQueue.emit(rows?.data);
  }
}

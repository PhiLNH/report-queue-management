import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { AthenaCommonModule } from '@eduloginc/athena-ui/common';
import { AthenaGridModule } from '@eduloginc/athena-ui/grid';
import { AthenaButtonModule } from '@eduloginc/athena-ui/button';
import { AthenaLayoutModule } from '@eduloginc/athena-ui/layout';
import { AthenaInputModule } from '@eduloginc/athena-ui/input';
import { AthenaSelectionModule } from '@eduloginc/athena-ui/athena-selection';
import { AthenaDatePickerModule } from '@eduloginc/athena-ui/date-picker';
import { SearchWidgetV2Module } from 'app/modules/components/search/searchwidgetv2/module';
import { ReportQueueManagementRoutingModule } from './report-queue-management.routing';
import { ReportQueueManagementComponent } from './report-queue-management.component';
import { ReportQueueManagementDataPanelComponent } from './data-panel/report-queue-management-data-panel.component';
import { ReportQueueManagementChangePriorityPanelComponent } from './change-priority-panel/report-queue-management-change-priority-panel.component';
import { ReportQueueManagementDetailPanelComponent } from './detail-panel/report-queue-management-detail-panel.component';
import { ReportQueueManagementService } from './services/report-queue-management.service';
import { CancelButtonRendererComponent } from './cancel-button-renderer/cancel-button-renderer.component';

@NgModule({
  declarations: [
    ReportQueueManagementComponent,
    ReportQueueManagementDataPanelComponent,
    ReportQueueManagementChangePriorityPanelComponent,
    ReportQueueManagementDetailPanelComponent,
    CancelButtonRendererComponent
  ],
  imports: [
    CommonModule,
    DragDropModule,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    ReportQueueManagementRoutingModule,
    AthenaCommonModule,
    AthenaLayoutModule,
    AthenaGridModule,
    AthenaButtonModule,
    AthenaInputModule,
    AthenaSelectionModule,
    SearchWidgetV2Module,
    AthenaDatePickerModule,
    NgbModalModule,
    NgbTooltipModule,
    NgSelectModule,
    DragDropModule,
  ],
  providers: [
    ReportQueueManagementService,
  ],
})
export class ReportQueueManagementModule { }

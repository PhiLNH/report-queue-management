import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ReportQueueManagementComponent } from './report-queue-management.component';

const routes: Routes = [
  { path: '', component: ReportQueueManagementComponent, pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportQueueManagementRoutingModule { }

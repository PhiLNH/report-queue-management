import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-cancel-button-renderer',
  template: `
  <i class="fas fa-times" style="cursor: pointer; color: red;" (click)="onClick($event)"></i>
  `
})
export class CancelButtonRendererComponent implements ICellRendererAngularComp {
  private params: any;

agInit(params: any): void {
    this.params = params;
  }

  refresh(params: ICellRendererParams): boolean {
    return false;
  }

  onClick(event: any) {
    if (this.params.onClick instanceof Function) {
      const params = {
        event: event,
        rowData: this.params.node.data
      }
      this.params.onClick(params);
    }
  }
}

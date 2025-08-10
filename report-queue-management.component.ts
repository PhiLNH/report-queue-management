import { Component, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { AthenaLoadingService } from '@eduloginc/athena-ui/common';
import { TranslateService } from '@ngx-translate/core';
import { ReportQueueManagementService } from './services/report-queue-management.service';
import { Queue } from './model/queue.model';
import { isEmpty } from 'lodash';
import { AthenaConfirmationModalService } from '@eduloginc/athena-ui/modal';
import { MODE } from './constant';
import { QueueDetail } from './model/queue-detail.model';

@Component({
  selector: 'app-report-queue-management',
  templateUrl: './report-queue-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReportQueueManagementComponent implements OnDestroy {

  constructor(
    public reportQueueManagementService: ReportQueueManagementService,
    private changeDetector: ChangeDetectorRef,
    private loadingService: AthenaLoadingService,
    private translateService: TranslateService,
    private confirmationService: AthenaConfirmationModalService,
  ) { }

  public ngOnInit(): void { }
  public ngAfterViewInit(): void {
    this.loadingService.start();
    setTimeout(() => {

      this.changeDetector.detectChanges();
      this.loadingService.stop();
      this.getQueues();
    }, 2000);
  }

  public ngOnDestroy(): void {
  }

  public async getQueues(): Promise<void> {
    this.reportQueueManagementService.startSpinner = true;
    await this.reportQueueManagementService.getQueues()
      .then((res: any) => {
        this.reportQueueManagementService.queues$
          .next(res?.value?.map((item: Queue) => ({ ...item })));
      }).catch((error: any) => {
        console.error(error);
        this.reportQueueManagementService.stopSpinner = true;
      }).finally(() => {
        this.reportQueueManagementService.stopSpinner = true;
      });
  }

  public onSelectedQueue(queue: Queue): void {
    this.reportQueueManagementService.selectedQueue$.next(queue);
    this.reportQueueManagementService.startSpinner = true;
    this.reportQueueManagementService.getQueueDetails(queue?.id)
      .then((res: any) => {
        const queueDetails = res?.value?.map((item: QueueDetail) => ({ ...item })) || [];
        this.reportQueueManagementService.queueDetails$.next(queueDetails);
        this.reportQueueManagementService.populateQueue(queue.poolName.toLowerCase(), queueDetails);
      }).catch((error: any) => {
        console.error(error);
        this.reportQueueManagementService.stopSpinner = true;
      }).finally(() => {
        this.reportQueueManagementService.stopSpinner = true;
      });
  }

  onChangePriority(): void {
    const currentQueue = this.reportQueueManagementService.selectedQueue$.getValue();
    if (isEmpty(currentQueue)) {
      return this.confirmationService.warning(this.translateService.instant('report-queue-management.error.noQueueSelected'));
    }
    this.reportQueueManagementService.currentMode$.next(MODE.CHANGE_PRIORITY);
  }

  onMoveQueue(): void {
    this.reportQueueManagementService.currentMode$.next(MODE.MOVE_QUEUE);

    const queues = this.reportQueueManagementService.queues$.getValue();
    const manualQueue = queues.find(q => q.poolName.toLowerCase() === 'manual');
    const prioritizedQueue = queues.find(q => q.poolName.toLowerCase() === 'prioritized');

    if (manualQueue) {
      this.reportQueueManagementService.getQueueDetails(manualQueue.id)
        .then(res => {
          const queueDetails = res?.value?.map((item: QueueDetail) => ({ ...item })) || [];
          this.reportQueueManagementService.populateQueue('manual', queueDetails);
        }).catch(err => console.error('Failed to get manual queue details', err));
    }

    if (prioritizedQueue) {
      this.reportQueueManagementService.getQueueDetails(prioritizedQueue.id)
        .then(res => {
          const queueDetails = res?.value?.map((item: QueueDetail) => ({ ...item })) || [];
          this.reportQueueManagementService.populateQueue('prioritized', queueDetails);
        }).catch(err => console.error('Failed to get prioritized queue details', err));
    }
  }

  onSaveComplete(): void {
    this.reportQueueManagementService.currentMode$.next(null);
    const selectedQueue = this.reportQueueManagementService.selectedQueue$.getValue();
    if (selectedQueue) {
      this.onSelectedQueue(selectedQueue);
    }
  }
}

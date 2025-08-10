import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AppState } from 'app/app.state';
import { AthenaLoadingService } from '@eduloginc/athena-ui/common';
import { AdminReports } from 'app/services/admin';
import { Queue } from '../model/queue.model';
import { QueueDetail } from '../model/queue-detail.model';
import { Authorization } from 'app/services/authorization';

@Injectable()
export class ReportQueueManagementService implements OnDestroy {
  public i18Path = 'report-queue-management.';
  public currentMode$: BehaviorSubject<string> = new BehaviorSubject<string>('');
  public queues$: BehaviorSubject<Queue[]> = new BehaviorSubject<Queue[]>([]); // Grid #1
  public queueDetails$: BehaviorSubject<QueueDetail[]> = new BehaviorSubject<QueueDetail[]>([]); // Grid #2
  public selectedQueue$: BehaviorSubject<Queue> = new BehaviorSubject<Queue>({} as Queue);

  public scheduledQueue$: BehaviorSubject<QueueDetail[]> = new BehaviorSubject<QueueDetail[]>([]);
  public manualQueue$: BehaviorSubject<QueueDetail[]> = new BehaviorSubject<QueueDetail[]>([]);
  public prioritizedQueue$: BehaviorSubject<QueueDetail[]> = new BehaviorSubject<QueueDetail[]>([]);

  private reportsService: AdminReports;
  public authZ: Authorization;

  set startSpinner(value: boolean) {
    this.loadingService.start();
  }

  set stopSpinner(value: boolean) {
    this.loadingService.stop();
  }

  constructor(
    private appState: AppState,
    private loadingService: AthenaLoadingService,
  ) {
    this.reportsService = this.appState.get('services').get('admin', 'reports');
    this.authZ = this.appState.get('services').auth;
  }

  public ngOnDestroy(): void {
    this.currentMode$.complete();
    this.selectedQueue$.complete();
    this.queues$.complete();
    this.queueDetails$.complete();
    this.scheduledQueue$.complete();
    this.manualQueue$.complete();
    this.prioritizedQueue$.complete();
  }

  public getPriorities(): Promise<any> {
    return this.reportsService.sendGet('getPriorities');
  }

  public getQueues(): Promise<any> {
    return this.reportsService.getQueues();
  }

  public populateQueue(queueName: string, data: QueueDetail[]): void {
    switch (queueName) {
      case 'scheduled':
        this.scheduledQueue$.next(data);
        break;
      case 'manual':
        this.manualQueue$.next(data);
        break;
      case 'prioritized':
        this.prioritizedQueue$.next(data);
        break;
    }
  }

  public getQueueDetails(id: number): Promise<any> {
    if (!id) return Promise.resolve([]);
    return this.reportsService.getQueueDetails(id);
  }

  public updateQueuePriorities(payload: any[]): Promise<any> {
    return this.reportsService.updateQueuePriorities(payload);
  }

  public cancelJobWithAdminMode(id: number): Promise<any> {
    return this.reportsService.cancelJobWithAdminMode(id, this.authZ.observable.value.user.id);
  }
}

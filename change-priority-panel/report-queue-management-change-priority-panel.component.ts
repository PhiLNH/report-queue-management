import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ViewChildren,
  QueryList,
  ElementRef,
  Output,
  EventEmitter
} from '@angular/core';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { isEmpty } from 'lodash-es';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { ReportQueueManagementService } from '../services/report-queue-management.service';
import { MODE } from '../constant';
import { QueueDetail } from '../model/queue-detail.model';
import { AthenaConfirmationModalService } from '@eduloginc/athena-ui/modal';

@Component({
  selector: 'selector-report-queue-management-change-priority-panel',
  templateUrl: './report-queue-management-change-priority-panel.component.html',
  styleUrls: ['./report-queue-management-change-priority-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        animate('800ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0, transform: 'translateY(10px)' }))
      ])
    ]),
    trigger('listAnimation', [
      transition('* => *', [
        query(':leave', [
          stagger(50, [
            animate('300ms ease-in', style({ opacity: 0, transform: 'translateX({{leaveX}})' }))
          ])
        ], { optional: true, params: { leaveX: '50px' } }),
        query(':enter', [
          style({ opacity: 0, transform: 'translateX({{enterX}})' }),
          stagger(50, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'none' }))
          ])
        ], { optional: true, params: { enterX: '-50px' } })
      ])
    ])
  ]
})
export class ReportQueueManagementChangePriorityPanelComponent implements OnInit, OnDestroy {
  @Output() saveComplete = new EventEmitter<void>();
  @ViewChildren('queueItem') itemElements: QueryList<ElementRef>;

  i18Path: string;
  mode: string;
  displayedQueues: string[] = [];

  scheduled: QueueDetail[] = [];
  manual: QueueDetail[] = [];
  prioritized: QueueDetail[] = [];

  private originalScheduled: QueueDetail[] = [];
  private originalManual: QueueDetail[] = [];
  private originalPrioritized: QueueDetail[] = [];

  selectedItems = new Set<string>();
  flashedItemIds = new Set<string>();
  private lastSelectedItem: string | null = null;

  private destroy$ = new Subject<void>();

  get visibleMoveQueueButton(): boolean {
    return this.mode === MODE.MOVE_QUEUE;
  }

  constructor(
    private cdr: ChangeDetectorRef,
    private reportQueueManagementService: ReportQueueManagementService,
    private translate: TranslateService,
    private confirmationService: AthenaConfirmationModalService,
  ) {
    this.i18Path = reportQueueManagementService.i18Path;
  }

  ngOnInit(): void {
    this.reportQueueManagementService.currentMode$.pipe(takeUntil(this.destroy$)).subscribe((mode: string) => {
      this.mode = mode;
      const currentQueue = this.reportQueueManagementService.selectedQueue$.getValue();
      if (mode === MODE.CHANGE_PRIORITY) {
        this.displayedQueues = [currentQueue.poolName.toLowerCase()];
      } else if (mode === MODE.MOVE_QUEUE) {
        this.displayedQueues = ['manual', 'prioritized'];
      } else {
        this.displayedQueues = [];
      }
      this.cdr.markForCheck();
    });

    this.reportQueueManagementService.scheduledQueue$.pipe(takeUntil(this.destroy$)).subscribe(details => {
      this.scheduled = details ? [...details] : [];
      this.originalScheduled = details ? [...details] : [];
      this.cdr.markForCheck();
    });

    this.reportQueueManagementService.manualQueue$.pipe(takeUntil(this.destroy$)).subscribe(details => {
      this.manual = details ? [...details] : [];
      this.originalManual = details ? [...details] : [];
      this.cdr.markForCheck();
    });

    this.reportQueueManagementService.prioritizedQueue$.pipe(takeUntil(this.destroy$)).subscribe(details => {
      this.prioritized = details ? [...details] : [];
      this.originalPrioritized = details ? [...details] : [];
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  trackByFn(index: number, item: QueueDetail): string {
    return item.id.toString();
  }

  getQueueName(queue: string): string {
    return this.translate.instant(`${this.i18Path}${queue}`);
  }

  drop(event: CdkDragDrop<QueueDetail[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }
  }

  toggleSelection(queueName: string, itemId: string, event: MouseEvent) {
    if (queueName === 'scheduled' || this.mode === MODE.CHANGE_PRIORITY) return;

    const queueArray = this[queueName] as QueueDetail[];
    if (event.shiftKey && this.lastSelectedItem) {
      const lastIndex = queueArray.findIndex(i => i.id.toString() === this.lastSelectedItem);
      const currentIndex = queueArray.findIndex(i => i.id.toString() === itemId);
      if (lastIndex !== -1 && currentIndex !== -1) {
        const start = Math.min(lastIndex, currentIndex);
        const end = Math.max(lastIndex, currentIndex);
        for (let i = start; i <= end; i++) {
          this.selectedItems.add(queueArray[i].id.toString());
        }
      }
    } else if (event.ctrlKey || event.metaKey) {
      if (this.selectedItems.has(itemId)) {
        this.selectedItems.delete(itemId);
      } else {
        this.selectedItems.add(itemId);
      }
    } else {
      if (this.selectedItems.has(itemId)) {
        this.selectedItems.delete(itemId);
      } else {
        this.selectedItems.add(itemId);
      }
    }
    this.lastSelectedItem = itemId;
  }

  getSelectedItemsInQueue(queueName: string): string[] {
    const queue = this[queueName] as QueueDetail[];
    const queueItemIds = new Set(queue.map(item => item.id.toString()));
    return [...this.selectedItems].filter(itemId => queueItemIds.has(itemId));
  }

  moveSelectedItems(fromQueueName: string): void {
    const toQueueName = fromQueueName === 'manual' ? 'prioritized' : 'manual';
    this.moveSelected(fromQueueName, toQueueName);
  }

  moveSelected(fromQueueName: string, toQueueName: string) {
    const fromQueue = this[fromQueueName] as QueueDetail[];
    const toQueue = this[toQueueName] as QueueDetail[];

    const itemsToMove = fromQueue.filter(item => this.selectedItems.has(item.id.toString()));
    this[fromQueueName] = fromQueue.filter(item => !this.selectedItems.has(item.id.toString()));
    this[toQueueName] = [...toQueue, ...itemsToMove];

    this.selectedItems.clear();
    this.lastSelectedItem = null;
  }

  getConnectedQueues(queue: string): string[] {
    if (queue === 'manual') return ['prioritized'];
    if (queue === 'prioritized') return ['manual'];
    return [];
  }

  runMoveAnimation(queueName: string, moveAction: () => void) {
    const preMoveRects = new Map<Element, DOMRect>();
    this.itemElements
      .filter(el => el.nativeElement.closest('.queue-list')?.id === queueName)
      .forEach(el => preMoveRects.set(el.nativeElement, el.nativeElement.getBoundingClientRect()));

    moveAction();

    setTimeout(() => {
      this.itemElements
        .filter(el => el.nativeElement.closest('.queue-list')?.id === queueName)
        .forEach(el => {
          const postMoveRect = el.nativeElement.getBoundingClientRect();
          const preMoveRect = preMoveRects.get(el.nativeElement);
          if (!preMoveRect) return;

          const deltaX = preMoveRect.left - postMoveRect.left;
          const deltaY = preMoveRect.top - postMoveRect.top;

          if (deltaX !== 0 || deltaY !== 0) {
            el.nativeElement.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
            el.nativeElement.style.transition = 'transform 0s';
            requestAnimationFrame(() => {
              el.nativeElement.style.transform = '';
              el.nativeElement.style.transition = 'transform 400ms ease-in-out';
            });
          }
        });
    });
  }

  moveToTop(queueName: string, index: number) {
    if (index > 0) {
      this.runMoveAnimation(queueName, () => {
        const queue = this[queueName];
        const [item] = queue.splice(index, 1);
        queue.unshift(item);
      });
    }
  }

  moveToBottom(queueName: string, index: number) {
    const queue = this[queueName];
    if (index < queue.length - 1) {
      this.runMoveAnimation(queueName, () => {
        const [item] = queue.splice(index, 1);
        queue.push(item);
      });
    }
  }

  save(): void {
    let payload = [];

    if (this.mode === MODE.MOVE_QUEUE) {
      const manualPayload = this.manual.map((item, index) => ({
        jobHistoryId: item.jobHistoryId,
        priority: index + 1,
        queueName: 'MANUAL',
        reportName: item.reportName
      }));

      const prioritizedPayload = this.prioritized.map((item, index) => ({
        jobHistoryId: item.jobHistoryId,
        priority: index + 1,
        queueName: 'PRIORITIZED',
        reportName: item.reportName
      }));

      payload = [...manualPayload, ...prioritizedPayload];
    } else if (this.mode === MODE.CHANGE_PRIORITY) {
      const selectedQueueName = this.reportQueueManagementService.selectedQueue$.getValue().poolName.toLowerCase();
      const queueData = this[selectedQueueName] as QueueDetail[];

      payload = queueData.map((item, index) => ({
        jobHistoryId: item.jobHistoryId,
        priority: index + 1,
        queueName: selectedQueueName.toUpperCase(),
        reportName: item.reportName
      }));
    }

    if (payload.length > 0) {
      this.reportQueueManagementService.startSpinner;
      this.reportQueueManagementService.updateQueuePriorities(payload)
        .then(() => {
          this.confirmationService.success(
            this.translate.instant(`${this.i18Path}success.priorityUpdated`));
          this.saveComplete.emit();
          this.clearState();
        })
        .catch(error => {
          console.error('Error updating queues:', error);
          this.confirmationService.error(
            this.translate.instant(`${this.i18Path}error.priorityUpdateFailed`));
          this.reportQueueManagementService.stopSpinner;
        })
        .finally(() => {
          this.reportQueueManagementService.stopSpinner;
        });
    }
  }

  private clearState(): void {
    this.manual = [];
    this.prioritized = [];
    this.scheduled = [];
    this.selectedItems.clear();
    this.lastSelectedItem = null;
    this.cdr.markForCheck();
  }

  reset(): void {
    this.manual = [...this.originalManual];
    this.prioritized = [...this.originalPrioritized];
    this.scheduled = [...this.originalScheduled];

    this.selectedItems.clear();
    this.lastSelectedItem = null;
    this.cdr.markForCheck();
  }
}

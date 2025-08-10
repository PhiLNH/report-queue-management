export type ExportStatus = 'Pending' | 'Processing' | 'Completed' | 'Error' | 'Cancelled' | 'Queuing';
export type JobType = 'MANUAL' | 'SCHEDULED' | 'SYSTEM';
export type Visibility = 'PUBLIC' | 'PRIVATE';
export type ScheduleType = 'onlyTime' | 'daily' | 'dayOfWeek' | 'monthly' | 'yearly';
export type FileExtension = 'pdf' | 'csv' | 'xlsx';
export type PoolName = 'SCHEDULED' | 'MANUAL' | 'PRIORITIZED';

export interface QueueDetail {
  id: number;
  jobHistoryId: number;
  reportId: string;
  reportType: string;
  reportName: string;
  fileName: string;
  fileExtension: FileExtension;
  exportStatus: ExportStatus;
  jobType: JobType;
  scheduledTime: string;
  scheduledType: ScheduleType;
  userName: string;
  dataAreaName: string;
  uploadS3: boolean;
  visible: Visibility;
  priority: number;
  poolName: PoolName;
  numberOfRecords: number;
  complex: boolean;
}

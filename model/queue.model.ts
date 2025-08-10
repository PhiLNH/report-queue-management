export type PoolName = 'MANUAL' | 'SCHEDULED' | 'PRIORITIZED';

export interface Queue {
  id: number;
  description?: string;
  poolName: PoolName;
  createdTime: Date;
  updatedTime: Date;
}

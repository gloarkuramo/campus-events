import { CampusEvent } from './campus-event';

export interface EventStats {
  count: number;
  totalCapacity: number;
  nextEvent: Pick<CampusEvent, 'id' | 'title' | 'date'> | null;
}
import { Component, computed, input } from '@angular/core';
import { CampusEvent } from '../campus-event';

@Component({
  selector: 'app-event-summary',
  styleUrl: './event-summary.css',
  templateUrl: './event-summary.html',
})
export class EventSummary {
  events = input.required<CampusEvent[]>();

  eventCount = computed(() => this.events().length);

  totalCapacity = computed(() =>
    this.events().reduce((total, event) => total + event.capacity, 0),
  );

  nextUpcomingTitle = computed(() => {
    const nextEvent = [...this.events()]
      .filter((event) => new Date(event.date).getTime() >= Date.now())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

    return nextEvent?.title ?? null;
  });
}

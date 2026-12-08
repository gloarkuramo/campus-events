import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, of, switchMap, tap } from 'rxjs';
import { CampusEvent } from '../campus-event';
import { EventApi } from '../event-api';
import { EventCard } from '../event-card/event-card';
import { StatsBar } from '../stats-bar/stats-bar';


@Component({
  imports: [EventCard,StatsBar],
  selector: 'app-event-list',
  styleUrl: './event-list.css',
  templateUrl: './event-list.html',
})
export class EventList {
  private api = inject(EventApi);

  events = signal<CampusEvent[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = signal('');

  constructor() {
    toObservable(this.search)
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((q) =>
          this.api.getAll(q).pipe(
            catchError(() => {
              this.error.set('Could not load events. Is the server running?');
              return of([] as CampusEvent[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((events) => {
        this.events.set(events);
        this.loading.set(false);
      });
  }
}
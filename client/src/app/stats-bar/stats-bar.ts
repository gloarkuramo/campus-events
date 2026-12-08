import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventApi } from '../event-api';
import { EventStats } from '../event-stats';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-stats-bar',
  styleUrl: './stats-bar.css',
  templateUrl: './stats-bar.html',
})
export class StatsBar {
  private api = inject(EventApi);

  stats = signal<EventStats | null>(null);
  error = signal(false);

  constructor() {
    this.api.getStats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => this.error.set(true),
    });
  }
}
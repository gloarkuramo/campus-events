import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CampusEvent } from '../campus-event';
import { EventApi } from '../event-api';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-event-detail',
  styleUrl: './event-detail.css',
  templateUrl: './event-detail.html',
})
export class EventDetail implements OnInit {
  private api = inject(EventApi);

  id = input.required<string>();
  event = signal<CampusEvent | null>(null);
  error = signal<string | null>(null);

  ngOnInit() {
    this.api.getOne(Number(this.id())).subscribe({
      next: (event) => this.event.set(event),
      error: (err: HttpErrorResponse) => {
        this.error.set(
          err.status === 404
            ? "We couldn't find this event. It may have been removed, or the link is wrong."
            : 'Could not load this event. Is the server running?',
        );
      },
    });
  }
}
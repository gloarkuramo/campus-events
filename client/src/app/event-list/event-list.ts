import { Component, computed, signal } from '@angular/core';
import { CampusEvent } from '../campus-event';
import { EventCard } from '../event-card/event-card';
import { EventSummary } from '../event-summary/event-summary';

@Component({
  imports: [EventCard, EventSummary],
  selector: 'app-event-list',
  styleUrl: './event-list.css',
  templateUrl: './event-list.html',
})
export class EventList {
  events = signal<CampusEvent[]>([
    {
      id: 1,
      title: 'Welcome party for Erasmus students',
      description: 'Meet the other exchange students, eat pizza and get your welcome pack.',
      date: '2026-10-15T18:00',
      location: 'Main hall, building A',
      capacity: 120,
    },
    {
      id: 2,
      title: 'Hackathon: apps for the city',
      description: 'Build an app that makes life in Kraków easier.',
      date: '2026-11-07T09:00',
      location: 'Lab 204',
      capacity: 40,
    },
    {
      id: 3,
      title: 'Board game night',
      description: '',
      date: '2026-10-22T19:00',
      location: 'Student club',
      capacity: 30,
    },
    {
      id: 4,
      title: 'Meeting',
      description: 'come come come',
      date: '2027-10-22T19:00',
      location: 'Student club',
      capacity: 30,
    },
    {
      id: 5,
      title: 'pdwkpm',
      description: 'come come come',
      date: '2027-09-22T19:00',
      location: 'Student club',
      capacity: 30,
    }
  ]);

  search = signal('');
  sortBy = signal<'date' | 'title'>('date');

  visibleEvents = computed(() => {
    const q = this.search().toLowerCase();
    const sortBy = this.sortBy();
    const matchingEvents = this.events().filter((event) =>
      event.title.toLowerCase().includes(q),
    );

    return [...matchingEvents].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }

      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  });

  upcomingEvents = computed(() =>
    this.visibleEvents().filter((event) => new Date(event.date).getTime() >= Date.now()),
  );

  pastEvents = computed(() =>
    this.visibleEvents().filter((event) => new Date(event.date).getTime() < Date.now()),
  );

  favourites = signal<number[]>([]);

  toggleFavourite(eventId: number) {
    this.favourites.update((ids) =>
      ids.includes(eventId) ? ids.filter((id) => id !== eventId) : [...ids, eventId],
    );
  }
}

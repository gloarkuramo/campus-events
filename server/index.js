import express from 'express';
import cors from 'cors';


const app = express();
app.use(express.json());

app.use(cors({ origin: 'http://localhost:4200' }));

app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });

  next();
});

let events = [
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
    description: 'Build an app that makes life in Kraków easier. Teams of 3 to 5, prizes for the top three.',
    date: '2027-01-17T09:00',
    location: 'Lab 204',
    capacity: 40,
  },
  {
    id: 3,
    title: 'Board game night',
    description: 'Bring your favourite game or learn a new one. Beginners welcome.',
    date: '2026-10-22T19:00',
    location: 'Student club',
    capacity: 30,
  },
];
let nextId = 4;

function validateEvent(body) {
  const erorsArray=[];

  if (typeof body.title !== 'string' || body.title.trim().length < 3) {
    erorsArray.push('title must have at least 3 characters');
  } else if (body.title.length > 120) {
    erorsArray.push('title must be at most 120 characters');
  }

  const time = typeof body.date === 'string' ? Date.parse(body.date) : NaN;
  if (Number.isNaN(time)) {
    erorsArray.push('date must be a valid date, e.g. 2026-12-03T17:00');
  } else if (time <= Date.now()) {
    erorsArray.push('date must be in the future');
  }

  if (typeof body.location!=='string' || body.location.trim().length ===0) {
    erorsArray.push('location is required');
  } else if (body.location.length > 100) {
    erorsArray.push('location must be at most 100 characters');
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      erorsArray.push('description must be a string');
    } else if (body.description.length > 1000) {
      erorsArray.push('description must be at most 1000 characters');
    }
  }

  if (!Number.isInteger(body.capacity) || body.capacity<1) {
    erorsArray.push('capacity must be a whole number greater than 0');
  }

  return erorsArray.length>0 ? erorsArray : null;
}

function toEvent(id, body) {
  return {
    id,
    title: body.title.trim(),
    description: body.description ?? '',
    date: body.date,
    location: body.location ?? '',
    capacity: body.capacity,
  };
}

app.get('/api/events', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const { from, sort } = req.query;

  let result = events.filter((e) => e.title.toLowerCase().includes(q));

  if (from !== undefined) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || Number.isNaN(Date.parse(from))) {
      return res
        .status(400)
        .json({ error: 'from must be a valid date, e.g. 2026-11-01' });
    }
    result = result.filter((e) => e.date >= from);
  }

  if (sort === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    result.sort((a, b) => a.date.localeCompare(b.date));
  }

  res.json(result);
});


app.get('/api/events/:id', (req, res) => {
  const event = events.find((e) => e.id === Number(req.params.id));
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.json(event);
});

app.post('/api/events', (req, res) => {
  const error = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const event = toEvent(nextId++, req.body);
  events.push(event);
  res.status(201).json(event);
});

app.put('/api/events/:id', (req, res) => {
  const index = events.findIndex((e) => e.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const error = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  events[index] = toEvent(events[index].id, req.body);
  res.json(events[index]);
});

app.delete('/api/events/:id', (req, res) => {
  const before = events.length;
  events = events.filter((e) => e.id !== Number(req.params.id));
  if (events.length === before) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.status(204).end();
});

app.get('/api/stats', (req, res) => {
  const count = events.length;
  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);

  const futureEventarray = events
    .filter((e) => new Date(e.date) > new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const next = futureEventarray[0];
  const nextEvent = next
    ? { id: next.id, title: next.title, date: next.date }
    : null;

  res.json({ count, totalCapacity, nextEvent });
});




app.listen(3000, () => {
  console.log('API running on http://localhost:3000');
});
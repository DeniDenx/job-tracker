import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../auth/auth.service';
import { Application } from './application.model';
import { ApplicationsService } from './applications.service';

const sample = (over: Partial<Application> = {}): Application => ({
  id: 1,
  company: 'Acme',
  position: 'Angular Developer',
  url: null,
  salary: null,
  status: 'applied',
  notes: null,
  createdAt: '2026-12-20T00:00:00.000Z',
  ...over,
});

describe('ApplicationsService', () => {
  const listUrl = `${API_URL}/applications`;
  let service: ApplicationsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApplicationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function loadItems(items: Application[]) {
    service.load().subscribe();
    http.expectOne(listUrl).flush(items);
  }

  it('groups applications by status', () => {
    loadItems([sample({ id: 1 }), sample({ id: 2, status: 'offer' })]);

    expect(service.byStatus().applied.length).toBe(1);
    expect(service.byStatus().offer.length).toBe(1);
    expect(service.byStatus().rejected.length).toBe(0);
  });

  it('filters by company or position, ignoring case', () => {
    loadItems([
      sample({ id: 1, company: 'Acme' }),
      sample({ id: 2, company: 'Globex', position: 'Python Dev' }),
    ]);

    service.query.set('python');

    expect(service.byStatus().applied.map((a) => a.id)).toEqual([2]);
  });

  it('moves the card immediately and keeps the server’s version', () => {
    loadItems([sample()]);

    service.changeStatus(1, 'interview').subscribe();
    expect(service.byStatus().interview.length).toBe(1);

    http.expectOne(`${listUrl}/1`).flush(sample({ status: 'interview' }));
    expect(service.byStatus().interview.length).toBe(1);
  });

  it('rolls the card back when the server fails', () => {
    loadItems([sample()]);

    service.changeStatus(1, 'offer').subscribe({ error: () => { } });
    expect(service.byStatus().offer.length).toBe(1);

    http.expectOne(`${listUrl}/1`).flush('error', { status: 500, statusText: 'Server Error' });

    expect(service.byStatus().offer.length).toBe(0);
    expect(service.byStatus().applied.length).toBe(1);
  });
});

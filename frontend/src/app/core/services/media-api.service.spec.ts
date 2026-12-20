import { TestBed } from '@angular/core/testing';

import { MediaApi } from './media-api.service';

describe('MediaApi', () => {
  let service: MediaApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MediaApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

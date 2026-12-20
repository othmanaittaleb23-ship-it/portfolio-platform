import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AuthApiService } from '../services/auth-api.service';
import { vi } from 'vitest'; // ou 'jest' selon votre configuration

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authApiMock: any;
  let routerMock: any;

  beforeEach(() => {
    // On mocke AuthApiService
    authApiMock = {
      isAuthenticated: vi.fn()
    };
    // On mocke Router
    routerMock = {
      navigate: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: AuthApiService, useValue: authApiMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    guard = TestBed.inject(AuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow access if authenticated', () => {
    authApiMock.isAuthenticated.mockReturnValue(true);
    expect(guard.canActivate()).toBe(true);
  });

  it('should redirect and deny access if not authenticated', () => {
    authApiMock.isAuthenticated.mockReturnValue(false);
    expect(guard.canActivate()).toBe(false);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });
});
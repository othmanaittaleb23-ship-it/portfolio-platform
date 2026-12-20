import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. On récupère le token dans le localStorage
  const token = localStorage.getItem('jwt_token');

  // 2. Si le token existe, on clone la requête et on ajoute le header
  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    // 3. On passe la requête modifiée au prochain gestionnaire
    return next(clonedRequest);
  }

  // 4. Si pas de token, on laisse passer la requête telle quelle
  return next(req);
};
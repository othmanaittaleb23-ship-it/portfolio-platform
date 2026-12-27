import os
import base64
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

JWT_SECRET = os.getenv("JWT_SECRET")

if not JWT_SECRET:
    raise ValueError("JWT_SECRET n'est pas défini dans l'environnement")

# ⚠️ JJWT décode la Base64 avant de signer → on fait pareil côté Python
JWT_SECRET_BYTES = base64.b64decode(JWT_SECRET)

def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    
    try:
        payload = jwt.decode(token, JWT_SECRET_BYTES, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")
    
    role = payload.get("role")
    if role != "ROLE_ADMIN":
        raise HTTPException(status_code=403, detail="Accès refusé : rôle administrateur requis")
    
    return {"email": payload.get("sub"), "role": role}
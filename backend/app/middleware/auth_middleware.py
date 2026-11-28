from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from app.core.security import decode_token

class AuthenticationMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            try:
                payload = decode_token(token)
                request.state.user = payload
            except Exception:
                request.state.user = None
        else:
            request.state.user = None

        response = await call_next(request)
        return response

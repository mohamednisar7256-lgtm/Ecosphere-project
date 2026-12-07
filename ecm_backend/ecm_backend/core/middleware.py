import logging
import time

logger = logging.getLogger("ecm_backend.requests")


class RequestLoggingMiddleware:
    """
    Logs every API request: method, path, user, status code, and duration.
    Useful for basic auditing without a separate logging service.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start_time = time.time()
        response = self.get_response(request)

        if request.path.startswith("/api/"):
            duration_ms = round((time.time() - start_time) * 1000, 2)
            user = getattr(request, "user", None)
            username = user.username if user and user.is_authenticated else "anonymous"
            logger.info(
                "%s %s user=%s status=%s duration_ms=%s",
                request.method,
                request.path,
                username,
                response.status_code,
                duration_ms,
            )

        return response

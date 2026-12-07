import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Wraps DRF's default exception handler to return a consistent
    error shape across the whole API:

    {
        "success": false,
        "error": {
            "detail": "...",
            "code": "..."
        }
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_detail = response.data
        response.data = {
            "success": False,
            "error": {
                "detail": error_detail,
                "status_code": response.status_code,
            },
        }
        return response

    # Unhandled exceptions (bugs, DB errors, etc.) - log and return 500
    logger.exception("Unhandled exception: %s", exc)
    return Response(
        {
            "success": False,
            "error": {
                "detail": "An unexpected server error occurred.",
                "status_code": 500,
            },
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )

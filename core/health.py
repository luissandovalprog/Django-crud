
import os

from django.db import DatabaseError, connection
from django.http import JsonResponse
from django.views.decorators.http import require_GET


@require_GET
def healthz(request):
    """
    Comprueba que Django puede ejecutar una consulta en la base de datos
    y devuelve la revisión desplegada sin exponer información sensible.
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            database_result = cursor.fetchone()

    except DatabaseError:
        return JsonResponse(
            {
                "status": "unhealthy",
                "database": "unavailable",
            },
            status=503,
        )

    if database_result != (1,):
        return JsonResponse(
            {
                "status": "unhealthy",
                "database": "unavailable",
            },
            status=503,
        )

    revision = os.environ.get("RENDER_GIT_COMMIT", "unknown")

    return JsonResponse(
        {
            "status": "ok",
            "database": "connected",
            "revision": revision,
        },
        status=200,
    )

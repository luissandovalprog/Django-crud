
from django.contrib import admin
from django.urls import path, include

from rest_framework.authtoken.views import obtain_auth_token

from .health import healthz


urlpatterns = [
    path(
        "healthz/",
        healthz,
        name="healthz",
    ),

    path(
        "admin/",
        admin.site.urls,
    ),

    path(
        "api/token/",
        obtain_auth_token,
        name="api-token-auth",
    ),

    path(
        "api/",
        include("productos.urls"),
    ),
]

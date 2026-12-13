
from django.contrib import admin

from .models import Producto


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nombre",
        "owner",
        "precio",
        "stock",
        "creado",
    )

    search_fields = (
        "nombre",
        "descripcion",
        "owner__username",
    )

    list_filter = (
        "creado",
        "owner",
    )

    list_select_related = (
        "owner",
    )


from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Producto


User = get_user_model()


class ProductoAPITests(APITestCase):

    def setUp(self):
        # Crear dos usuarios normales para las pruebas.
        self.usuario1 = User.objects.create_user(
            username="usuario1",
            password="PruebaSegura-123!",
        )

        self.usuario2 = User.objects.create_user(
            username="usuario2",
            password="PruebaSegura-456!",
        )

        # Crear un token para cada usuario.
        self.token1 = Token.objects.create(
            user=self.usuario1
        )

        self.token2 = Token.objects.create(
            user=self.usuario2
        )

        self.url_productos = reverse("producto-list")

    def autenticar_usuario(self, token):
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {token.key}"
        )

    # --------------------------------------------------
    # PRUEBA 1: CREACIÓN VÁLIDA DE UN PRODUCTO
    # --------------------------------------------------

    def test_crear_producto_correctamente(self):
        self.autenticar_usuario(self.token1)

        datos = {
            "nombre": "Teclado mecanico",
            "descripcion": "Teclado de prueba",
            "precio": "45000.00",
            "stock": 10,
        }

        response = self.client.post(
            self.url_productos,
            datos,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        producto = Producto.objects.get(
            nombre="Teclado mecanico"
        )

        self.assertEqual(
            producto.owner,
            self.usuario1,
        )

        self.assertEqual(
            producto.precio,
            45000.00,
        )

    # --------------------------------------------------
    # PRUEBA 2: RECHAZO DE DATOS INVÁLIDOS
    # --------------------------------------------------

    def test_rechazar_producto_con_precio_invalido(self):
        self.autenticar_usuario(self.token1)

        cantidad_inicial = Producto.objects.count()

        datos = {
            "nombre": "Mouse gamer",
            "descripcion": "Producto con precio invalido",
            "precio": "0.00",
            "stock": 5,
        }

        response = self.client.post(
            self.url_productos,
            datos,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "precio",
            response.data,
        )

        self.assertEqual(
            Producto.objects.count(),
            cantidad_inicial,
        )

    # --------------------------------------------------
    # PRUEBA 3: RECHAZO DE USUARIO NO AUTENTICADO
    # --------------------------------------------------

    def test_rechazar_solicitud_sin_autenticacion(self):
        response = self.client.get(
            self.url_productos
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # --------------------------------------------------
    # PRUEBA 4: PROTECCIÓN DE PRODUCTOS DE OTRO USUARIO
    # --------------------------------------------------

    def test_usuario_no_puede_acceder_a_producto_ajeno(self):
        producto = Producto.objects.create(
            owner=self.usuario1,
            nombre="Monitor privado",
            descripcion="Producto del usuario 1",
            precio="150000.00",
            stock=3,
        )

        # Autenticar como el segundo usuario.
        self.autenticar_usuario(self.token2)

        url_detalle = reverse(
            "producto-detail",
            args=[producto.id],
        )

        # Comprobar que no aparece en el listado.
        response_lista = self.client.get(
            self.url_productos
        )

        self.assertEqual(
            response_lista.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response_lista.data["results"],
            [],
        )

        # Comprobar que no puede consultar el producto.
        response_consulta = self.client.get(
            url_detalle
        )

        self.assertEqual(
            response_consulta.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Comprobar que no puede modificarlo.
        response_edicion = self.client.patch(
            url_detalle,
            {"nombre": "Producto robado"},
            format="json",
        )

        self.assertEqual(
            response_edicion.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Comprobar que no puede eliminarlo.
        response_eliminacion = self.client.delete(
            url_detalle
        )

        self.assertEqual(
            response_eliminacion.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Verificar que el producto original sigue intacto.
        producto.refresh_from_db()

        self.assertEqual(
            producto.nombre,
            "Monitor privado",
        )

        self.assertEqual(
            producto.owner,
            self.usuario1,
        )

        self.assertTrue(
            Producto.objects.filter(
                id=producto.id
            ).exists()
        )

    # --------------------------------------------------
    # PRUEBA 5: ESTADO DEL SERVICIO Y BASE DE DATOS
    # --------------------------------------------------

    def test_healthz_retorna_estado_saludable(self):
        response = self.client.get(
            reverse("healthz")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        datos = response.json()

        self.assertEqual(
            datos["status"],
            "ok",
        )

        self.assertEqual(
            datos["database"],
            "connected",
        )

        self.assertIn(
            "revision",
            datos,
        )

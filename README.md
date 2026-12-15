# Inventario Seguro — Django CRUD

Aplicación web para la gestión de productos mediante una API REST desarrollada con Django y Django REST Framework. Incluye autenticación por token, separación de productos por usuario, validación de datos y pruebas automatizadas.

## 1. Arquitectura

El proyecto separa el cliente web, la API y la base de datos:

| Componente | Tecnología | Función |
|---|---|---|
| Cliente web | HTML, CSS y JavaScript | Inicio de sesión y operaciones CRUD de productos. |
| API | Django y Django REST Framework | Autenticación, validación, permisos y operaciones sobre productos. |
| Base de datos local | SQLite | Almacenamiento durante el desarrollo local, cuando no se configura `DATABASE_URL`. |
| Base de datos de producción | PostgreSQL en Neon | Almacenamiento utilizado por el backend desplegado. |
| Servicio de producción | Render | Ejecución del backend Django mediante Gunicorn. |
| Integración continua | GitHub Actions | Instalación, comprobaciones y pruebas automatizadas. |
| Despliegue continuo | GitHub Actions + Render Deploy Hook | Publicación del backend después de una ejecución exitosa de CI en `main`. |

**Direcciones de producción configuradas:**

- API: https://django-crud-eval4-api.onrender.com
- Comprobación de salud: https://django-crud-eval4-api.onrender.com/healthz/
- Repositorio: https://github.com/luissandovalprog/Django-crud

El frontend está en la carpeta `cliente`. En la configuración actual se sirve mediante un servidor HTTP local y consume la API de producción. También puede configurarse para consumir una API local.

## 2. Requisitos

- Git.
- Python 3.13 recomendado.
- Navegador web actualizado.
- Acceso a internet para instalar dependencias y, en el modo de producción, comunicarse con la API publicada.

En Windows se pueden utilizar los comandos de PowerShell indicados en esta documentación.

---

# 3. Ejecución local

En esta modalidad, el backend y el frontend se ejecutan en el equipo local. Si no se define `DATABASE_URL`, Django utiliza SQLite y crea o utiliza el archivo `db.sqlite3`.

## 3.1. Clonar el repositorio

```powershell
git clone https://github.com/luissandovalprog/Django-crud.git
cd Django-crud
```

## 3.2. Crear y activar el entorno virtual

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Si PowerShell no permite activar el entorno por la política de ejecución, se puede ejecutar Python directamente mediante `.\.venv\Scripts\python.exe` en los comandos siguientes.

## 3.3. Instalar dependencias

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

## 3.4. Configurar variables locales

Crear el archivo `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

Abrir `.env` y establecer una clave secreta propia. Para el entorno local, la configuración debe incluir:

```env
SECRET_KEY=REEMPLAZAR_POR_UNA_CLAVE_SECRETA_PROPIA
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
CORS_ALLOWED_ORIGINS=http://127.0.0.1:5500
SECURE_SSL_REDIRECT=False
SESSION_COOKIE_SECURE=False
CSRF_COOKIE_SECURE=False
SECURE_HSTS_SECONDS=0
```

No agregar `DATABASE_URL` si se desea utilizar SQLite local. El archivo `.env` contiene configuración privada y no debe subirse al repositorio.

## 3.5. Crear las tablas de la base de datos

```powershell
python manage.py migrate
```

## 3.6. Crear una cuenta administradora

```powershell
python manage.py createsuperuser
```

Seguir las instrucciones de la terminal para definir nombre de usuario, correo y contraseña.

La cuenta administradora permite acceder al panel de Django y crear cuentas normales. Para crear una cuenta normal:

1. Iniciar el backend y abrir `http://127.0.0.1:8000/admin/`.
2. Entrar en **Users / Usuarios** y seleccionar **Add user / Añadir usuario**.
3. Definir nombre de usuario y contraseña.
4. Mantener **Active** activado.
5. Mantener **Staff status** y **Superuser status** desactivados.
6. Guardar los cambios.

Las cuentas creadas en este modo se almacenan en la base SQLite local. No aparecen en Neon ni en otra instancia.

## 3.7. Iniciar el backend local

En una terminal, desde la carpeta raíz del repositorio y con el entorno virtual activado:

```powershell
python manage.py runserver 127.0.0.1:8000
```

La API local queda disponible en: 

- API: `http://127.0.0.1:8000/api/`
- Inicio de sesión por token: `http://127.0.0.1:8000/api/token/`
- Administración: `http://127.0.0.1:8000/admin/`
- Health check: `http://127.0.0.1:8000/healthz/`

Mantener esta terminal abierta mientras se utiliza la aplicación.

## 3.8. Configurar el frontend para utilizar el backend local

Abrir `cliente/app.js` y localizar la constante `API_BASE_URL`, al comienzo del archivo.

Para trabajar con el backend local, establecer:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

Guardar el archivo. Esta dirección permite que el cliente local envíe las solicitudes a Django en el mismo equipo.

## 3.9. Iniciar el frontend local

Abrir una segunda terminal en la carpeta raíz del repositorio y ejecutar:

```powershell
.\.venv\Scripts\python.exe -m http.server 5500 --bind 127.0.0.1 --directory cliente
```

También se puede utilizar `py -m http.server 5500 --bind 127.0.0.1 --directory cliente` si Python está disponible en el PATH.

Abrir en el navegador:

http://127.0.0.1:5500

Mantener abiertas ambas terminales: una para Django y otra para el servidor HTTP del frontend.

## 3.10. Iniciar sesión y administrar productos

Iniciar sesión desde el frontend con una cuenta normal creada previamente desde el panel `/admin/`.

La aplicación permite:

- Crear productos.
- Consultar los productos del usuario autenticado.
- Editar productos propios.
- Eliminar productos propios.

Cada usuario ve únicamente los productos asociados a su cuenta. La autenticación de la API utiliza tokens.

---

# 4. Ejecución con backend en producción (Render + Neon)

En esta modalidad, Django se ejecuta en Render y utiliza PostgreSQL en Neon. El frontend continúa sirviéndose localmente mediante el servidor HTTP descrito en la sección 4.6. Esta es la configuración de producción actualmente utilizada por el proyecto.

## 4.1. Base de datos PostgreSQL en Neon

Crear un proyecto y una base de datos PostgreSQL en Neon. Obtener la cadena de conexión correspondiente a la base de datos.

Configurar esa cadena como variable de entorno `DATABASE_URL` en Render. La conexión debe utilizar SSL, por ejemplo mediante el parámetro `sslmode=require`.

La cadena contiene credenciales. No incluirla en el repositorio, README, capturas públicas ni archivos versionados.

## 4.2. Configurar el servicio en Render

Crear un servicio web conectado al repositorio de GitHub y seleccionar la rama `main`.

Configurar las variables de entorno del servicio:

| Variable | Valor o propósito |
|---|---|
| `SECRET_KEY` | Clave secreta propia para Django. |
| `DEBUG` | `False`. |
| `DATABASE_URL` | Cadena de conexión privada de PostgreSQL en Neon, con SSL. |
| `ALLOWED_HOSTS` | `django-crud-eval4-api.onrender.com` para el servicio publicado actual. |
| `CORS_ALLOWED_ORIGINS` | `http://127.0.0.1:5500` para el frontend local. |
| `CSRF_TRUSTED_ORIGINS` | `https://django-crud-eval4-api.onrender.com`. |
| `PYTHON_VERSION` | `3.13.18`. |

No publicar los valores secretos. Si se utiliza otro dominio o dirección para el servicio, actualizar `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` y las variables relacionadas con CORS según corresponda.

**Build Command:**

```bash
python -m pip install --upgrade pip && python -m pip install -r requirements.txt && python manage.py tailwind build && python manage.py collectstatic --noinput && python manage.py migrate --noinput
```

**Start Command:**

```bash
gunicorn core.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 60 --access-logfile - --error-logfile -
```

**Health Check Path:**

```text
/healthz/
```

El endpoint ejecuta una consulta sencilla a la base de datos y devuelve el estado del servicio, la conexión y la revisión publicada. Una respuesta saludable contiene `status: "ok"` y `database: "connected"`.

## 4.3. Configurar el despliegue continuo

El repositorio contiene dos workflows:

- `.github/workflows/ci.yml`: instala dependencias, verifica el entorno, compila Tailwind, recopila archivos estáticos, ejecuta `python manage.py check` y las pruebas de `productos`.
- `.github/workflows/cd.yml`: solicita el despliegue a Render después de una ejecución exitosa de CI asociada a un `push` en `main` y comprueba la revisión publicada mediante `/healthz/`.

Para habilitar CD en una instalación propia:

1. Generar un Deploy Hook para el servicio web en Render.
2. En GitHub, agregar el secreto de Actions `RENDER_DEPLOY_HOOK` con la URL privada del Deploy Hook.
3. Agregar la variable de Actions `RENDER_SERVICE_URL` con la URL HTTPS pública del servicio, sin una barra final.
4. Desactivar Auto-Deploy en Render para que el workflow controle las publicaciones.

No guardar el Deploy Hook ni credenciales en archivos del repositorio.

## 4.4. Crear el primer superusuario en la base de producción

Las cuentas de la base SQLite local son independientes de las cuentas almacenadas en Neon. Para administrar usuarios en producción, debe existir un superusuario en la base PostgreSQL de producción.

Si ya existe uno, utilizarlo en el panel de administración del servicio.

Si todavía no existe y el plan o servicio no dispone de una consola de comandos en Render, se puede crear desde un equipo local conectado temporalmente a la misma base PostgreSQL de producción:

1. Clonar o actualizar el repositorio en la versión que se encuentra desplegada en `main`.
2. Crear y activar un entorno virtual e instalar `requirements.txt`.
3. Configurar temporalmente el archivo `.env` local con la `DATABASE_URL` de Neon, `SECRET_KEY` y los valores de producción correspondientes. No compartir ni versionar ese archivo.
4. Ejecutar:

```powershell
python manage.py createsuperuser
```

El comando se conecta a la base indicada por `DATABASE_URL` y crea la cuenta allí. No es necesario iniciar un segundo servidor Django. Al terminar, retirar la cadena de conexión de producción del archivo local o restaurar la configuración local con SQLite.

Usar una conexión PostgreSQL de producción únicamente desde un equipo confiable y no dejar credenciales guardadas en el repositorio.

## 4.5. Crear cuentas normales en producción

Una vez que exista un superusuario de producción:

1. Abrir `https://django-crud-eval4-api.onrender.com/admin/`.
2. Iniciar sesión con el superusuario de producción.
3. Abrir **Users / Usuarios** y seleccionar **Add user / Añadir usuario**.
4. Definir nombre de usuario y contraseña.
5. Mantener **Active** activado y **Staff status** y **Superuser status** desactivados.
6. Guardar.

Estas cuentas quedan almacenadas en PostgreSQL de Neon y pueden autenticarse en el frontend conectado a la API de producción.

## 4.6. Iniciar el frontend contra la API de producción

Para consumir el backend publicado, abrir `cliente/app.js` y comprobar que `API_BASE_URL` tenga la dirección:

```javascript
const API_BASE_URL = "https://django-crud-eval4-api.onrender.com/api";
```

Desde la carpeta raíz, iniciar el servidor estático:

```powershell
.\.venv\Scripts\python.exe -m http.server 5500 --bind 127.0.0.1 --directory cliente
```

Abrir:

http://127.0.0.1:5500

Iniciar sesión con una cuenta creada en la base de producción de Neon. Los productos creados desde esta configuración se almacenan en Neon, no en la SQLite local.

**Nota sobre CORS:** el backend de producción autoriza el origen `http://127.0.0.1:5500`. Por eso se debe abrir el frontend mediante esa dirección exacta. Si se cambia el host o el puerto, hay que autorizar el nuevo origen en `CORS_ALLOWED_ORIGINS` del backend.

---

# 5. Cambiar entre modo local y producción

La URL de la API se define en `cliente/app.js`, en la constante `API_BASE_URL`.

| Modalidad | Valor de `API_BASE_URL` |
|---|---|
| Backend local | `http://127.0.0.1:8000/api` |
| Backend de producción | `https://django-crud-eval4-api.onrender.com/api` |

El archivo `.env` de Django y la constante del frontend tienen propósitos diferentes:

- `.env` determina, entre otros valores, qué base de datos utiliza el backend.
- `API_BASE_URL` determina a qué backend envía solicitudes el frontend.

Para evitar confusiones, verificar ambos valores antes de realizar pruebas. No mezclar usuarios ni productos entre SQLite local y PostgreSQL de producción: son bases de datos independientes.

---

# 6. API disponible

La autenticación se realiza mediante token. El endpoint de inicio de sesión recibe `username` y `password` y devuelve un token cuando las credenciales son válidas.

| Método | Ruta | Operación |
|---|---|---|
| `POST` | `/api/token/` | Obtener token de autenticación. |
| `GET` | `/api/productos/` | Listar productos del usuario autenticado. |
| `POST` | `/api/productos/` | Crear un producto. |
| `GET` | `/api/productos/{id}/` | Consultar un producto propio. |
| `PUT` / `PATCH` | `/api/productos/{id}/` | Actualizar un producto propio. |
| `DELETE` | `/api/productos/{id}/` | Eliminar un producto propio. |
| `GET` | `/healthz/` | Comprobar la salud del backend y la conexión a la base de datos. |

Las rutas de productos requieren el encabezado:

```http
Authorization: Token <token>
```

La API aplica paginación de 10 registros por página.

---

# 7. Seguridad y validaciones

- La API utiliza `TokenAuthentication` y requiere usuarios autenticados.
- Cada producto se asocia al usuario autenticado al momento de su creación.
- Las consultas se filtran por propietario; un usuario no puede consultar, modificar ni eliminar productos pertenecientes a otro.
- El nombre del producto debe tener al menos tres caracteres.
- El precio debe ser mayor o igual a `0.01`.
- El stock no puede ser negativo.
- CORS restringe los orígenes autorizados.
- En producción, `DEBUG` está desactivado y se utiliza HTTPS.
- Las claves y cadenas de conexión se administran mediante variables de entorno.
- Las contraseñas de los usuarios son administradas por el sistema de autenticación de Django y no se almacenan como texto plano.

---

# 8. Pruebas automatizadas

Para ejecutar las pruebas desde el entorno local:

```powershell
python manage.py test productos --verbosity 2
```

El conjunto incluye cinco pruebas:

| Prueba | Verificación |
|---|---|
| `test_crear_producto_correctamente` | Creación de un producto con datos válidos. |
| `test_rechazar_producto_con_precio_invalido` | Rechazo de un precio inválido. |
| `test_rechazar_solicitud_sin_autenticacion` | Rechazo de solicitudes sin autenticación. |
| `test_usuario_no_puede_acceder_a_producto_ajeno` | Aislamiento de productos por usuario. |
| `test_healthz_retorna_estado_saludable` | Respuesta saludable del endpoint de comprobación. |

Las pruebas crean usuarios y datos temporales en la base de pruebas de Django. Esas cuentas no se crean en SQLite de desarrollo ni en Neon.
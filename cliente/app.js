
"use strict";

// --------------------------------------------------
// CONFIGURACIÓN
// --------------------------------------------------

const API_BASE_URL = "https://django-crud-eval4-api.onrender.com/api";

const TOKEN_KEY = "crud_api_token";
const USER_KEY = "crud_username";

const state = {
    editingId: null,
    nextPage: null
};


// --------------------------------------------------
// ELEMENTOS DEL HTML
// --------------------------------------------------

const loginPanel = document.getElementById("login-panel");
const appPanel = document.getElementById("app-panel");

const loginForm = document.getElementById("login-form");
const productForm = document.getElementById("product-form");

const productList = document.getElementById("product-list");

const message = document.getElementById("message");

const currentUser = document.getElementById("current-user");

const formTitle = document.getElementById("form-title");

const saveButton = document.getElementById(
    "save-product-button"
);

const cancelButton = document.getElementById(
    "cancel-edit-button"
);

const emptyMessage = document.getElementById(
    "empty-message"
);

const loadMoreButton = document.getElementById(
    "load-more-button"
);


// --------------------------------------------------
// MENSAJES
// --------------------------------------------------

function showMessage(text, type = "info") {

    message.textContent = text;

    message.className = `message ${type}`;

    message.hidden = false;
}

function hideMessage() {

    message.hidden = true;

    message.textContent = "";
}


// --------------------------------------------------
// CAMBIAR DE PANTALLA
// --------------------------------------------------

function showLogin() {

    loginPanel.hidden = false;

    appPanel.hidden = true;

}

function showApplication() {

    loginPanel.hidden = true;

    appPanel.hidden = false;

    currentUser.textContent =
        sessionStorage.getItem(USER_KEY) || "Usuario";
}


// --------------------------------------------------
// LEER RESPUESTAS JSON
// --------------------------------------------------

async function parseResponse(response) {

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    if (!text) {
        return null;
    }

    try {

        return JSON.parse(text);

    } catch {

        return {
            detail: text
        };

    }
}


// --------------------------------------------------
// TRADUCIR ERRORES DE LA API
// --------------------------------------------------

function getErrorMessage(data) {

    if (!data) {
        return "Ha ocurrido un error inesperado.";
    }

    if (data.detail) {
        return data.detail;
    }

    return Object.entries(data)
        .map(([field, errors]) => {

            const text = Array.isArray(errors)
                ? errors.join(", ")
                : String(errors);

            return `${field}: ${text}`;

        })
        .join(" | ") || "No se pudo completar la operación.";
}


// --------------------------------------------------
// SOLICITUDES A LA API
// --------------------------------------------------

async function apiRequest(endpoint, options = {}) {

    const headers = {
        "Accept": "application/json"
    };

    const token = sessionStorage.getItem(TOKEN_KEY);

    if (token) {

        headers["Authorization"] = `Token ${token}`;

    }

    const fetchOptions = {
        method: options.method || "GET",
        headers: headers
    };

    if (options.body !== undefined) {

        headers["Content-Type"] = "application/json";

        fetchOptions.body = JSON.stringify(options.body);

    }

    let response;

    try {

        response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            fetchOptions
        );

    } catch (error) {

        throw new Error(
            "No se pudo conectar con Django. Comprueba que el servidor esté activo y que CORS esté configurado."
        );

    }

    const data = await parseResponse(response);

    if (response.status === 401 && token) {

        clearSession();

        throw new Error(
            "Tu sesión ha expirado. Inicia sesión nuevamente."
        );

    }

    if (!response.ok) {

        throw new Error(
            getErrorMessage(data)
        );

    }

    return data;

}


// --------------------------------------------------
// INICIAR SESIÓN
// --------------------------------------------------

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideMessage();

    const username = document.getElementById(
        "login-username"
    ).value.trim();

    const password = document.getElementById(
        "login-password"
    ).value;

    const submitButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    submitButton.textContent = "Verificando...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/token/`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
        );

        const data = await parseResponse(response);

        if (!response.ok || !data || !data.token) {

            throw new Error(
                "Usuario o contraseña incorrectos."
            );

        }

        // El token permanece únicamente en esta pestaña.
        sessionStorage.setItem(
            TOKEN_KEY,
            data.token
        );

        sessionStorage.setItem(
            USER_KEY,
            username
        );

        loginForm.reset();

        showApplication();

        showMessage(
            "Inicio de sesión exitoso.",
            "success"
        );

        await loadProducts();

    } catch (error) {

        showLogin();

        showMessage(
            error.message || "No fue posible iniciar sesión.",
            "error"
        );

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = "Iniciar sesión";

    }

});


// --------------------------------------------------
// CERRAR SESIÓN
// --------------------------------------------------

function clearSession() {

    sessionStorage.removeItem(TOKEN_KEY);

    sessionStorage.removeItem(USER_KEY);

    state.editingId = null;

    state.nextPage = null;

    productList.replaceChildren();

    loginForm.reset();

    resetProductForm();

    showLogin();

}

document.getElementById(
    "logout-button"
).addEventListener("click", () => {

    clearSession();

    showMessage(
        "Has cerrado sesión correctamente.",
        "success"
    );

});


// --------------------------------------------------
// FORMATO DE PRECIOS
// --------------------------------------------------

function formatPrice(value) {

    return new Intl.NumberFormat(
        "es-CL",
        {
            style: "currency",
            currency: "CLP",
            maximumFractionDigits: 0
        }
    ).format(Number(value));

}


// --------------------------------------------------
// CREAR BOTONES DE ACCIONES
// --------------------------------------------------

function createActionButton(text, className, callback) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = text;

    button.className = `button ${className}`;

    button.addEventListener("click", callback);

    return button;

}


// --------------------------------------------------
// MOSTRAR PRODUCTOS
// --------------------------------------------------

function renderProducts(products, append = false) {

    if (!append) {

        productList.replaceChildren();

    }

    for (const product of products) {

        const card = document.createElement("article");

        card.className = "product-card";


        const title = document.createElement("h4");

        title.textContent = product.nombre;


        const description = document.createElement("p");

        description.className = "product-description";

        description.textContent =
            product.descripcion || "Sin descripción";


        const metadata = document.createElement("div");

        metadata.className = "product-metadata";


        const price = document.createElement("strong");

        price.textContent = formatPrice(product.precio);


        const stock = document.createElement("span");

        stock.textContent = `Stock: ${product.stock}`;


        metadata.append(price, stock);


        const actions = document.createElement("div");

        actions.className = "product-actions";


        const editButton = createActionButton(
            "Editar",
            "secondary",
            () => editProduct(product)
        );


        const deleteButton = createActionButton(
            "Eliminar",
            "delete-button",
            () => deleteProduct(product.id)
        );


        actions.append(editButton, deleteButton);

        card.append(
            title,
            description,
            metadata,
            actions
        );

        productList.appendChild(card);

    }

    emptyMessage.hidden = productList.children.length > 0;

}


// --------------------------------------------------
// CARGAR PRODUCTOS
// --------------------------------------------------

async function loadProducts(endpoint = "/productos/", append = false) {

    hideMessage();

    try {

        const data = await apiRequest(endpoint);

        const products = Array.isArray(data)
            ? data
            : data.results || [];

        renderProducts(products, append);

        state.nextPage = data.next || null;

        loadMoreButton.hidden = !state.nextPage;

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }

}


// --------------------------------------------------
// CARGAR SIGUIENTE PÁGINA
// --------------------------------------------------

loadMoreButton.addEventListener("click", async () => {

    if (!state.nextPage) {
        return;
    }

    const page = new URL(
        state.nextPage
    ).searchParams.get("page");

    if (page) {

        await loadProducts(
            `/productos/?page=${encodeURIComponent(page)}`,
            true
        );

    }

});


// --------------------------------------------------
// REGISTRAR O EDITAR PRODUCTOS
// --------------------------------------------------

productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideMessage();

    const payload = {

        nombre: document.getElementById(
            "product-name"
        ).value.trim(),

        descripcion: document.getElementById(
            "product-description"
        ).value.trim(),

        precio: document.getElementById(
            "product-price"
        ).value,

        stock: Number(
            document.getElementById(
                "product-stock"
            ).value
        )

    };

    saveButton.disabled = true;

    saveButton.textContent = "Guardando...";

    try {

        if (state.editingId !== null) {

            await apiRequest(
                `/productos/${state.editingId}/`,
                {
                    method: "PATCH",
                    body: payload
                }
            );

            showMessage(
                "Producto actualizado correctamente.",
                "success"
            );

        } else {

            await apiRequest(
                "/productos/",
                {
                    method: "POST",
                    body: payload
                }
            );

            showMessage(
                "Producto registrado correctamente.",
                "success"
            );

        }

        resetProductForm();

        await loadProducts();

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    } finally {

        saveButton.disabled = false;

        saveButton.textContent = state.editingId !== null
            ? "Actualizar producto"
            : "Guardar producto";

    }

});


// --------------------------------------------------
// EDITAR PRODUCTO
// --------------------------------------------------

function editProduct(product) {

    state.editingId = product.id;

    document.getElementById(
        "product-name"
    ).value = product.nombre;

    document.getElementById(
        "product-description"
    ).value = product.descripcion || "";

    document.getElementById(
        "product-price"
    ).value = product.precio;

    document.getElementById(
        "product-stock"
    ).value = product.stock;

    formTitle.textContent = "Editar producto";

    saveButton.textContent = "Actualizar producto";

    cancelButton.hidden = false;

    document.getElementById(
        "product-name"
    ).focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// --------------------------------------------------
// RESTABLECER FORMULARIO
// --------------------------------------------------

function resetProductForm() {

    productForm.reset();

    state.editingId = null;

    formTitle.textContent = "Registrar producto";

    saveButton.textContent = "Guardar producto";

    cancelButton.hidden = true;

}


// --------------------------------------------------
// CANCELAR EDICIÓN
// --------------------------------------------------

cancelButton.addEventListener("click", () => {

    resetProductForm();

    showMessage(
        "Edición cancelada.",
        "info"
    );

});


// --------------------------------------------------
// ELIMINAR PRODUCTO
// --------------------------------------------------

async function deleteProduct(id) {

    const confirmed = window.confirm(
        "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/productos/${id}/`,
            {
                method: "DELETE"
            }
        );

        showMessage(
            "Producto eliminado correctamente.",
            "success"
        );

        resetProductForm();

        await loadProducts();

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }

}


// --------------------------------------------------
// ACTUALIZAR LISTADO
// --------------------------------------------------

document.getElementById(
    "refresh-button"
).addEventListener("click", () => {

    loadProducts();

});


// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

async function initialize() {

    const token = sessionStorage.getItem(TOKEN_KEY);

    if (token) {

        showApplication();

        await loadProducts();

    } else {

        showLogin();

    }

}

initialize();

// ==========================================
// VARIABLES GLOBALES
// ==========================================

// API RAWG
const URL_API = "https://api.rawg.io/api/games?key=d5d515fcff344032bb14a603e452338c";

// Contenedores
const contenedorCards = document.getElementById("contenedor-cards");
const listaCarrito = document.getElementById("lista-carrito");
const total = document.getElementById("total");

// Arrays
let productos = [];
let carrito = [];


// ==========================================
// INICIO
// ==========================================

document.addEventListener("DOMContentLoaded", iniciar);

function iniciar() {

    console.log("Página cargada");

    cargarProductos();
    cargarCarrito();

    // Buscador
    const buscador = document.getElementById("buscador");

    if (buscador) {

        buscador.addEventListener("input", buscarProductos);

    }

    // Filtro
    const filtro = document.getElementById("filtro");

    if (filtro) {

        filtro.addEventListener("change", filtrarProductos);

    }

    // Botón carrito flotante
    const botonCarrito = document.getElementById("abrir-carrito");

    if (botonCarrito) {

        botonCarrito.addEventListener("click", () => {

            document
                .querySelector(".carrito")
                .classList.toggle("mostrar");

        });

    }

}


// ==========================================
// CARGAR PRODUCTOS
// ==========================================

async function cargarProductos() {

    try {

        const respuesta = await fetch(URL_API);

        const datos = await respuesta.json();

        productos = datos.results.map(producto => ({

            ...producto,

            precio: Math.floor(Math.random() * 50) + 10

        }));

        console.log(productos);

        mostrarProductos(productos);

        cargarCategorias();

    }

    catch(error){

        console.error(error);

    }

}


// ==========================================
// CARGAR CARRITO
// ==========================================

function cargarCarrito(){

    const carritoGuardado = localStorage.getItem("carrito");

    if(carritoGuardado){

        carrito = JSON.parse(carritoGuardado);

    }

    else{

        carrito = [];

    }

    mostrarCarrito();

}


// ==========================================
// MOSTRAR PRODUCTOS
// ==========================================

function mostrarProductos(productosMostrar){

    contenedorCards.innerHTML = "";

    productosMostrar.forEach(producto=>{

        const genero = producto.genres.length > 0
        ? producto.genres[0].name
        : "Sin género";

        const card = `

        <div class="card">

            <img src="${producto.background_image}" alt="${producto.name}">

            <h3>${producto.name}</h3>

            <p>${genero}</p>

            <h4>$${producto.precio}</h4>

            <button onclick="agregarAlCarrito(${producto.id})">

                Comprar

            </button>

        </div>

        `;

        contenedorCards.innerHTML += card;

    });

}


// ==========================================
// CARGAR CATEGORÍAS
// ==========================================

function cargarCategorias(){

    const filtro = document.getElementById("filtro");

    if(!filtro) return;

    filtro.innerHTML = `
        <option value="all">Todos los géneros</option>
    `;

    const categorias = [

        ...new Set(

            productos.flatMap(producto=>

                producto.genres.map(g=>g.name)

            )

        )

    ];

    categorias.sort();

    categorias.forEach(categoria=>{

        filtro.innerHTML += `

        <option value="${categoria}">
            ${categoria}
        </option>

        `;

    });

}

// ==========================================
// CARRITO
// ==========================================

function agregarAlCarrito(id) {

    const producto = productos.find(producto => producto.id === id);

    if (!producto) return;

    carrito.push(producto);

    guardarCarrito();

    mostrarCarrito();

}

function eliminarDelCarrito(id) {

    const indice = carrito.findIndex(producto => producto.id === id);

    if (indice !== -1) {

        carrito.splice(indice, 1);

    }

    guardarCarrito();

    mostrarCarrito();

}

function guardarCarrito() {

    localStorage.setItem("carrito", JSON.stringify(carrito));

}

function mostrarCarrito() {

    listaCarrito.innerHTML = "";

    if (carrito.length === 0) {

        listaCarrito.innerHTML = "<p>Tu biblioteca está vacía.</p>";

        total.textContent = "$0";

        return;

    }

    const agrupados = {};

    carrito.forEach(producto => {

        if (!agrupados[producto.id]) {

            agrupados[producto.id] = {

                ...producto,

                cantidad: 1

            };

        } else {

            agrupados[producto.id].cantidad++;

        }

    });

    Object.values(agrupados).forEach(producto => {

        listaCarrito.innerHTML += `

        <div class="producto-carrito">

            <div>

                <strong>${producto.name}</strong>

                <p>x${producto.cantidad}</p>

            </div>

            <button onclick="eliminarDelCarrito(${producto.id})">

                Eliminar

            </button>

        </div>

        `;

    });

    actualizarTotal();

}


// ==========================================
// TOTAL
// ==========================================

function actualizarTotal() {

    const suma = carrito.reduce((acumulador, producto) => {

        return acumulador + producto.precio;

    }, 0);

    total.textContent = "$" + suma.toFixed(2);

}


// ==========================================
// BUSCADOR
// ==========================================

function buscarProductos(evento) {

    const texto = evento.target.value.toLowerCase();

    const filtrados = productos.filter(producto =>

        producto.name.toLowerCase().includes(texto)

    );

    mostrarProductos(filtrados);

}


// ==========================================
// FILTRO
// ==========================================

function filtrarProductos(evento) {

    const categoria = evento.target.value;

    if (categoria === "all") {

        mostrarProductos(productos);

        return;

    }

    const filtrados = productos.filter(producto =>

        producto.genres.some(genero => genero.name === categoria)

    );

    mostrarProductos(filtrados);

}


// ==========================================
// BOTÓN COMPRAR
// ==========================================

const botonComprar = document.getElementById("btn-comprar");

if (botonComprar) {

    botonComprar.addEventListener("click", () => {

        if (carrito.length === 0) {

            alert("El carrito está vacío.");

            return;

        }

        alert("¡Compra realizada con éxito!");

        carrito = [];

        guardarCarrito();

        mostrarCarrito();

    });

}
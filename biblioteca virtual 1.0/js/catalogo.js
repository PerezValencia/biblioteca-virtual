let libros = [];
let categoriaSeleccionada = "Todos";

const contenedor = document.getElementById("contenedor-libros");
const buscador = document.getElementById("buscador");
const mensajeResultados = document.getElementById("mensaje-resultados");
const lectorLibro = document.getElementById("lector-libro");
const tituloLector = document.getElementById("titulo-lector");
const visorPdf = document.getElementById("visor-pdf");
const menuCategorias = document.getElementById("menu-categorias");

// 1. Carga los datos desde libros.json.
async function cargarLibros() {
    try {
        const respuesta = await fetch("datos/libros.json");
        libros = await respuesta.json();

        generarCategorias();
        aplicarFiltros();

    } catch (error) {
        console.error("Error al cargar los libros:", error);
        mensajeResultados.textContent = "Error al cargar el catálogo de libros.";
    }
}

// 2. Genera los botones de categorías dinámicamente.
function generarCategorias() {
    const categorias = libros.map(libro => libro.categoria);
    const categoriasUnicas = [...new Set(categorias)];

    menuCategorias.replaceChildren();

    // Botón "Todos"
    const botonTodos = document.createElement("button");
    botonTodos.type = "button";
    botonTodos.textContent = "Todos";
    botonTodos.classList.add("boton-categoria");

    if (categoriaSeleccionada === "Todos") {
        botonTodos.classList.add("activa");
    }

    botonTodos.addEventListener("click", function() {
        categoriaSeleccionada = "Todos";
        buscador.value = "";
        actualizarEstadoBotonesCategorias();
        aplicarFiltros();
    });

    menuCategorias.append(botonTodos);

    // Botones para cada categoría única
    categoriasUnicas.forEach(categoria => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = categoria;
        boton.classList.add("boton-categoria");

        if (categoriaSeleccionada === categoria) {
            boton.classList.add("activa");
        }

        boton.addEventListener("click", function() {
            categoriaSeleccionada = categoria;
            buscador.value = "";
            actualizarEstadoBotonesCategorias();
            aplicarFiltros();
        });

        menuCategorias.append(boton);
    });
}

// Función auxiliar para marcar visualmente la categoría activa sin recrear todo el menú
function actualizarEstadoBotonesCategorias() {
    const botones = menuCategorias.querySelectorAll(".boton-categoria");
    botones.forEach(boton => {
        if (boton.textContent === categoriaSeleccionada) {
            boton.classList.add("activa");
        } else {
            boton.classList.remove("activa");
        }
    });
}

// 3. Aplica los filtros de búsqueda por texto y categoría seleccionada.
function aplicarFiltros() {
    const texto = buscador.value.toLowerCase().trim();

    const resultados = libros.filter(libro => {
        const coincideTexto =
            libro.titulo.toLowerCase().includes(texto) ||
            libro.autor.toLowerCase().includes(texto) ||
            libro.categoria.toLowerCase().includes(texto);

        const coincideCategoria =
            categoriaSeleccionada === "Todos" ||
            libro.categoria === categoriaSeleccionada;

        return coincideTexto && coincideCategoria;
    });

    mostrarLibros(resultados);
}

// 4. Genera y dibuja las tarjetas de los libros en pantalla.
function mostrarLibros(listaLibros) {
    contenedor.replaceChildren();

    listaLibros.forEach(libro => {
        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-libro");

        const imagen = document.createElement("img");
        imagen.classList.add("imagen-portada");
        imagen.src = libro.portada;
        imagen.alt = "Portada de " + libro.titulo;

        const informacion = document.createElement("div");
        informacion.classList.add("informacion-libro");

        const titulo = document.createElement("h3");
        titulo.textContent = libro.titulo;

        const autor = document.createElement("p");
        autor.textContent = "Autor: " + libro.autor;

        const categoria = document.createElement("p");
        categoria.textContent = "Categoría: " + libro.categoria;

        const descripcion = document.createElement("p");
        descripcion.classList.add("descripcion-libro");
        descripcion.textContent = libro.descripcion || "Sin descripción disponible.";

        informacion.append(titulo, autor, categoria, descripcion);
        tarjeta.append(imagen, informacion);

        // Crear los botones si el libro tiene archivos asociados.
        if (libro.archivos && libro.archivos.length > 0) {
            libro.archivos.forEach(archivo => {
                const grupoArchivo = document.createElement("div");
                grupoArchivo.classList.add("grupo-archivo");

                const botonLeer = document.createElement("button");
                botonLeer.type = "button";
                botonLeer.textContent = "Leer " + archivo.tipo;
                botonLeer.classList.add("boton-libro");

                const botonDescargar = document.createElement("a");
                botonDescargar.textContent = "Descargar " + archivo.tipo;
                botonDescargar.href = archivo.ruta;
                botonDescargar.download = "";
                botonDescargar.classList.add("boton-libro");

                // Evento para abrir el visor integrado
                botonLeer.addEventListener("click", function() {
                    const tipo = archivo.tipo.toUpperCase();

                    if (tipo === "PDF") {
                        visorPdf.src = archivo.ruta;
                    } else if (tipo === "DOCX" || tipo === "PPTX") {
                        const urlDocumento = new URL(archivo.ruta, window.location.href).href;
                        visorPdf.src = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(urlDocumento);
                    } else {
                        alert("Este formato todavía no tiene un visor disponible.");
                        return;
                    }

                    tituloLector.textContent = "Leyendo: " + libro.titulo;
                    lectorLibro.hidden = false;
                    contenedor.hidden = true;

                    lectorLibro.scrollIntoView({ behavior: "smooth", block: "start" });
                });

                grupoArchivo.append(botonLeer, botonDescargar);
                tarjeta.append(grupoArchivo);
            });
        }

        contenedor.append(tarjeta);
    });

    mensajeResultados.textContent =
        listaLibros.length === 0
            ? "No se encontraron libros."
            : "Libros encontrados: " + listaLibros.length;
}

// --- Event Listeners y Arranque ---

buscador.addEventListener("input", aplicarFiltros);

document.getElementById("cerrar-lector").addEventListener("click", function() {
    lectorLibro.hidden = true;
    contenedor.hidden = false;
    visorPdf.src = "about:blank"; // Libera memoria del visor
});

// Inicia la carga del catálogo al iniciar la página.
cargarLibros();
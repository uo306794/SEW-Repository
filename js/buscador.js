
class Buscador {

    constructor() {
        // Obtener la imagen de la lupa
        const lupa = document.querySelector("search label img");

        // Al pulsar la lupa se realiza la búsqueda
        lupa.addEventListener("click", this.buscar.bind(this));

        // Obtener el campo de búsqueda
        const campoBusqueda = document.querySelector('search input');

        // Al pulsar Intro se realiza la búsqueda
        campoBusqueda.addEventListener("keypress", (evento) => {
            if (evento.key === "Enter") {
                this.buscar();
            }
        });
    }

    // Método para limpiar una búsqueda anterior
    limpiar_busqueda() {

        const marcas = document.querySelectorAll("mark");

        marcas.forEach(marca => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });

        document.querySelector("body").normalize();
    }

    // Método para realizar la búsqueda
    buscar() {

        // Limpiar los resultados de la búsqueda anterior
        this.limpiar_busqueda();

        // Variable para almacenar los resultados
        let resultados = [];

        // Obtener el texto introducido por el usuario
        const texto_buscar = document.querySelector("#busqueda").value;

        // Realizar la búsqueda si el texto no está vacío
        if (texto_buscar !== "") {

            // Crear la expresión regular
            const regexp = new RegExp(texto_buscar, "gi");

            // Obtener los nodos de texto del documento
            const walker = document.createTreeWalker(
                document.querySelector("body"),
                NodeFilter.SHOW_TEXT
            );

            // Obtener el primer nodo
            let node = walker.nextNode();

            // Recorrer los nodos de texto
            while (node) {

                regexp.lastIndex = 0;

                // Comprobar si el nodo contiene el texto buscado
                if (regexp.test(node.textContent)) {
                    resultados.push(node);
                }

                node = walker.nextNode();
            }

            // Recorrer los resultados y resaltar las coincidencias
            resultados.forEach(node => {

                const partes = node.textContent.split(
                    new RegExp(`(${texto_buscar})`, "gi")
                );

                node.replaceWith(...partes.map((parte, indice) => {

                    if (indice % 2 === 0) {
                        return document.createTextNode(parte);
                    }

                    const marca = document.createElement("mark");
                    marca.textContent = parte;

                    return marca;
                }));
            });
            // Saltar a la primera coincidencia
            const primerResultado = document.querySelector("mark");

            if (primerResultado) {
                primerResultado.scrollIntoView({
                    behavior: "instant",
                    block: "center"
                });
            } else {
                alert("Ningún resultado encontrado");
            }
        }
    }
}

// Crear un objeto de la clase Buscador
const buscador = new Buscador();

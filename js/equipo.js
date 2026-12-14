class Equipo {

    constructor(nombre, codigoUci, pais) {
        this.nombre = nombre;
        this.codigoUci = codigoUci;
        this.pais = pais;

        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";

        this.alineacion = [];
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return `${this.nombre} (${this.codigoUci})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `
            <ul>
                <li>Director: ${this.director}</li>
                <li>Categoría: ${this.categoria}</li>
            </ul>
        `;
    }

    getPaginaWeb(seccion) {
        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.textContent = "Ficha oficial del equipo";
        enlace.target = "_blank";

        seccion.appendChild(enlace);
    }

    async leerEquipo() {
        try {

            const respuesta = await fetch("js/lavuelta.json");
            if (!respuesta.ok) throw new Error('Equipo no encontrado');
            const datos = await respuesta.json();


            const equipo = datos.equipos.find(
                equipo => equipo.codigo_uci === this.codigoUci);

            if (equipo) {
                this.alinearCiclistas(equipo);
            }

        } catch (error) {
            console.error("Error al leer el fichero JSON:", error);
        }
    }

    alinearCiclistas(equipo) {
        equipo.corredores.forEach(corredor => {
            const ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            );
            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const seccion = document.querySelector("main section:last-of-type");

        this.alineacion
            .sort((a, b) => a.getDorsal() - b.getDorsal())
            .forEach(ciclista => {

                const articulo = document.createElement("article");

                articulo.innerHTML = `
                    <h3>${ciclista.getNombreCompleto()}</h3>

                    <img
                        src="multimedia/icono_ciclista.png"
                        width="128"
                        height="128"
                        alt="${ciclista.getNombreCompleto()}"
                    />

                    <p>${ciclista.getDorsal()}</p>

                    <p>${ciclista.getInformacionAdicional()}</p>
                `;

                seccion.appendChild(articulo);
            });
    }

}


const equipo = new Equipo(
    "LIDL-TREK",
    "LTK",
    "Alemania"
);

equipo.rellenarAtributos(
    "Steven de Jongh",
    "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/LTK/lidl-trek"
);

const seccionEquipo = document.createElement("section");

const titulo = document.createElement("h3");
titulo.textContent =
    `${equipo.nombre} (${equipo.codigoUci}) - ${equipo.getPais()}`;

seccionEquipo.appendChild(titulo);

seccionEquipo.insertAdjacentHTML("beforeend",
    equipo.getInformacionSecundaria()
);

equipo.getPaginaWeb(seccionEquipo);

const seccionCiclistas = document.querySelector("main section");

seccionCiclistas.insertAdjacentElement(
    "beforebegin",
    seccionEquipo
);

// Leer y mostrar la alineación después de incluir
// la información y el enlace del equipo.
equipo.leerEquipo().then(() => {
    equipo.mostrarAlineacion();
});


class Etapa {

    constructor() {
        this.xml = "";
        this.xmlDoc = null;

        document.getElementById("archivoXML")
            .addEventListener("change", this.cargarArchivo.bind(this));
    }

    cargarArchivo(evento) {

        const archivo = evento.target.files[0];

        if (!archivo) {
            return;
        }

        const lector = new FileReader();

        lector.onload = () => {
            this.xml = lector.result;
            this.procesarXML();
        };

        lector.onerror = () => {
            alert("Error al leer el archivo XML.");
        };

        lector.readAsText(archivo);
    }

    procesarXML() {
        const parser = new DOMParser();
        this.xmlDoc = parser.parseFromString(this.xml, "text/xml");

        // Comprobar si el documento XML tiene errores
        if (this.xmlDoc.getElementsByTagName("parsererror").length > 0) {
            alert("El archivo seleccionado no contiene un XML válido.");
            return;
        }

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo() {

        const numero = $(this.xmlDoc).find("numero").first().text();
        const salida = $(this.xmlDoc).find("ciudadInicio").first().text();
        const llegada = $(this.xmlDoc).find("ciudadFinal").first().text();
        const fecha = $(this.xmlDoc).find("fecha").first().text();

        $("main h2").text(
            `Etapa ${numero}: ${salida} a ${llegada} (${fecha})`
        );
    }

    generarInformacionGeneral() {

        const main = document.querySelector("main");
        const seccion = document.createElement("section");

        // Datos generales
        const h3Datos = document.createElement("h3");
        h3Datos.textContent = "Datos";
        seccion.appendChild(h3Datos);

        const listaDatos = document.createElement("ul");

        const longitud = $(this.xmlDoc).find("longitud").first().text();
        const desnivel = $(this.xmlDoc).find("desnivel").first().text();
        const tiempo = $(this.xmlDoc).find("tiempoGanador").first().text();

        let item = document.createElement("li");
        item.textContent = "Longitud: " + longitud + " km";
        listaDatos.appendChild(item);

        item = document.createElement("li");
        item.textContent = "Desnivel: " + desnivel + " m";
        listaDatos.appendChild(item);

        item = document.createElement("li");
        item.textContent = "Tiempo del ganador: " + tiempo;
        listaDatos.appendChild(item);

        // Coordenadas de salida
        const coordInicio =
            $(this.xmlDoc).find("coordenadasInicio coordenadas");

        const latitudInicio = coordInicio.find("latitud").text();
        const longitudInicio = coordInicio.find("longitudGeo").text();
        const altitudInicio = coordInicio.find("altitud").text();

        item = document.createElement("li");
        item.textContent =
            `Coordenadas de salida: ${latitudInicio}, ${longitudInicio}, ${altitudInicio} m`;
        listaDatos.appendChild(item);

        // Coordenadas de llegada
        const coordFinal =
            $(this.xmlDoc).find("coordenadasFinal coordenadas");

        const latitudFinal = coordFinal.find("latitud").text();
        const longitudFinal = coordFinal.find("longitudGeo").text();
        const altitudFinal = coordFinal.find("altitud").text();

        item = document.createElement("li");
        item.textContent =
            `Coordenadas de meta: ${latitudFinal}, ${longitudFinal}, ${altitudFinal} m`;
        listaDatos.appendChild(item);

        seccion.appendChild(listaDatos);

        // Referencias
        const h4Referencias = document.createElement("h4");
        h4Referencias.textContent = "Referencias";
        seccion.appendChild(h4Referencias);

        const listaReferencias = document.createElement("ul");

        $(this.xmlDoc).find("referencia").each(function () {

            const li = document.createElement("li");
            const enlace = document.createElement("a");

            enlace.href = $(this).text();
            enlace.textContent = $(this).text();
            enlace.target = "_blank";

            li.appendChild(enlace);
            listaReferencias.appendChild(li);
        });

        seccion.appendChild(listaReferencias);

        main.appendChild(seccion);
    }

    generarClasificaciones() {

        const main = document.querySelector("main");
        const seccion = document.createElement("section");

        const h3 = document.createElement("h3");
        h3.textContent = "Clasificaciones";
        seccion.appendChild(h3);

        // Clasificación de etapa
        this.generarListaClasificacion(
            seccion,
            "Etapa",
            "top3Etapa",
            "clasificado",
            "nombreCorredor"
        );

        // Clasificación general
        this.generarListaClasificacion(
            seccion,
            "General",
            "top3General",
            "clasificado",
            "nombreCorredor"
        );

        // Clasificación general por equipos
        this.generarListaClasificacion(
            seccion,
            "General por equipos",
            "top3Equipos",
            "clasificadoEquipo",
            "nombreEquipo"
        );

        main.appendChild(seccion);
    }

    generarListaClasificacion(seccion, titulo, elementoXML,
        elementoClasificado, elementoNombre) {

        const h4 = document.createElement("h4");
        h4.textContent = titulo;
        seccion.appendChild(h4);

        const lista = document.createElement("ol");

        $(this.xmlDoc).find(elementoXML).find(elementoClasificado)
            .each(function () {

                const li = document.createElement("li");

                const posicion = $(this).find("posicion").text();
                const nombre = $(this).find(elementoNombre).text();
                const diferencia = $(this).find("diferenciaTiempo").text();

                li.value = Number(posicion);
                li.textContent = nombre;

                if (diferencia !== "") {
                    li.textContent += ` (${diferencia})`;
                }

                lista.appendChild(li);
            });

        seccion.appendChild(lista);
    }

    generarMultimedia() {

        const main = document.querySelector("main");
        const seccion = document.createElement("section");

        const h3 = document.createElement("h3");
        h3.textContent = "Multimedia";
        seccion.appendChild(h3);

        // Fotografías
        $(this.xmlDoc).find("fotografia").each(function () {

            const img = document.createElement("img");

            img.src = $(this).text().trim();
            img.alt = "Fotografía de la etapa";
            img.width = 640;

            seccion.appendChild(img);
        });

        // Vídeos
        $(this.xmlDoc).find("video").each(function () {

            const video = document.createElement("video");

            video.src = $(this).text().trim();
            video.controls = true;
            video.width = 640;

            seccion.appendChild(video);
        });

        // Audios
        $(this.xmlDoc).find("sonido").each(function () {

            const audio = document.createElement("audio");

            audio.src = $(this).text().trim();
            audio.controls = true;

            seccion.appendChild(audio);
        });

        main.appendChild(seccion);
    }

    generarAltimetria() {

        const main = document.querySelector("main");
        const seccion = document.createElement("section");

        const h3 = document.createElement("h3");
        h3.textContent = "Altimetría";
        seccion.appendChild(h3);

        const img = document.createElement("img");

        img.src = "xml/altimetria.svg";
        img.alt = "Gráfico de altimetría de la etapa";
        img.width = 640;

        seccion.appendChild(img);

        main.appendChild(seccion);
    }

    limpiarSelector() {

        const label = document.querySelector('label[for="archivoXML"]');
        const input = document.getElementById("archivoXML");

        if (label) {
            label.remove();
        }

        if (input) {
            input.remove();
        }
    }
}

class CargadorKML {

    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = "";
        this.puntos_kml = [];
        this.salida = null;
    }

    // Tarea 4: leer el archivo KML utilizando fetch()
    leerArchivoKML() {

        fetch(this.ruta_kml)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error al cargar el archivo KML: " + respuesta.status);
                }

                return respuesta.text();
            })
            .then(contenido => {
                this.xml = contenido;

                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(error => {
                console.error("Error leyendo el KML:", error);
            });
    }

    // Tarea 5: procesar el contenido del archivo KML
    procesarArchivoKML() {

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(this.xml, "application/xml");

        // Comprobar errores de procesamiento XML
        if (xmlDoc.querySelector("parsererror")) {
            console.error("Error al procesar el archivo KML.");
            return;
        }

        this.puntos_kml = [];
        this.salida = null;

        // Obtener las coordenadas del recorrido (LineString)
        const lineas = xmlDoc.getElementsByTagNameNS("*", "LineString");

        for (let linea of lineas) {

            const coordenadas = linea.getElementsByTagNameNS("*", "coordinates");

            for (let elemento of coordenadas) {

                const texto = elemento.textContent.trim();
                const coordenadasSeparadas = texto.split(/\s+/);

                for (let coordenada of coordenadasSeparadas) {

                    const valores = coordenada.split(",");

                    if (valores.length >= 2) {

                        const longitud = parseFloat(valores[0]);
                        const latitud = parseFloat(valores[1]);

                        if (Number.isFinite(latitud) && Number.isFinite(longitud)) {
                            this.puntos_kml.push([latitud, longitud]);
                        }
                    }
                }
            }
        }

        // Buscar el punto de salida en los elementos Point
        const marcadores = xmlDoc.getElementsByTagNameNS("*", "Placemark");

        for (let marcador of marcadores) {

            const nombre = marcador.getElementsByTagNameNS("*", "name")[0];

            if (nombre && nombre.textContent.toLowerCase().includes("salida")) {

                const punto = marcador.getElementsByTagNameNS("*", "Point")[0];

                if (punto) {
                    const coordenadas = punto.getElementsByTagNameNS("*", "coordinates")[0];

                    if (coordenadas) {
                        const valores = coordenadas.textContent.trim().split(",");

                        this.salida = [
                            parseFloat(valores[1]),
                            parseFloat(valores[0])
                        ];
                    }
                }
            }
        }

        // Si el KML no identifica explícitamente la salida,
        // utilizamos el primer punto del recorrido.
        if (this.salida === null && this.puntos_kml.length > 0) {
            this.salida = this.puntos_kml[0];
        }

        console.log("Puntos del KML:", this.puntos_kml);
        console.log("Punto de salida:", this.salida);
    }

    // Tarea 6: insertar el mapa dinámico con Leaflet
    insertarCapaKML() {

        if (this.puntos_kml.length === 0 || this.salida === null) {
            console.error("No hay coordenadas suficientes para representar el mapa.");
            return;
        }

        const main = document.querySelector("main");

        // Crear sección del mapa
        const seccion = document.createElement("section");

        const h3 = document.createElement("h3");
        h3.textContent = "Mapa dinámico";
        seccion.appendChild(h3);

        // Crear el div donde se representará el mapa
        const contenedorMapa = document.createElement("div");
        contenedorMapa.id = "mapa";
        contenedorMapa.setAttribute("role", "region");
        contenedorMapa.setAttribute("aria-label", "Mapa del recorrido de la etapa");

        seccion.appendChild(contenedorMapa);
        main.appendChild(seccion);

        // Crear el mapa Leaflet
        const mapa = L.map("mapa");

        // Añadir cartografía de OpenStreetMap
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        // Añadir marcador del punto de salida
        L.marker(this.salida)
            .addTo(mapa)
            .bindPopup("Salida de la etapa");

        // Dibujar el recorrido mediante una polilínea
        const recorrido = L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(mapa);

        // Ajustar el mapa para visualizar todo el recorrido
        mapa.fitBounds(recorrido.getBounds(), {
            padding: [20, 20]
        });
    }
}

new Etapa();
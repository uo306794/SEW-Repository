class Ciudad {

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;

        this.poblacion = "";
        this.latitud = "";
        this.longitud = "";
    }

    rellenarAtributos(poblacion, longitud, latitud) {
        this.poblacion = poblacion;
        this.longitud = longitud;
        this.latitud = latitud;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `
        <ul>
            <li>Gentilicio: ${this.gentilicio}</li>
            <li>Población: ${this.poblacion}</li>
        </ul>
        `;
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("section");

        const parrafo = document.createElement("p");
        parrafo.textContent =
            `Coordenadas del punto central: Longitud ${this.longitud}, Latitud ${this.latitud}`;

        seccion.appendChild(parrafo);
    }

    getMeteorologia() {

    const API_KEY = "b5de4ac31e644d983c56be39111175b1";

    const url = "https://api.openweathermap.org/data/2.5/weather";

    $.ajax({
        dataType: "xml",
        url: url,
        method: "GET",
        data: {
            lat: this.latitud,
            lon: this.longitud,
            appid: API_KEY,
            mode: "xml",
            units: "metric",
            lang: "es"
        },

        success: (datos) => {
            this.procesarXML(datos);
        },

        error: function() {
            console.error("Error al obtener los datos meteorológicos");
        }
    });
}

procesarXML(datos) {

    var temperatura = $('temperature', datos).attr("value");
    var sensacionTermica = $('feels_like', datos).attr("value");
    var humedad = $('humidity', datos).attr("value");
    var presion = $('pressure', datos).attr("value");

    var velocidadViento = $('speed', datos).attr("value");
    var direccionViento = $('direction', datos).attr("value");

    var amanecer = $('sun', datos).attr("rise");
    var oscurecer = $('sun', datos).attr("set");

    var icono = $('weather', datos).attr("icon");

    var amanecerLocal = new Date(Date.parse(amanecer))
        .toLocaleTimeString("es-ES");

    var oscurecerLocal = new Date(Date.parse(oscurecer))
        .toLocaleTimeString("es-ES");

    var fecha = new Date();

    var dia = String(fecha.getDate()).padStart(2, "0");
    var mes = String(fecha.getMonth() + 1).padStart(2, "0");
    var anio = fecha.getFullYear();

    var fechaActual = dia + "/" + mes + "/" + anio;

    var seccionMeteo = $("<section></section>");

    var encabezado = $("<h3></h3>")
        .text("El tiempo meteorológico hoy (" + fechaActual + ")");

    seccionMeteo.append(encabezado);

    var imagen = $("<img>");

    imagen.attr("src",
        "https://openweathermap.org/img/wn/" + icono + "@2x.png");

    imagen.attr("alt", "Icono del tiempo meteorológico actual");

    seccionMeteo.append(imagen);

    var lista = $("<ul></ul>");

    lista.append($("<li></li>").text(
        "Temperatura actual: " + temperatura + " ºC"
    ));

    lista.append($("<li></li>").text(
        "Sensación térmica: " + sensacionTermica + " ºC"
    ));

    lista.append($("<li></li>").text(
        "Humedad: " + humedad + " %"
    ));

    lista.append($("<li></li>").text(
        "Presión atmosférica: " + presion + " hPa"
    ));

    lista.append($("<li></li>").text(
        "Velocidad del viento: " + velocidadViento + " m/s"
    ));

    lista.append($("<li></li>").text(
        "Dirección del viento: " + direccionViento + " grados"
    ));

    lista.append($("<li></li>").text(
        "Salida del sol: " + amanecerLocal
    ));

    lista.append($("<li></li>").text(
        "Puesta del sol: " + oscurecerLocal
    ));

    seccionMeteo.append(lista);

    // Añadir la sección al documento
    $("main").append(seccionMeteo);
}
}



const ciudad = new Ciudad("Alcosebre", "España", "Alcosebreros");
ciudad.rellenarAtributos(2325, 0.246426, 40.252016);


// CREACION DE LA SECCIÓN
const seccion = document.createElement("section");

const encabezado = document.createElement("h3");
encabezado.textContent =
    `${ciudad.getCiudad()} (${ciudad.getPais()})`;

seccion.appendChild(encabezado);

/* Inserta la lista HTML devuelta por getInformacionSecundaria() */
seccion.insertAdjacentHTML(
    "beforeend",
    ciudad.getInformacionSecundaria()
);

/* Insertar la sección después del h2 */
const h2 = document.querySelector("main h2");

h2.insertAdjacentElement(
    "afterend",
    seccion
);

/* Añadir las coordenadas a la sección */
ciudad.escribeCoordenadas();

ciudad.getMeteorologia();
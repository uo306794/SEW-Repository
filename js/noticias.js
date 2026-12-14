
class Noticias {

    constructor() {
        this.busqueda = "La Vuelta 2026 LIDL-TREK";
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.noticias = [];
    }

    buscar() {
        const apiToken = "hQ8jW0rivEOvViouffrgV3U7H5IhlqBn37cL9JXL";

        const urlCompleta = `${this.url}?api_token=${apiToken}&search=${encodeURIComponent(this.busqueda)}&language=es&limit=10`;

        return fetch(urlCompleta)
            .then(respuesta => {
                if (!respuesta.ok) {
                    throw new Error("Error al obtener las noticias");
                }

                return respuesta.json();
            });
    }

    procesarInformacion(datos) {
        this.noticias = datos.data || [];

        return this.noticias;
    }

    mostrarNoticias() {

        $("#noticias").find("article").remove();

        this.noticias.forEach(noticia => {

            const articulo = $("<article></article>");

            $("<h3></h3>")
                .text(noticia.title)
                .appendTo(articulo);

            $("<p></p>")
                .text(noticia.snippet || noticia.description || "")
                .appendTo(articulo);

            $("<a></a>")
                .attr("href", noticia.url)
                .attr("target", "_blank")
                .attr("rel", "noopener noreferrer")
                .text("Leer noticia")
                .appendTo(articulo);

            $("#noticias").append(articulo);
        });
    }
}


const noticias = new Noticias();

// Obtener y mostrar las noticias
noticias.buscar()
    .then(datos => {
        noticias.procesarInformacion(datos);
        noticias.mostrarNoticias();
    })
    .catch(error => {
        console.error("Error al obtener las noticias:", error);
        $("#noticias").append(
            $("<p></p>").text("No se pudieron cargar las noticias.")
        );
    });
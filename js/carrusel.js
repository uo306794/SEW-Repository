class Carrusel {

    constructor() {
        // Término de búsqueda para Flickr
        this.busqueda = "vuelta ciclista españa";

        this.actual = 0;
        this.maximo = 4;
        this.fotos = [];
    }

    getFotografias() {
        var flickrAPI =
            "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        $.getJSON(
            flickrAPI,
            {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            }
        )
            .done((datos) => {

                console.log(datos);

                this.procesarJSONFotografias(datos);
                this.mostrarFotografias();
            });
    }

    procesarJSONFotografias(datos) {

        this.fotos = [];

        for (var i = 0; i < 5 && i < datos.items.length; i++) {
            var foto = {
                titulo: datos.items[i].title,
                enlace: datos.items[i].link,
                autor: datos.items[i].author,
                fecha: datos.items[i].published,
                url: datos.items[i].media.m.replace("_m.jpg", "_z.jpg")
            };

            this.fotos.push(foto);
        }
    }

    mostrarFotografias() {

        $("#noticias").before(
            "<article id='carrusel'><h2>Instantáneas de LaVuelta</h2></article>"
        );

        $("<img />")
            .attr("src", this.fotos[0].url)
            .attr("alt", this.fotos[0].titulo)
            .appendTo("#carrusel");

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    cambiarFotografia() {

        this.actual++;

        if (this.actual > this.maximo) {
            this.actual = 0;
        }

        $("#carrusel img")
            .attr("src", this.fotos[this.actual].url)
            .attr("alt", this.fotos[this.actual].titulo);
    }
}

const carrusel = new Carrusel();
carrusel.getFotografias();
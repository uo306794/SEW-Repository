
class Formulario {
    constructor() {
        this.puntuacion = 0;

        const boton = document.querySelector('button[type="submit"]');

        boton.addEventListener('click', (event) => {
            this.analizar(event);
        });
    }

    analizar(event) {
        event.preventDefault();

        const formulario = event.target.closest('form');

        // Reiniciar puntuación para el nuevo envío
        this.puntuacion = 0;

        // Eliminar resultado anterior si existe
        const resultadoAnterior = formulario.nextElementSibling;
        if (resultadoAnterior && resultadoAnterior.tagName === "P") {
            resultadoAnterior.remove();
        }

        // Preguntas que no puntúan
        this.dureza = formulario.querySelector('[name="dificultadEtapa"]').value;
        this.descripcion = formulario.querySelector('[name="descripcionEtapa"]').value;
        this.usuario = formulario.querySelector('[name="nombreParticipante"]').value;

        // Pregunta 1: Número de etapa
        const numEtapa = formulario.querySelector('[name="numEtapa"]').value;
        if (numEtapa === "6") {
            this.puntuacion++;
        } else {
            console.log("Número de etapa incorrecto: " + numEtapa);
        }

        // Pregunta 2: Fecha de celebración
        const fechaEtapa = formulario.querySelector('[name="fechaEtapa"]').value;
        if (fechaEtapa === "2026-08-27") {
            this.puntuacion++;
        } else {
            console.log("Fecha incorrecta: " + fechaEtapa);
        }

        // Pregunta 3: Lugar de salida
        const salidaEtapa = formulario.querySelector('[name="salidaEtapa"]').value;
        if (salidaEtapa === "Alcossebre") {
            this.puntuacion++;
        } else {
            console.log("Lugar de salida incorrecto: " + salidaEtapa);
        }

        // Pregunta 4: Lugar de llegada
        const llegadaEtapa = formulario.querySelector('[name="llegadaEtapa"]').value;
        if (llegadaEtapa === "Castelló") {
            this.puntuacion++;
        } else {
            console.log("Lugar de llegada incorrecto: " + llegadaEtapa);
        }

        // Pregunta 5: Tipo de etapa
        const tipoEtapa = formulario.querySelector('[name="tipoEtapa"]:checked');
        if (tipoEtapa && tipoEtapa.value === "Media montaña") {
            this.puntuacion++;
        } else {
            console.log("Tipo de etapa incorrecto: " +
                (tipoEtapa ? tipoEtapa.value : "Ninguna opción seleccionada"));
        }

        // Pregunta 6: Hitos presentes en la etapa
        const hitos = formulario.querySelectorAll('[name="hitos"]:checked');

        if (hitos.length === 2 &&
            Array.from(hitos).some(h => h.value === "Puerto de montaña") &&
            Array.from(hitos).some(h => h.value === "Sprint intermedio")) {
            this.puntuacion++;
        } else {
            console.log("Hitos incorrectos: " +
                Array.from(hitos).map(h => h.value).join(", "));
        }

        // Pregunta 7: Longitud de la etapa
        const longitudEtapa = formulario.querySelector('[name="longitudEtapa"]').value;
        if (longitudEtapa === "178") {
            this.puntuacion++;
        } else {
            console.log("Longitud incorrecta: " + longitudEtapa);
        }

        // Pregunta 8: Desnivel acumulado
        const desnivelEtapa = formulario.querySelector('[name="desnivelEtapa"]').value;
        if (desnivelEtapa === "3080") {
            this.puntuacion++;
        } else {
            console.log("Desnivel incorrecto: " + desnivelEtapa);
        }

        this.calificar();
    }

    calificar() {
        const parrafo = document.createElement("p");

        parrafo.textContent = this.usuario + " has obtenido " + this.puntuacion
            + "/8 puntos, la dureza que has asignado a la etapa es " + this.dureza
            + " y tu descripción " + this.descripcion;

        const formulario = document.querySelector("form");
        formulario.insertAdjacentElement("afterend", parrafo);
    }
}

const formulario = new Formulario();

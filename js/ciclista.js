class Ciclista {
    constructor(
        dorsal,
        nacionalidad,
        nacionalidadCodigo,
        nombre,
        apellidos,
        fechaNacimiento
    ) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return `${this.nombre} - ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}
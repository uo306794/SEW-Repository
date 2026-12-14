<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /*Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        // Datos de conexión a MySQL
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }

    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);

        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
        ;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $conexion = $this->conectarServidor();

            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");

            $conexion->multi_query($script);

            return "Base de datos creada correctamente.";

        } catch (mysqli_sql_exception $e) {
            return "Error MySQL: " . $e->getMessage();

        } catch (Exception $e) {
            return "Error: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            // Conectar con el servidor MySQL
            $conexion = $this->conectarServidor();

            // Leer el script SQL de borrado
            $script = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");

            // Ejecutar el script
            $conexion->multi_query($script);

            return "Base de datos borrada correctamente.";

        } catch (mysqli_sql_exception $e) {

            return "Error MySQL: " . $e->getMessage();

        } catch (Exception $e) {

            return "Error: " . $e->getMessage();

        } finally {

            // Cerrar la conexión
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */
    /* Requiere control de excepciones y finally */

    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            // Conectar con el servidor MySQL
            $conexion = $this->conectarServidor();

            // Leer el script SQL de reinicialización
            $script = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");

            // Ejecutar el script
            $conexion->multi_query($script);

            return "Base de datos inicializada correctamente.";

        } catch (mysqli_sql_exception $e) {

            return "Error MySQL: " . $e->getMessage();

        } catch (Exception $e) {

            return "Error: " . $e->getMessage();

        } finally {

            // Cerrar la conexión
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */

    public function cargarCSV(): string
    {
        $conexion = null;
        $archivo = null;
        $stmt = null;

        try {
            // Conectar con la base de datos
            $conexion = $this->conectarBaseDatos();

            // Leer la sentencia SQL de inserción
            $sql = $this->leerScriptSQL("insertarEtapa.sql");

            // Preparar la sentencia
            $stmt = $conexion->prepare($sql);

            // Abrir el fichero CSV
            $rutaCSV = __DIR__ . "/etapas.csv";
            $archivo = fopen($rutaCSV, "r");

            if ($archivo === false) {
                throw new Exception("No se pudo abrir el fichero etapas.csv.");
            }

            // Leer y descartar la cabecera del CSV
            fgetcsv($archivo, 0, ";");

            // Recorrer el fichero línea a línea
            while (($datos = fgetcsv($archivo, 0, ";")) !== false) {

                // Obtener los datos de la etapa
                $etapa = (int) $datos[0];
                $fecha = $datos[1];
                $salida = $datos[2];
                $llegada = $datos[3];

                // Eliminar " km" de la distancia
                $kilometros = (float) str_replace(" km", "", $datos[4]);

                // Insertar la etapa
                $stmt->bind_param(
                    "isssd",
                    $etapa,
                    $fecha,
                    $salida,
                    $llegada,
                    $kilometros
                );

                $stmt->execute();
            }

            return "Etapas cargadas correctamente.";

        } catch (mysqli_sql_exception $e) {
            return "Error MySQL: " . $e->getMessage();

        } catch (Exception $e) {
            return "Error: " . $e->getMessage();

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }

            if ($archivo !== null && $archivo !== false) {
                fclose($archivo);
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON()
    {
        $conexion = null;
        $stmtEquipo = null;
        $stmtCorredor = null;

        try {
            // Leer el fichero JSON
            $contenido = file_get_contents(__DIR__ . "/../js/lavuelta.json");

            if ($contenido === false) {
                throw new Exception("No se pudo leer el fichero lavuelta.json");
            }

            // Decodificar el JSON
            $datos = json_decode($contenido, true);

            if ($datos === null) {
                throw new Exception("Error al decodificar el fichero JSON: " . json_last_error_msg());
            }

            // Obtener las sentencias SQL
            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            // Conectar con la base de datos
            $conexion = $this->conectarBaseDatos();

            // Preparar las sentencias
            $stmtEquipo = $conexion->prepare($sqlEquipo);
            $stmtCorredor = $conexion->prepare($sqlCorredor);

            // Iniciar transacción
            $conexion->begin_transaction();

            // Recorrer los equipos
            $idEquipo = 1;

            foreach ($datos["equipos"] as $equipo) {

                // Insertar equipo
                $codigoUci = $equipo["codigo_uci"];
                $nombreEquipo = $equipo["nombre"];

                $stmtEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEquipo);
                $stmtEquipo->execute();

                // Recorrer los corredores del equipo
                foreach ($equipo["corredores"] as $corredor) {

                    $dorsal = $corredor["dorsal"];
                    $nombreCorredor = $corredor["nombre"] . " " . $corredor["apellidos"];
                    $nacionalidad = $corredor["nacionalidad"];

                    $stmtCorredor->bind_param(
                        "issi",
                        $dorsal,
                        $nombreCorredor,
                        $nacionalidad,
                        $idEquipo
                    );

                    $stmtCorredor->execute();
                }

                // Siguiente identificador de equipo
                $idEquipo++;
            }

            // Confirmar los cambios
            $conexion->commit();

        } catch (Exception $e) {

            // Deshacer los cambios si ocurre algún error
            if ($conexion !== null) {
                $conexion->rollback();
            }

            throw $e;

        } finally {

            // Cerrar los recursos
            if ($stmtEquipo !== null) {
                $stmtEquipo->close();
            }

            if ($stmtCorredor !== null) {
                $stmtCorredor->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    /* Carga los abandonos de la carrera desde el archivo en formato XML */
    public function cargarXML(): string
    {
        $conexion = null;
        $stmt = null;

        try {
            // Leer el contenido del fichero XML
            $contenido = file_get_contents(__DIR__ . "/abandonos.xml");

            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo abandonos.xml");
            }

            // Convertir el contenido en un objeto SimpleXMLElement
            libxml_use_internal_errors(true);

            $xml = simplexml_load_string($contenido);

            if ($xml === false) {
                throw new Exception("No se pudo interpretar el archivo XML");
            }

            // Obtener la sentencia SQL mediante el método auxiliar
            $sql = $this->leerScriptSQL("insertarAbandono.sql");

            // Conectar con la base de datos
            $conexion = $this->conectarBaseDatos();

            // Preparar la consulta
            $stmt = $conexion->prepare($sql);

            $conexion->begin_transaction();

            $totalAbandonos = 0;

            // Recorrer las etapas del XML
            foreach ($xml->etapa as $etapa) {

                // Obtener el número de etapa del atributo numero
                $numeroEtapa = (int) $etapa["numero"];

                // Recorrer los abandonos de esa etapa
                foreach ($etapa->abandono as $abandono) {

                    // Obtener el dorsal del atributo dorsal
                    $dorsal = (int) $abandono["dorsal"];

                    // Obtener el motivo del contenido del elemento
                    $motivo = trim((string) $abandono);

                    // Insertar el abandono
                    $stmt->bind_param(
                        "iis",
                        $dorsal,
                        $numeroEtapa,
                        $motivo
                    );

                    $stmt->execute();

                    $totalAbandonos++;
                }
            }

            $conexion->commit();

            return "Se han cargado correctamente $totalAbandonos abandonos.";

        } catch (Exception $e) {

            if ($conexion !== null) {
                $conexion->rollback();
            }

            return "Error al cargar los abandonos: " . $e->getMessage();

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }

            libxml_clear_errors();
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */

    private function descargarDatosEtapa(int $numEtapa): array
    {
        // Caso especial: etapa 21, leer desde el fichero CSV
        if ($numEtapa === 21) {

            $archivo = null;

            try {
                $rutaCSV = __DIR__ . "/etapa21.csv";
                $archivo = fopen($rutaCSV, "r");

                if ($archivo === false) {
                    throw new Exception("No se pudo abrir etapa21.csv");
                }

                // Descartar la cabecera
                fgetcsv($archivo, 0, ";");

                $corredores = [];

                while (($datos = fgetcsv($archivo, 0, ";")) !== false) {

                    if (count($datos) < 8) {
                        continue;
                    }

                    $datos = array_map("trim", $datos);
                    $datos[0] = preg_replace('/^\xEF\xBB\xBF/', '', $datos[0]);

                    $corredores[] = new Corredor(
                        $datos[0], // Puesto
                        $datos[1], // Corredor
                        $datos[2], // Dorsal
                        $datos[3], // Equipo
                        $datos[4], // Tiempo
                        $datos[5], // Diferencia
                        $datos[6], // Bonificación
                        $datos[7]  // Penalización
                    );
                }

                return $corredores;

            } finally {
                if ($archivo !== null && $archivo !== false) {
                    fclose($archivo);
                }
            }
        }

        // Para las etapas 1 a 20, utilizar el scraper
        $url = $this->urlBaseEtapa . $numEtapa;

        $scraper = new ScraperVuelta($url);

        return $scraper->procesar();
    }


    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */

    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $stmt = null;
        $transaccionIniciada = false;

        try {
            if ($etapa < 1 || $etapa > 21) {
                throw new Exception("El número de etapa debe estar entre 1 y 21.");
            }

            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            // Conectar con la base de datos
            $conexion = $this->conectarBaseDatos();

            // Iniciar transacción
            $conexion->begin_transaction();
            $transaccionIniciada = true;

            // Vaciar las clasificaciones anteriores
            $conexion->query("DELETE FROM clasificacion_etapa");

            // Leer la sentencia SQL de inserción
            $sql = $this->leerScriptSQL("insertarClasificacionEtapa.sql");
            $stmt = $conexion->prepare($sql);

            $totalCorredores = 0;

            // Obtener las clasificaciones desde la etapa 1 hasta la indicada
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {

                // Descargar los datos de la etapa
                $corredores = $this->descargarDatosEtapa($numEtapa);

                foreach ($corredores as $corredor) {

                    // Acceder directamente a los atributos públicos
                    $dorsal = (int) $corredor->dorsal;
                    $posicion = (int) $corredor->puesto;

                    // Ignorar registros sin clasificación
                    if ($dorsal <= 0 || $posicion <= 0) {
                        continue;
                    }

                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    // Insertar la clasificación
                    $stmt->bind_param(
                        "iiiiii",
                        $numEtapa,
                        $dorsal,
                        $posicion,
                        $tiempo,
                        $bonificacion,
                        $penalizacion
                    );

                    $stmt->execute();

                    $totalCorredores++;
                }
            }

            // Confirmar los cambios
            $conexion->commit();
            $transaccionIniciada = false;

            return "Se han cargado correctamente $totalCorredores clasificaciones hasta la etapa $etapa.";

        } catch (Exception $e) {

            if ($conexion !== null && $transaccionIniciada) {
                $conexion->rollback();
            }

            return "Error al obtener las clasificaciones: " . $e->getMessage();

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */

    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        $stmt = null;

        try {
            // Abrir una única conexión
            $conexion = $this->conectarBaseDatos();

            // Obtener la consulta de la última etapa
            $sql = $this->leerScriptSQL("consultarUltimaEtapa.sql");

            // Preparar y ejecutar la consulta
            $stmt = $conexion->prepare($sql);
            $stmt->execute();

            // Obtener el número de la última etapa
            $resultado = $stmt->get_result();
            $fila = $resultado->fetch_assoc();

            $etapaActual = (int) ($fila["ultima"] ?? 0);

            // Cerrar la sentencia
            $stmt->close();
            $stmt = null;

            // Si todavía no hay clasificaciones cargadas
            if ($etapaActual === 0) {
                return [
                    "etapaActual" => 0,
                    "infoEtapa" => "",
                    "etapa" => [],
                    "general" => [],
                    "equipos" => []
                ];
            }

            // Obtener todas las clasificaciones
            return [
                "etapaActual" => $etapaActual,
                "infoEtapa" => $this->obtenerInfoEtapa($conexion, $etapaActual),
                "etapa" => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                "general" => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                "equipos" => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];

        } catch (Exception $e) {

            throw new Exception(
                "Error al obtener las clasificaciones: " . $e->getMessage(),
                0,
                $e
            );

        } finally {

            if ($stmt !== null) {
                $stmt->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */

    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $stmt = null;

        try {
            // Obtener la consulta SQL
            $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");

            // Preparar la consulta
            $stmt = $conexion->prepare($sql);

            // Rellenar el parámetro de la etapa
            $stmt->bind_param("i", $etapa);

            // Ejecutar la consulta
            $stmt->execute();

            // Obtener el resultado
            $resultado = $stmt->get_result();
            $fila = $resultado->fetch_assoc();

            if ($fila === null) {
                throw new Exception("No se encontró información para la etapa $etapa.");
            }

            // Formatear la fecha
            $fecha = new DateTime($fila["fecha"]);
            $fechaFormateada = $fecha->format("d/m/Y");

            // Construir la información de la etapa
            return $fila["salida"] . " > " .
                $fila["llegada"] . " – " .
                $fechaFormateada;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }


    /* TODO: Clasificación individual de una etapa concreta */

    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $stmt = null;

        try {
            // Obtener la consulta SQL
            $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");

            // Preparar la consulta
            $stmt = $conexion->prepare($sql);

            // Indicar la etapa
            $stmt->bind_param("i", $etapa);

            // Ejecutar la consulta
            $stmt->execute();

            // Obtener los resultados
            $resultado = $stmt->get_result();

            $clasificacion = [];

            // Recorrer los corredores clasificados
            while ($fila = $resultado->fetch_assoc()) {

                $clasificacion[] = [
                    "posicion" => $fila["posicion"],
                    "dorsal" => $fila["dorsal"],
                    "ciclista" => $fila["ciclista"],
                    "nacionalidad" => $fila["nacionalidad"],
                    "equipo" => $fila["equipo"],
                    "tiempo" => $fila["tiempo"]
                ];
            }

            return $clasificacion;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }


    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */

    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;

        try {
            // Obtener la consulta SQL
            $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");

            // Preparar la consulta
            $stmt = $conexion->prepare($sql);

            // Indicar hasta qué etapa se calcula la clasificación
            $stmt->bind_param("ii", $hastaEtapa, $hastaEtapa);

            // Ejecutar la consulta
            $stmt->execute();

            // Obtener los resultados
            $resultado = $stmt->get_result();

            $clasificacion = [];
            $posicion = 1;

            // Recorrer los corredores clasificados
            while ($fila = $resultado->fetch_assoc()) {

                $clasificacion[] = [
                    "posicion" => $posicion,
                    "dorsal" => $fila["dorsal"],
                    "ciclista" => $fila["ciclista"],
                    "nacionalidad" => $fila["nacionalidad"],
                    "equipo" => $fila["equipo"],
                    "tiempo" => $fila["tiempo_total"]
                ];

                $posicion++;
            }

            return $clasificacion;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }


    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */

    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $stmt = null;

        try {
            // Obtener la consulta SQL
            $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");

            // Preparar la consulta
            $stmt = $conexion->prepare($sql);

            // Indicar hasta qué etapa se calcula la clasificación
            $stmt->bind_param("i", $hastaEtapa);

            // Ejecutar la consulta
            $stmt->execute();

            // Obtener los resultados
            $resultado = $stmt->get_result();

            $equiposPorEtapa = [];

            // Agrupar los tiempos por etapa y equipo
            while ($fila = $resultado->fetch_assoc()) {

                $etapa = (int) $fila["etapa"];
                $idEquipo = (int) $fila["id_equipo"];

                if (!isset($equiposPorEtapa[$etapa][$idEquipo])) {

                    $equiposPorEtapa[$etapa][$idEquipo] = [
                        "codigo_uci" => $fila["codigo_uci"],
                        "equipo" => $fila["equipo"],
                        "tiempos" => []
                    ];
                }

                $equiposPorEtapa[$etapa][$idEquipo]["tiempos"][] =
                    (int) $fila["tiempo_segundos"];
            }

            // Calcular el tiempo acumulado de cada equipo
            $totales = [];

            foreach ($equiposPorEtapa as $equipos) {

                foreach ($equipos as $idEquipo => $datos) {

                    // Ordenar los tiempos de menor a mayor
                    sort($datos["tiempos"]);

                    // Seleccionar los tres mejores tiempos
                    $tresMejores = array_slice($datos["tiempos"], 0, 3);

                    // Sumar los tres mejores tiempos
                    $tiempoEtapa = array_sum($tresMejores);

                    // Inicializar el equipo si todavía no existe
                    if (!isset($totales[$idEquipo])) {

                        $totales[$idEquipo] = [
                            "codigo_uci" => $datos["codigo_uci"],
                            "equipo" => $datos["equipo"],
                            "tiempo" => 0
                        ];
                    }

                    // Acumular el tiempo de esta etapa
                    $totales[$idEquipo]["tiempo"] += $tiempoEtapa;
                }
            }

            // Ordenar los equipos por tiempo total
            uasort($totales, function ($a, $b) {
                return $a["tiempo"] <=> $b["tiempo"];
            });

            $clasificacion = [];
            $posicion = 1;

            // Construir la clasificación final
            foreach ($totales as $datos) {

                $segundos = $datos["tiempo"];

                // Convertir segundos a horas, minutos y segundos
                $horas = intdiv($segundos, 3600);
                $minutos = intdiv($segundos % 3600, 60);
                $restoSegundos = $segundos % 60;

                $tiempoFormateado = sprintf(
                    "%02d:%02d:%02d",
                    $horas,
                    $minutos,
                    $restoSegundos
                );

                $clasificacion[] = [
                    "posicion" => $posicion,
                    "codigo_uci" => $datos["codigo_uci"],
                    "equipo" => $datos["equipo"],
                    "tiempo" => $tiempoFormateado
                ];

                $posicion++;
            }

            return $clasificacion;

        } finally {
            if ($stmt !== null) {
                $stmt->close();
            }
        }
    }



    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos

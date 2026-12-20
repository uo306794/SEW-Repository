import xml.etree.ElementTree as ET
import sys
import os
from html import escape


class Xml2Altimetria:
    """Genera el perfil de altimetría de una etapa a partir de etapaEsquema.xml."""

    def __init__(self, entrada_xml, salida_svg):
        self.entrada_xml = entrada_xml
        self.salida_svg = salida_svg
        self.ns = {'ns': 'http://www.uniovi.es'}

        self.ancho = 1400
        self.alto = 650
        self.margen_izquierdo = 75
        self.margen_derecho = 30
        self.zona_superior = 210
        self.zona_inferior = 105
        self.altitud_maxima = 900
        self.altitud_minima = 0

        self.iconos = {
            'primera': '../multimedia/iconosAltimetria/summit-1.svg',
            'segunda': '../multimedia/iconosAltimetria/summit-2.svg',
            'tercera': '../multimedia/iconosAltimetria/summit-3.svg',
            'sprint': '../multimedia/iconosAltimetria/sprint.svg',
            'meta': '../multimedia/iconosAltimetria/arrival.svg'
        }

        # Los nombres de los puertos no están guardados en elementos <nombre>
        # del XML; se corresponden con los comentarios y datos de los hitos.
        self.nombres_hitos = {
            '40.5': 'Puerto de la Serratella',
            '66.2': 'Coll de la Bandereta',
            '120.1': 'Sprint intermedio',
            '129': 'Alto del Desierto de las Palmas',
            '157': 'Puerto El Bartolo'
        }

    def cargar_xml(self):
        """Carga el XML y devuelve la raíz del árbol DOM."""
        try:
            arbol = ET.parse(self.entrada_xml)
            return arbol.getroot()
        except (OSError, ET.ParseError) as error:
            print(f'Error al leer {self.entrada_xml}: {error}')
            sys.exit(1)

    def obtener_texto(self, nodo, expresion_xpath, predeterminado=''):
        """Obtiene el texto de un elemento mediante XPath."""
        elemento = nodo.find(expresion_xpath, self.ns)
        if elemento is not None and elemento.text:
            return elemento.text.strip()
        return predeterminado

    def obtener_numero(self, nodo, expresion_xpath, predeterminado=0.0):
        """Obtiene un valor numérico mediante XPath."""
        texto = self.obtener_texto(nodo, expresion_xpath)
        return float(texto) if texto else predeterminado

    def extraer_datos_generales(self, raiz):
        """Extrae salida, meta, longitud y desnivel mediante XPath."""
        return {
            'salida': self.obtener_texto(raiz, 'ns:ciudadInicio', 'Salida'),
            'meta': self.obtener_texto(raiz, 'ns:ciudadFinal', 'Meta'),
            'longitud': self.obtener_numero(raiz, 'ns:longitud', 0),
            'desnivel': self.obtener_numero(raiz, 'ns:desnivel', 0)
        }

    def extraer_puntos_perfil(self, raiz):
        """Extrae los puntos anónimos ordenados por distancia mediante XPath."""
        puntos = []
        longitud = self.obtener_numero(raiz, 'ns:longitud', 0)
        nodos = raiz.findall('ns:puntosAnonimos/ns:puntoAnonimo', self.ns)

        for nodo in nodos:
            distancia = self.obtener_numero(nodo, 'ns:distanciaASalida')
            # El XML incluye un último punto a 178,5 km, aunque la longitud
            # oficial indicada para esta etapa es de 178 km.
            if distancia > longitud:
                continue
            puntos.append({
                'distancia': distancia,
                'altitud': self.obtener_numero(nodo, 'ns:coordenadas/ns:altitud'),
                'nombre': self.obtener_texto(nodo, 'ns:nombre')
            })

        puntos.sort(key=lambda punto: punto['distancia'])
        return puntos

    def extraer_hitos(self, raiz):
        """Extrae los hitos, sus distancias, altitudes, nombres e iconos."""
        hitos = []
        for nodo in raiz.findall('ns:hitos/*', self.ns):
            distancia = self.obtener_numero(nodo, 'ns:distanciaASalida')
            altitud = self.obtener_numero(nodo, 'ns:coordenadas/ns:altitud')
            clave = str(distancia).rstrip('0').rstrip('.') if '.' in str(distancia) else str(distancia)
            nombre = self.nombres_hitos.get(clave, 'Hito')

            if nodo.tag.endswith('sprintIntermedio'):
                tipo = 'sprint'
            else:
                categoria = self.obtener_texto(nodo, 'ns:categoriaPuertoMontaña')
                tipo = categoria if categoria in ('primera', 'segunda', 'tercera') else 'segunda'

            hitos.append({
                'distancia': distancia,
                'altitud': altitud,
                'nombre': nombre,
                'icono': self.iconos[tipo]
            })
        return hitos

    def x_svg(self, distancia, longitud):
        """Convierte kilómetros en coordenada X del SVG."""
        ancho_util = self.ancho - self.margen_izquierdo - self.margen_derecho
        return self.margen_izquierdo + (distancia / longitud) * ancho_util

    def y_svg(self, altitud):
        """Convierte metros de altitud en coordenada Y del SVG."""
        alto_util = self.alto - self.zona_superior - self.zona_inferior
        return self.zona_superior + (self.altitud_maxima - altitud) / (self.altitud_maxima - self.altitud_minima) * alto_util

    def escribir_svg(self, datos, puntos, hitos):
        """Escribe el SVG con perfil, escalas, nombres e iconos."""
        longitud = datos['longitud']
        x_inicio = self.x_svg(0, longitud)
        x_final = self.x_svg(longitud, longitud)
        y_base = self.y_svg(0)
        lineas = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" ',
            f'width="{self.ancho}" height="{self.alto}" viewBox="0 0 {self.ancho} {self.alto}">',
            '<rect width="100%" height="100%" fill="white"/>',
            '<g font-family="Arial, sans-serif" fill="#222">'
        ]

        # Cuadrícula y escala vertical (metros).
        for altitud in range(0, self.altitud_maxima + 1, 100):
            y = self.y_svg(altitud)
            lineas.append(f'<line x1="{x_inicio}" y1="{y:.1f}" x2="{x_final}" y2="{y:.1f}" stroke="#d5d5d5" stroke-dasharray="5,5"/>')
            lineas.append(f'<text x="{self.margen_izquierdo - 12}" y="{y + 4:.1f}" text-anchor="end" font-size="12">{altitud} m</text>')

        # Escala horizontal (kilómetros).
        paso = 10
        for distancia in range(0, int(longitud) + 1, paso):
            x = self.x_svg(distancia, longitud)
            lineas.append(f'<line x1="{x:.1f}" y1="{self.zona_superior}" x2="{x:.1f}" y2="{y_base:.1f}" stroke="#eeeeee"/>')
            lineas.append(f'<text x="{x:.1f}" y="{y_base + 22:.1f}" text-anchor="middle" font-size="11">{distancia}</text>')
        lineas.append(f'<text x="{x_final:.1f}" y="{y_base + 22:.1f}" text-anchor="middle" font-size="11">{longitud:g}</text>')
        lineas.append(f'<text x="{(x_inicio + x_final) / 2:.1f}" y="{y_base + 43:.1f}" text-anchor="middle" font-size="12">Distancia (km)</text>')

        # Polilínea cerrada y rellena de rojo.
        coordenadas = [f'{self.x_svg(p["distancia"], longitud):.1f},{self.y_svg(p["altitud"]):.1f}' for p in puntos]
        coordenadas.extend([f'{x_final:.1f},{y_base:.1f}', f'{x_inicio:.1f},{y_base:.1f}'])
        lineas.append(f'<polyline points="{" ".join(coordenadas)}" fill="#e74c3c" fill-opacity="0.72" stroke="#c62828" stroke-width="2.5"/>')

        # Salida y meta.
        lineas.append(f'<text x="{x_inicio:.1f}" y="{self.zona_superior - 12}" font-size="14" font-weight="bold">{escape(datos["salida"])}</text>')
        lineas.append(f'<text x="{x_final:.1f}" y="{self.zona_superior - 12}" text-anchor="end" font-size="14" font-weight="bold">{escape(datos["meta"])}</text>')

        # Hitos: línea vertical, icono y nombre vertical.
        for hito in hitos:
            x = self.x_svg(hito['distancia'], longitud)
            y = self.y_svg(hito['altitud'])
            lineas.append(f'<line x1="{x:.1f}" y1="{self.zona_superior - 5}" x2="{x:.1f}" y2="{y:.1f}" stroke="#777" stroke-dasharray="3,3"/>')
            lineas.append(f'<image x="{x - 15:.1f}" y="{self.zona_superior - 42}" width="30" height="30" href="{hito["icono"]}" xlink:href="{hito["icono"]}"/>')
            etiqueta = f'{hito["nombre"]} / {hito["altitud"]:g} m'
            lineas.append(f'<text x="{x:.1f}" y="{self.zona_superior - 50}" font-size="12" text-anchor="start" transform="rotate(-90 {x:.1f} {self.zona_superior - 50})">{escape(etiqueta)}</text>')

        # Puntos anónimos que sí tienen nombre.
        for punto in puntos:
            coincide_con_hito = any(abs(punto['distancia'] - hito['distancia']) < 0.5 for hito in hitos)
            es_salida_o_meta = punto['nombre'] in (datos['salida'], datos['meta'])
            if punto['nombre'] and not coincide_con_hito and not es_salida_o_meta:
                x = self.x_svg(punto['distancia'], longitud)
                etiqueta = f'{punto["nombre"]} / {punto["altitud"]:g} m'
                lineas.append(f'<line x1="{x:.1f}" y1="{self.zona_superior}" x2="{x:.1f}" y2="{self.y_svg(punto["altitud"]):.1f}" stroke="#999" stroke-dasharray="2,4"/>')
                lineas.append(f'<text x="{x:.1f}" y="{self.zona_superior - 50}" font-size="11" text-anchor="start" transform="rotate(-90 {x:.1f} {self.zona_superior - 50})">{escape(etiqueta)}</text>')

        lineas.append(f'<text x="{self.ancho / 2:.1f}" y="{self.alto - 18}" text-anchor="middle" font-size="16" font-weight="bold">Desnivel positivo: {datos["desnivel"]:g} m</text>')
        lineas.extend(['</g>', '</svg>'])

        with open(self.salida_svg, 'w', encoding='utf-8') as archivo:
            archivo.write('\n'.join(lineas))

    def generar_svg(self):
        """Coordina la lectura del XML y la generación del SVG."""
        raiz = self.cargar_xml()
        datos = self.extraer_datos_generales(raiz)
        puntos = self.extraer_puntos_perfil(raiz)
        hitos = self.extraer_hitos(raiz)

        if not puntos or datos['longitud'] <= 0:
            print('No hay datos suficientes para generar la altimetría.')
            return

        self.escribir_svg(datos, puntos, hitos)
        print(f'Archivo SVG generado correctamente: {self.salida_svg}')


if __name__ == '__main__':
    conversor = Xml2Altimetria('etapaEsquema.xml', 'altimetria.svg')
    conversor.generar_svg()

# Backlog de Hark

Ideas y necesidades que **no** están en un cambio de OpenSpec todavía. Cuando una entra en trabajo, se
abre un cambio (`openspec new change ...`) y se borra de aquí.

## Minutas de reunión en DOCX a partir de una plantilla del cliente

- **Pedido por**: Hugo, 30-dic-2026. **Estado**: idea, sin diseñar.
- **Qué necesita**: que Hark genere la minuta de una reunión en `.docx` usando **una plantilla que él
  va a entregar** (formato de la empresa: encabezado, logos, secciones y estilos propios), rellenando
  los campos con el resumen de la reunión.
- **No es lo mismo que las plantillas de resumen.** Las plantillas actuales
  (`app/src/shared/summaryTemplates.ts`) son **instrucciones para el modelo** sobre cómo escribir el
  resumen; no producen un archivo ni controlan tipografías, márgenes o logos. Esto es una **capacidad
  de exportación** nueva, que usa el resultado del resumen como datos.
- **Lo que hay que definir cuando se aborde**:
  1. **Punto de inserción**: ¿un botón "Descargar minuta (.docx)" en la nota, además del export a
     Markdown/PDF, o una acción después de generar el resumen?
  2. **Cómo se mapea**: la plantilla trae marcadores (p. ej. `{{titulo}}`, `{{fecha}}`,
     `{{asistentes}}`, `{{temas}}`, `{{compromisos}}`). Hace falta un paso que convierta el resumen en
     esos campos, no solo pegar el texto. ¿Se rellena también con datos del calendario (asistentes,
     hora, lugar)?
  3. **Plantilla por reunión o por equipo**: una plantilla global configurable en Ajustes, o una por
     carpeta/tipo de reunión.
  4. **Logo y tipografías**: si la plantilla trae imágenes y fuentes propias, hay que respetarlas sin
     instalarlas en el equipo.
- **Notas técnicas para no improvisar después**:
  - Librería `docx` (MIT, JS puro): construye el documento desde cero — control total, más código.
  - `docxtemplater` (de pago para uso comercial): rellena una plantilla `.docx` existente respetando su
    formato, que es exactamente lo que se pidió. La licencia hay que leerla antes de decidir.
  - Alternativa sin dependencias: generar el `.docx` con un motor propio sobre `jszip` (es un ZIP con
    XML), como hace la skill `docx` del agente. Más trabajo, cero licencias.
  - Hay que verificar que el archivo abra bien en Word de Windows **y** en Pages de macOS, que es donde
    está el equipo.
- **Relación con lo que ya existe**: el resumen ya se puede exportar a Markdown y copiar; los datos
  (título, fecha, asistentes, notas, transcripción) ya están en el `Store`. Falta solo el formato.

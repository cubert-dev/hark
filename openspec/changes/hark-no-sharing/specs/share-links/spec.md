# Spec Delta

## ADDED Requirements

### Requirement: La app no sube notas a servidores de Frigade

Hark SHALL NOT realizar peticiones de compartir a `share-api.yogurt.so` ni a ningún servidor de
Frigade, y la creación de un enlace SHALL responder "no disponible" sin salir a la red.

#### Scenario: Intentar crear un enlace

- **WHEN** llega una petición de crear o actualizar un enlace compartido
- **THEN** la respuesta es `available: false` con `problem: 'unavailable'`
- **AND** no se abre ninguna conexión al servidor de compartir

#### Scenario: Reintentos periódicos

- **WHEN** la app arranca con compartir deshabilitado
- **THEN** no se programa el ciclo de reintentos que subiría enlaces pendientes

### Requirement: La interfaz no ofrece compartir enlaces

El menú de la nota SHALL conservar copiar y exportar, y SHALL NOT mostrar los ítems de enlace
("Crear enlace", "Ajustes del enlace", "Copiar enlace"). La entrada "Enlaces compartidos" de la
búsqueda y la pantalla de enlaces compartidos SHALL NOT mostrarse mientras compartir esté
deshabilitado.

#### Scenario: Abrir el menú de una reunión

- **WHEN** el usuario abre el menú de una nota
- **THEN** están "Copiar resumen", "Copiar mis notas", "Copiar transcripción" y "Descargar una copia"
- **AND** no aparece ningún ítem para crear, copiar o ajustar un enlace

#### Scenario: Buscar destinos

- **WHEN** el usuario busca destinos en el buscador de comandos
- **THEN** "Enlaces compartidos" no está entre los resultados

#### Scenario: Ruta directa

- **WHEN** se navega a `/shared-links` con compartir deshabilitado
- **THEN** la pantalla de enlaces compartidos no se renderiza

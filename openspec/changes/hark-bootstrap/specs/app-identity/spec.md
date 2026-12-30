# Spec Delta

## ADDED Requirements

### Requirement: La aplicación se identifica como Hark en todos sus puntos visibles

El nombre que ve el usuario SHALL ser "Hark" en el instalador, el ícono de la aplicación, la barra
de menú, el menú contextual de la bandeja, la ventana "Acerca de", las notificaciones y el nombre del
paquete instalado, en macOS y en Windows.

#### Scenario: Primera apertura en una máquina nueva

- **WHEN** una persona instala el `.dmg` en su Mac o el `.exe` en su PC y abre la aplicación
- **THEN** el ícono, el nombre en el Dock/barra de tareas y el título de la ventana dicen "Hark"
- **AND** el identificador de la aplicación es `so.hark.app` (macOS) y `so.hark.app` (Windows), no el de Frigade

#### Scenario: Ventana "Acerca de" y menú de la bandeja

- **WHEN** el usuario abre "Acerca de Hark" o el menú del ícono de la bandeja
- **THEN** se muestra "Hark" con la versión, sin referencias a Yogurt ni a Frigade como fabricante

### Requirement: Hark no usa las marcas de Frigade y conserva el aviso MIT

El producto SHALL usar nombre, ícono y logo propios, SHALL NOT presentarse como hecho o respaldado
por Frigade, y SHALL conservar el archivo `LICENSE` con el copyright original y un aviso de que el
código deriva de Yogurt.

#### Scenario: Créditos y licencia en el repo y en la app

- **WHEN** alguien abre `LICENSE`, `README.md` o los créditos de la app
- **THEN** encuentra el texto MIT de Frigade intacto y una línea que dice que Hark es un fork de Yogurt
- **AND** el archivo `TRADEMARKS.md` de Frigade se conserva tal cual, sin editar

#### Scenario: Cadenas visibles sin la marca ajena

- **WHEN** se ejecuta la verificación de marca sobre `app/src/shared/locales/en.json` y `es.json`
- **THEN** ninguna cadena visible al usuario contiene "Yogurt", salvo el crédito explícito de fork

### Requirement: Los datos y enlaces propios usan el espacio de Hark

La aplicación SHALL guardar reuniones, grabaciones, ajustes y modelos en su propio directorio de
datos (`~/Library/Application Support/Hark`, `%APPDATA%\Hark`, `~/.config/Hark`) y SHALL registrar el
esquema `hark://` para abrir reuniones.

#### Scenario: Instalación nueva crea el directorio propio

- **WHEN** la app arranca por primera vez en una máquina sin datos previos
- **THEN** crea y usa el directorio de datos de Hark
- **AND** no lee ni migra el directorio de Yogurt

#### Scenario: Enlace directo a una reunión

- **WHEN** se abre `hark://meeting/<id>` con Hark instalado
- **THEN** la app abre esa reunión
- **AND** el esquema registrado es `hark`, no `yogurt`

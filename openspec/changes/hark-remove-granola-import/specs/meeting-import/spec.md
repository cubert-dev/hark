# Spec Delta

## ADDED Requirements

### Requirement: Hark no habla con servicios de Granola

La aplicación SHALL NOT abrir conexiones a ningún host de `granola.ai` ni leer la base de datos local de
la app Granola. El código alcanzable SHALL NOT contener clientes OAuth ni llamadas a la API de Granola.

#### Scenario: Arranque y uso normal

- **WHEN** la app arranca, se configura un proveedor de modelos y se graba una reunión
- **THEN** ninguna petición sale hacia un dominio de Granola
- **AND** la app no toca `Library/Application Support/Granola` ni `%APPDATA%\\Granola`

#### Scenario: Búsqueda de la superficie eliminada

- **WHEN** se busca `granola.ai`, `Granola` o `granolaOAuth` en `app/src`
- **THEN** no hay coincidencias en código alcanzable (solo puede quedar el crédito histórico en la
  documentación, si aplica)

### Requirement: La importación local de reuniones sigue disponible

La app SHALL poder importar reuniones desde archivos del usuario (CSV/exportaciones locales) sin
depender de ninguna cuenta ni servicio externo.

#### Scenario: Importar un archivo

- **WHEN** el usuario elige importar desde un archivo de su equipo
- **THEN** la app crea las reuniones a partir de ese archivo sin pedir credenciales de terceros

#### Scenario: La interfaz ya no ofrece Granola

- **WHEN** el usuario abre Ajustes y el onboarding
- **THEN** no hay sección, paso ni anuncio de importación desde Granola

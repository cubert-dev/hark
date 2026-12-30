# Spec Delta

## ADDED Requirements

### Requirement: Todos los colores de la interfaz salen de tokens centralizados

La interfaz SHALL tomar cada color de un token declarado en `app/src/renderer/src/styles.css` y SHALL
NOT contener colores de marca sueltos (HEX literales) en componentes, pantallas u hojas de estilo.

#### Scenario: Barrido de colores sueltos

- **WHEN** se busca un color de la paleta escrito como HEX literal en `app/src/renderer/src/**/*.{css,tsx,ts}`
- **THEN** no aparece ninguno: los componentes usan `var(--bg)`, `var(--ink)`, `var(--accent)` y sus pares

#### Scenario: Cambiar la marca en un solo sitio

- **WHEN** se cambia el valor de `--accent` en el bloque de tema claro
- **THEN** cambian enlaces, foco e indicadores de grabación sin tocar componentes

### Requirement: La paleta implementa la identidad en modo claro y oscuro

El tema claro SHALL usar mineral `#F2F4F2` de fondo, blanco de superficie, grafito `#1A2326` de texto,
bruma `#CDD8D8` de bordes y petróleo `#122B31` como color primario. El tema oscuro SHALL usar grafito
de fondo, petróleo de superficie y mineral de texto, y SHALL seguir la preferencia del sistema.

#### Scenario: Modo claro

- **WHEN** el sistema está en modo claro y la app arranca
- **THEN** el fondo es `#F2F4F2`, el texto `#1A2326` y las tarjetas blancas

#### Scenario: Modo oscuro

- **WHEN** el sistema cambia a modo oscuro con la app abierta
- **THEN** el fondo pasa a `#1A2326` y las superficies a `#122B31`, sin reiniciar la app

### Requirement: El contraste de texto cumple WCAG AA

Las combinaciones de texto sobre fondo de la interfaz SHALL cumplir una relación de contraste de al
menos 4.5:1, y la verificación SHALL ser reproducible con un script del repo, no una apreciación visual.

#### Scenario: Verificación de los pares de texto

- **WHEN** se ejecuta la verificación de contraste sobre los tokens de texto y sus fondos
- **THEN** reporta el par oscuro sobre el acento de modo oscuro y todos los pares pasan 4.5:1
- **AND** si un par falla, el script sale con código distinto de cero

#### Scenario: Acento sobre fondo oscuro

- **WHEN** el acento se usa como texto o ícono sobre el fondo oscuro
- **THEN** el valor aclarado `#6FA79E` da al menos 4.5:1 sobre `#1A2326` y sobre la superficie `#122B31`

### Requirement: Los estados funcionales usan tonos sobrios declarados aparte

Error, advertencia y éxito SHALL usar tonos desaturados propios (`--danger` y sus derivados), SHALL
NOT reutilizar el acento de marca y SHALL mantener AA sobre su fondo.

#### Scenario: Texto de error en modo claro

- **WHEN** un ajuste falla y se muestra el mensaje de error
- **THEN** el texto usa `--danger` `#8C4039` sobre el fondo claro, con contraste de al menos 4.5:1

#### Scenario: Texto de error en modo oscuro

- **WHEN** el mismo error se muestra en modo oscuro
- **THEN** el texto usa `--danger` `#E0A0A0` sobre el fondo oscuro, con contraste de al menos 4.5:1

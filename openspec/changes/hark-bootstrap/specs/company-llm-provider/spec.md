# Spec Delta

## ADDED Requirements

### Requirement: OpenRouter es un proveedor seleccionable que solo pide la API key

Ajustes → Modelos SHALL ofrecer "OpenRouter" como opción propia, con la URL base fija
`https://openrouter.ai/api/v1`, un campo para pegar la API key y un selector de modelo poblado con el
catálogo real que devuelve el servidor. El usuario SHALL NOT tener que escribir la URL ni el
identificador del modelo a mano.

#### Scenario: Conectar la cuenta corporativa

- **WHEN** el usuario elige OpenRouter, pega su API key y la app consulta el catálogo
- **THEN** el selector muestra los modelos disponibles en OpenRouter (incluidos los de texto y, si el
  endpoint los expone, los de audio)
- **AND** la app hace una pregunta corta al modelo elegido antes de guardarlo

#### Scenario: Verificación fallida

- **WHEN** la API key es inválida, está sin saldo o no hay red
- **THEN** la app muestra el motivo en lenguaje claro y NO activa el proveedor
- **AND** la reunión sigue funcionando con el modelo local que ya estaba configurado

### Requirement: La API key se guarda cifrada por el sistema operativo

La clave SHALL almacenarse con el almacén seguro del SO (`safeStorage`: Keychain en macOS, DPAPI en
Windows) y SHALL NOT escribirse en texto plano en archivos de configuración, en el registro de la app
ni en logs.

#### Scenario: Inspección de lo persistido

- **WHEN** se revisa el archivo de ajustes y los logs de la app después de guardar la clave
- **THEN** no aparece la clave en claro en ningún archivo legible por otro usuario de la máquina
- **AND** el valor cifrado solo se puede descifrar en la sesión del usuario que lo guardó

#### Scenario: Reinstalar o abrir con otro usuario del sistema

- **WHEN** otra cuenta del sistema operativo abre la app en la misma máquina
- **THEN** la clave no se descifra y la app pide una clave propia a esa persona

### Requirement: La app declara qué texto sale de la máquina y conserva la opción local

La interfaz SHALL indicar junto al proveedor que las transcripciones, resúmenes y preguntas viajan al
servidor configurado, y SHALL permitir volver al modelo local sin perder reuniones.

#### Scenario: Aviso de salida de datos

- **WHEN** el usuario selecciona OpenRouter
- **THEN** la pantalla muestra la dirección de destino y que el audio nunca sale del equipo

#### Scenario: Volver a local

- **WHEN** el usuario cambia de OpenRouter al modelo local
- **THEN** la app deja de hacer llamadas al servidor externo en la siguiente reunión
- **AND** las reuniones ya creadas siguen legibles y exportables

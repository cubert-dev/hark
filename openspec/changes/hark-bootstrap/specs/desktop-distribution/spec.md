# Spec Delta

## ADDED Requirements

### Requirement: Un tag `v*` publica el instalable de macOS (y Windows cuando esté habilitado)

El repo SHALL compilar en GitHub Actions, sin intervención manual, un `.dmg`/`.zip` para macOS arm64 y
SHALL publicarlo en un Release del repo del equipo junto con `latest-mac.yml`. Windows SHALL producirse
solo cuando la variable `BUILD_WINDOWS` del repositorio esté encendida, porque todavía no hay una PC
Windows donde verificar el instalador.

#### Scenario: Publicar la primera versión

- **WHEN** se empuja un tag `v0.1.0` con Windows apagado
- **THEN** el workflow termina en verde y el Release contiene el `.dmg`/`.zip` de macOS y `latest-mac.yml`
- **AND** el nombre del archivo es estable (`Hark-mac-arm64.dmg`) para que el enlace de descarga no cambie

#### Scenario: Windows habilitado más adelante

- **WHEN** `BUILD_WINDOWS` está en `true` y se empuja un tag
- **THEN** el mismo Release incluye además `Hark-windows-x64-setup.exe` y `latest.yml`

#### Scenario: Build roto

- **WHEN** una plataforma habilitada falla al compilar o en sus pruebas
- **THEN** no se publica el Release
- **AND** el log dice qué plataforma falló y en qué paso

### Requirement: La instalación funciona sin firma ni Store, con instrucciones explícitas

La app SHALL poder instalarse en macOS 15+ y Windows 11 sin certificado de Apple ni de Microsoft, y
el repo SHALL documentar el procedimiento exacto por plataforma y la comprobación previa de Smart
App Control en Windows.

#### Scenario: Primer arranque en un Mac

- **WHEN** la persona abre el `.dmg` descargado del Release y arrastra Hark a Aplicaciones
- **THEN** al abrirlo por primera vez ve el aviso de Gatekeeper y lo resuelve con Ajustes del Sistema →
  Privacidad y Seguridad → "Abrir igualmente", como describe la guía del repo

#### Scenario: Primer arranque en Windows con Smart App Control apagado o en evaluación

- **WHEN** la persona ejecuta el instalador y SmartScreen advierte sobre el editor desconocido
- **THEN** puede continuar con "Más información → Ejecutar de todas formas"

#### Scenario: Máquina con Smart App Control encendido

- **WHEN** `VerifiedAndReputablePolicyState` vale 1 en la máquina
- **THEN** la guía indica que el instalador sin firma será bloqueado y que la salida es firmar con
  certificado OV o desactivar Smart App Control, decisión que se escala antes de esa instalación

### Requirement: Las actualizaciones se sirven desde el repo propio

La aplicación SHALL consultar su feed de actualizaciones en el repositorio del equipo y SHALL NOT
contactar los servidores de Frigade; si el sistema no permite aplicar la actualización sin firma,
SHALL informarlo y ofrecer la descarga manual de la versión nueva.

#### Scenario: Nueva versión publicada

- **WHEN** se publica una versión superior en el repo del equipo y la app comprueba actualizaciones
- **THEN** detecta la versión nueva desde ese Release y ninguna petición va a un dominio de Frigade

#### Scenario: Actualización bloqueada por la firma

- **WHEN** la aplicación no puede aplicar la actualización en macOS por no estar firmada
- **THEN** muestra un aviso con el enlace al Release para descargar e instalar a mano
- **AND** las reuniones y ajustes se conservan al reemplazar la app

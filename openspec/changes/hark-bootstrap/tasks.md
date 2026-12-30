# Tasks: hark-bootstrap

## 1. Repo y andamiaje

- [x] 1.1 Repo `hark` con el código de Yogurt v0.3.128 en `main`, remotos `origin` (propio) y `upstream` (FrigadeHQ/yogurt) — verificado: `git remote -v` (origin cubert-dev/hark, upstream FrigadeHQ/yogurt) y `git log`
- [x] 1.2 OpenSpec inicializado (`openspec init`), `hermes skills trust` ejecutado y andamiaje commiteado — verificado: `openspec doctor`/`openspec list` y `hermes skills trust`
- [x] 1.3 `README.md` de Hark: qué es, stack, cómo construir, cómo instalar, estado y enlace a `openspec/`
- [x] 1.4 `LICENSE` intacto + nota de fork en README; `TRADEMARKS.md` conservado sin editar

## 2. Identidad de la app (`app-identity`)

- [x] 2.1 `electron-builder.yml`: `appId: so.hark.app`, `productName: Hark`, `copyright`, `publish` al repo propio, `protocols` con `hark`, nombres de artefacto `Hark-*` — verificado por lectura de `app/electron-builder.yml`; falta el build real
- [ ] 2.2 Directorio de datos propio (`Hark`) verificado en macOS y Windows por ruta, sin migrar datos de Yogurt
- [x] 2.3 Iconos y tray propios generados desde el maestro `hark-icono-1024.png` (icns, ico, PNG 16–1024, tray) y cableados en `build/` y `resources/` — verificado: `python3 scripts/hark-icons.py` genera icon.icns (hasta 1024 @2x), icon.ico (16–256) y build/icons/*.png
- [x] 2.4 Cadenas visibles sin la marca ajena: `en.json` y `es.json` con "Hark" donde corresponde; crédito de fork en Acerca de — verificado: 0 apariciones de "Yogurt" en `app/src` y `app/test`
- [x] 2.5 Prueba de marca: falla si una cadena visible de `es.json`/`en.json` contiene "Yogurt" (salvo crédito)

## 3. Proveedor OpenRouter (`company-llm-provider`)

- [x] 3.1 Preset "OpenRouter" en Ajustes → Modelos: URL canónica fija, campo único de API key, selector poblado desde `GET /api/v1/models` — implementado y `tsc` en verde; el catálogo de modelos ya lo consultaba el proveedor `server`
- [x] 3.2 Verificación previa a activar (pregunta corta al modelo elegido) y mensajes de error claros para key inválida / sin saldo / sin red
- [x] 3.3 Rechazo de guardado en claro: en darwin/win32 sin `safeStorage` disponible la app no guarda la key y explica por qué
- [x] 3.4 Texto de privacidad junto al proveedor (transcripciones y resúmenes van a la dirección configurada; el audio no sale) y vuelta al modelo local — ya existía en el proveedor `server` (componente `Where`), verificado en el código
- [x] 3.5 Pruebas: preset produce `kind: 'server'` con URL canónica; no acepta URL arbitraria; key no aparece en claro en el archivo de ajustes

## 4. Distribución (`desktop-distribution`)

- [x] 4.1 `release.yml`/`preview.yml` adaptados: `publish` y feed de actualizaciones a `hpascual/hark`, nombres `Hark-*`, mac arm64 + win x64. La firma Azure queda **opcional**: sin credenciales del repositorio el instalador sale sin firmar, que es lo que buscamos — verificado por lectura del workflow
- [x] 4.2 Workflow de build manual (`workflow_dispatch`) para probar sin publicar Release
- [ ] 4.3 First build en verde en GitHub Actions con los artefactos descargables (verificación real, con enlace al run)
- [x] 4.4 Guía de instalación en el repo: macOS "Abrir igualmente", Windows SmartScreen, y comprobación de Smart App Control con `VerifiedAndReputablePolicyState`
- [x] 4.5 Verificar que no queda ninguna petición a dominios de Frigade en el código de actualizaciones

## 5. Verificación y entrega

- [x] 5.1 `npx tsc -p app` en verde y suite completa 455 archivos en verde (8267 pruebas)
- [ ] 5.2 Tag `v0.1.0` → Release con `.dmg`/`.zip` de macOS + `latest-mac.yml` y checksums (Windows queda tras `BUILD_WINDOWS`)
- [ ] 5.3 Prueba de instalación real en los Mac del equipo (Hugo), con key de OpenRouter propia, reunión en español y resumen funcionando
- [ ] 5.4 Reportar resultado, pendientes y costo mensual real (minutos de CI consumidos)

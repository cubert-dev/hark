# Tasks: hark-remove-granola-import

## 1. Quitar la superficie de red y de datos

- [ ] 1.1 Borrar `main/granolaOAuth.ts`, `main/granolaMcp.ts` y `main/granola.ts`
- [ ] 1.2 Borrar `main/granolaIpc.ts` y desregistrar sus manejadores en `main/index.ts`
- [ ] 1.3 Retirar las pruebas exclusivas de la importación de Granola

## 2. Quitar la interfaz

- [ ] 2.1 Borrar `renderer/src/components/GranolaImport.tsx`
- [ ] 2.2 Quitar la sección de Ajustes, el paso del onboarding y el anuncio que la ofrecen
- [ ] 2.3 Limpiar de las 32 tablas de idioma las claves que solo usaban esos componentes

## 3. Verificación

- [ ] 3.1 `grep` de `granola.ai` / `granolaOAuth` en `app/src`: sin resultados alcanzables
- [ ] 3.2 `npx tsc -p app` en verde
- [ ] 3.3 `npx vitest run` en verde (la importación por archivo sigue cubierta)
- [ ] 3.4 Instalar en una Mac (Hugo) y comprobar que Ajustes/onboarding ya no ofrecen Granola

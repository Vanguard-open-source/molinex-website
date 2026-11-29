# Aporte de Antony a la landing Molinex

Autor de los commits: `saavedraantony-max`, con el correo noreply asociado al ID público de su cuenta de GitHub. Se conserva la autoría y el historial del equipo.

## Features y archivos

| Feature | Aporte | Archivos principales |
| --- | --- | --- |
| `feature/landing-contact-experience` | Empresa/molino, validación, estados bilingües, conservación de datos y bloqueo de envíos repetidos | `index.html`, `contact.js`, `contact.test.cjs`, `script.js`, `enhancements.css`, `i18n/en.json`, `i18n/es.json` |
| `feature/landing-about-team` | Cinco integrantes, sección antes del contacto, poster local y video configurable | `index.html`, `team.js`, `team.test.cjs`, `media-config.js`, `assets/media/team-poster.svg`, `product-video.js`, `script.js`, estilos y traducciones |
| `feature/landing-responsive-media` | Composición móvil, foco, teclado, movimiento reducido y pruebas de navegador | `enhancements.css`, `index.html`, `script.js`, `responsive.browser.test.cjs`, este registro |

Cada feature contiene tres commits de contenido, con los mensajes en inglés propuestos por la guía. Los merges se conservan por separado, sin squash, con el mensaje generado `Merge branch 'feature/…' into develop`.

## GitFlow y convenciones

- `main`: versiones publicadas y aprobadas. Este aporte no crea un release ni modifica `main`.
- `develop`: integración de las features. Cada feature parte de `develop`, se publica, se termina mediante merge sin squash y se eliminan sus ramas temporales local y remota. El proyecto queda en `develop`.
- Features: `feature/landing-<objetivo-en-kebab-case>`; no repetir `feature/feature/`.
- Releases futuras: `release/<MAJOR.MINOR.PATCH>`, por ejemplo `release/1.1.0`; se preparan desde `develop`, se integran en `main` y `develop` y se etiquetan como `v1.1.0` tras la aceptación del equipo.
- Hotfixes futuras: `hotfix/<MAJOR.MINOR.PATCH>`, por ejemplo `hotfix/1.1.1`; parten de `main`, se incorporan a `main` y `develop` y reciben el tag correspondiente.
- SemVer: MAJOR para cambios incompatibles, MINOR para funciones compatibles y PATCH para correcciones compatibles. Los ejemplos anteriores no son releases creadas en este aporte.
- Conventional Commits: `type(scope): description`, por ejemplo `feat(contact): add company and validated inquiry fields`. Se utilizan `feat`, `fix`, `style` y `test` según el cambio. Los commits de merge mantienen el mensaje automático de GitFlow solicitado.

Fuentes: [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/), [modelo de Vincent Driessen](https://nvie.com/posts/a-successful-git-branching-model/), [GitLab](https://about.gitlab.com/blog/what-is-gitflow/), [Atlassian](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow), [Git Flow cheatsheet](https://danielkummer.github.io/git-flow-cheatsheet/index.html) y [SemVer 2.0.0](https://semver.org/spec/v2.0.0.html).

## Dependencias del equipo

El formulario consume `MolinexLandingApi.create({ apiBaseUrl }).submitInquiry(body, language)`, que corresponde a Brayan. Cuando se integre ese adaptador, debe cargarse antes de `script.js`; igualmente la configuración pública debe estar disponible en `MOLINEX_CONFIG`. Este aporte no copia su transporte HTTP ni sus cambios de configuración. Si falta el adaptador, se muestra indisponibilidad y se conservan los datos, sin afirmar que fueron enviados.

El contrato del ZIP contiene `fullName`, `email`, `companyName`, `phoneNumber` (opcional, se envía null) y `message` (máximo 2000 caracteres). La UI solo limpia tras recibir un recurso con ID numérico positivo; corresponde al adaptador exigir HTTP 201. Rechazos, red, timeout y recursos sin confirmación no limpian los valores. No hay reintento automático del POST.

El reproductor compartido propuesto de Brayan aún no estaba integrado. Se reutiliza el `product-video.js` existente de Luisa, ampliándolo únicamente con etiquetas opcionales por sección. El video del producto conserva su comportamiento. `teamVideoId` y `productVideoId` permanecen en null; para habilitar el equipo se coloca únicamente el ID de 11 caracteres del video aprobado en `media-config.js`. No se inventan enlaces, fotos, funciones personales ni testimonios.

## Verificación ejecutada el 29/11/2026

Pruebas de lógica sin dependencias externas:

```powershell
node --test contact.test.cjs team.test.cjs product-video.test.cjs plans.test.cjs
```

Pruebas de navegador: requieren Playwright disponible en `node_modules` o `NODE_PATH` y Chrome instalado. También se admite `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` para un ejecutable de Chromium ya instalado.

```powershell
node --test responsive.browser.test.cjs
```

Resultado conjunto: **19 pruebas aprobadas, 0 fallidas** en Chrome 158.0.8127.38. Revisión en 360, 768 y 1440 px, en inglés y español: sin scroll horizontal, cinco integrantes, campos visibles con texto de al menos 16px y ambos marcos 16:9. Se comprobaron menú por teclado/Escape, enlaces a secciones con foco, movimiento reducido y activación por Enter del video de prueba. Se generaron 18 capturas de producto, equipo y contacto; se revisó este aporte mediante pruebas locales, sin certificación del release global.

Las pruebas de navegador sirven los archivos reales mediante interceptación local de solicitudes. El catálogo, el adaptador y la respuesta de confirmación son simulados; los servicios externos se bloquean. El ID de video sintético solo existe en la prueba. **Estos resultados no acreditan conectividad remota, CORS, recepción real de consultas ni reproducción de videos definitivos.** El navegador integrado no pudo acceder al servidor HTTP local; las comprobaciones se ejecutaron con Chrome mediante Playwright. Las capturas usan fuentes de respaldo porque se bloquean recursos externos.

Para regenerar capturas, establecer `MOLINEX_EVIDENCE_DIR` en una carpeta de salida antes de ejecutar la prueba de navegador. El servidor de vista previa no es necesario para estas pruebas.

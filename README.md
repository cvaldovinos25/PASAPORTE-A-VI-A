# Pasaporte a Viña (Salcobrand) · versión 15

App web estática (HTML, CSS y JS, sin compilar) para GitHub Pages. La cámara reconoce el pasaporte impreso y los stickers por su diseño (sin QR) con MindAR.

## Cómo se consigue un sello (regla de la campaña)
Cada marca (OGX, Cluny, Mossy, Cacao Butter) entrega 1 sello con 3 actividades, siempre en este orden:
1. Jugar el juego virtual de la marca.
2. Subir una historia en redes con la marca.
3. Comprar sobre $5.000 en la marca (la última actividad).

Al realizar la compra, en caja se entregan los 3 stickers de la marca. La persona los pega en su pasaporte y los escanea con la app: eso desbloquea el sello. El aviso aparece en Inicio, en Marcas, en cada actividad y sobre la cámara (`AVISO` en `js/config.js`).

## Publicar
1. Sube el CONTENIDO de la carpeta `pasaporte/` a la raíz del repositorio (no la carpeta misma).
2. Espera a que GitHub Pages publique y revisa el número de versión.
3. En `js/config.js` pega la URL de tu Apps Script (`API_URL`) y cambia `CLAVE_PRUEBA` antes del lanzamiento.
4. Hoja **Cuentas** (contacto, nombre y actividades hechas o pendientes por cuenta): al pegar `Code.gs`, ejecuta `preparar` una vez desde el editor. Se actualiza sola.
5. Hojas **Ranking juegos** y **Finalistas** (se crean con `preparar`): el ranking usa el mejor puntaje de cada persona en el juego de cada marca; Finalistas lista a quienes tienen al menos N sellos de marca (N en la celda B1, por defecto 4), ordenados por puntaje total. Los juegos aún no están integrados: cuando existan, llamar `PV_API.puntaje('ogx', puntos)` al terminar una partida.
6. Publica `apps-script/Code.gs` como aplicación web (acceso: cualquiera) y vuelve a implementarla cada vez que lo edites.

## Modo prueba
Abre el sitio con `?prueba=TU_CLAVE` para marcar actividades a mano. Solo en ese modo funcionan los enlaces `?a=marca-actividad` y `?p=ID`. Sin modo prueba están desactivados (si no, compartir un enlace regalaría actividades).

## Stickers y página del pasaporte
- `tools/gen_stickers.py` y `tools/gen_pagina.py` generan las imágenes; `tools/compilar.html` las compila al `.mind` (`targets/pasaporte-y-stickers.mind`). Objetivo 0 = página, 1 a 12 = stickers en el orden de `STICKERS`.
- Si cambias el diseño de la página o de los stickers, vuelve a compilar el `.mind`.
- Imprime con tinta/barniz resistente y superficie mate (ver recomendaciones de materiales aparte).

## Limitaciones conocidas
- Un sticker se reconoce por su diseño: una foto del sticker también funciona. El servidor impide repetir una actividad por pasaporte, pero no distingue sticker real de foto.
- El Apps Script no autentica a quien envía: quien conozca un ID podría enviar sellos. Para más control, valida en caja o agrega un código por sticker.
- No funciona dentro de navegadores integrados (Instagram, WhatsApp, TikTok): abrir en Chrome o Safari.
- Probado con navegador automatizado y cámara simulada; falta probar en teléfonos reales.

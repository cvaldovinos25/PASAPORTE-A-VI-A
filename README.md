# Pasaporte a Viña (Salcobrand)

App web para GitHub Pages. Al abrir pide el registro (nombre completo, correo y número de teléfono) y recuerda la cuenta en el teléfono. Muestra las 4 marcas (OGX, Cluny, Mossy, Cacao Butter) con 3 actividades cada una (juego virtual, post en redes y compra sobre $5.000) como checklist. **Cada marca entrega 1 solo sello, al completar sus 3 actividades**, una cámara que escanea QR y un QR personal por pasaporte.

## Cómo funciona

- **Registro y recuerdo de cuenta:** se guarda en `localStorage` del teléfono. Si se pierde (otro teléfono, borrar datos), "Entrar" recupera la cuenta con correo y teléfono.
- **Sellos:** son 4 (uno por marca). Cada uno se consigue al completar las 3 actividades de la marca. Las actividades se leen siempre del servidor al abrir, por eso el pasaporte las muestra aunque cambie de teléfono. Cada marca-actividad cuenta una sola vez por persona. La hoja `Completos` registra cuándo cada persona completó una marca.
- **Cámara (Escanear):** reconoce la **página impresa del pasaporte** con MindAR (la propia ilustración es el marcador, sin QR) y proyecta encima, sin casillas, los sellos que la persona ya tiene. Además lee QR:
  - QR de actividad (`?a=ogx-juego` o `?a=ogx-social`): suma esa actividad. También funciona con la cámara nativa del teléfono, porque es un enlace.
  - QR de pasaporte (`?p=SB-27-XXXXX`): muestra los sellos de esa persona (nombre abreviado y sellos, nunca correo ni teléfono).
- **Compra:** no lleva QR público. El cajero escanea el QR personal de la persona y registra la compra sobre $5.000 (falta definir cómo se valida en caja o con Mi Salcobrand).
- **Sin internet:** los sellos se guardan y se envían cuando vuelve la conexión.

## Puesta en marcha

1. **Google Sheets:** crea una hoja nueva, abre Extensiones > Apps Script y pega `apps-script/Code.gs`. Ejecuta la función `preparar` una vez (crea las hojas Personas, Sellos, Eventos y Resumen).
2. **Publicar el script:** Implementar > Nueva implementación > Aplicación web. Ejecutar como: yo. Acceso: cualquier usuario. Copia la URL que termina en `/exec`.
3. **Conectar:** pega esa URL en `js/config.js` (campo `URL`). Si queda vacío, la app funciona en modo local (solo en el teléfono, sirve para probar).
4. **GitHub Pages:** sube la carpeta a un repositorio y activa Pages (Settings > Pages > rama main, carpeta raíz).
5. **QR de actividades:** abre `qr-actividades.html` en el sitio publicado, revisa la dirección e imprime los 8 QR (juego virtual y post en redes por marca).
6. **Juegos virtuales:** están por definir por marca. Cuando existan, pon la dirección en `url` de la actividad `juego` en `js/config.js` para mostrar el botón "Abrir experiencia".

## Página del pasaporte con realidad aumentada (MindAR)

La cámara reconoce la ilustración de la página y estampa los sellos sobre ella.

1. **Diseña la página** (imagen PNG o JPG de 1000 px de ancho o más). Debe tener mucho detalle y contraste (ilustración, textura, texto, ornamentos). Las zonas blancas o planas no se siguen bien. Deja libre una zona grande para los sellos.
2. **Compila la imagen:** abre `tools/compilar.html` en el sitio publicado (o en un servidor local), sube la imagen y descarga `targets.mind`. Guárdalo en `targets/` (por ejemplo `targets/pagina-pasaporte.mind`).
3. **Ajusta `PAGINA` en `js/config.js`:** nombre del `.mind`, tamaño de la imagen (`ancho`, `alto`), `tamano` del sello y la posición de cada sello como fracción de la página (`x`, `y` desde la esquina superior izquierda) con su giro `r` en grados.
4. **Imprime** en papel mate, de al menos 10 cm de ancho, con buena luz y sin brillo.

Se incluye la tarjeta "El mejor regalo 2026" (enderezada desde tu foto) ya compilada (`targets/pagina-pasaporte.jpg` y `.mind`) para probar: imprímela o ábrela en otra pantalla y apunta la cámara de la app. Los sellos que se ven son los de la cuenta abierta en ese teléfono.

## Modo prueba

Abre el sitio con `?prueba=CLAVE` (la clave está en `js/config.js`, `CLAVE_PRUEBA`). Aparece la etiqueta MODO PRUEBA y cada actividad permite marcar y desmarcar a mano. Los sellos de prueba quedan con origen `prueba` en la hoja. Para salir: `?prueba=off`. **Cambia la clave antes del lanzamiento.**

## Antes de lanzar

- Los QR de actividad no están firmados: quien los fotografíe puede sumar el sello sin hacer la actividad. Para el concurso real conviene que la experiencia RA o el cajero confirmen la acción en el servidor (códigos firmados o de un solo uso).
- La compra sobre $5.000 debe validarse con la compra real (cajero o Mi Salcobrand). Hoy se marca solo en modo prueba o desde el servidor.
- Premios: 2 o 3 sellos dan 50% de descuento en las marcas con sello, y 4 sellos dejan entre los principales concursantes por 4 entradas al Festival. Se editan en `js/config.js`. Falta definir cómo se aplica el descuento en caja y cómo se elige a los principales concursantes.
- Safari borra el almacenamiento local tras unos 7 días sin uso; por eso existe "Entrar" con correo y teléfono.
- Datos personales: revisar bases legales, consentimiento y política de privacidad con Legal. Revisar también los derechos del Festival.
- Fechas y premios son propuestas editables en `js/config.js`.
- La realidad aumentada depende del papel, la luz y el diseño de la página: pruébala impresa y en teléfonos reales (iPhone y Android).
- Probado con navegador de escritorio y cámara simulada. Falta probar en teléfonos reales y con el Apps Script real.

## Estructura

```
index.html            app
qr-actividades.html   página para imprimir los QR
css/app.css
js/config.js          marcas, actividades, premios, URL del servidor, clave de prueba
js/store.js           estado local y cola de envíos
js/api.js             comunicación con Apps Script
js/stamps.js          sellos de línea
js/scanner.js         lectura de QR sobre el video de la cámara
js/ar-mindar.js       realidad aumentada: sellos sobre la página (MindAR + three.js)
targets/              página del pasaporte (imagen y .mind compilado)
tools/compilar.html   compila la imagen de la página a .mind
js/app.js             interfaz
js/vendor/            jsQR, qrcode-generator, MindAR y three.js
apps-script/Code.gs   servidor (Google Sheets)
```

## Sellos y animación

Los sellos son los de la presentación (`img/sellos/<marca>.png`, transparentes), dibujados sobre un círculo blanco, con la fecha real compuesta encima en canvas (`js/stamps.js`). Al completar la tercera actividad de una marca se reproduce la animación de estampado (golpe con rebote, ondas, salpicaduras y pequeño temblor; keyframes `.stampbig` en `css/app.css`). En AR se usa el mismo PNG sobre un disco blanco.

## Stickers por actividad (reconocimiento del diseño, sin QR)

Cada actividad puede entregar un sticker redondo. La cámara de Escanear lo reconoce por su dibujo (MindAR), igual que la página del pasaporte, y marca la actividad tras ~1 s con el sticker quieto (`STICKER_MS` en `js/config.js`). Con las 3 actividades de una marca se desbloquea el sello.

- Diseños de prueba: `tools/gen_stickers.py` (genera `targets/stickers/*.png`); hoja imprimible: `stickers-imprimir.html` (22 mm).
- `targets/pasaporte-y-stickers.mind` = objetivo 0 la página + objetivos 1 a 12 los stickers, en el orden de `STICKERS` (`js/config.js`). Si cambias el arte, vuelve a compilar con `tools/compilar.html` subiendo la página y luego los 12 stickers en ese orden, y reemplaza el `.mind`.
- Reglas para el arte final: mucho detalle y alto contraste (sin fondos lisos), cada sticker claramente distinto, mínimo ~3 cm, acabado mate (el brillo estropea el reconocimiento).
- Limitación de seguridad: el diseño es el mismo en todos los stickers de una actividad, así que una foto del sticker también se reconoce. Úsalo con entrega en tienda y límite de una vez por actividad por pasaporte (ya lo valida el servidor); para códigos únicos por sticker haría falta NFC o QR.
- El `.mind` pesa unos 5 MB, la primera carga del escáner es más lenta. No probado en celulares reales.

## Fondo del interior (2 páginas)

`targets/pagina-pasaporte.jpg` (1472 x 940, horizontal) es el diseño plano de las dos páginas del pasaporte: guilloche y rosetas distintas en cada página, microtexto y zona tipo MRZ, que dan muchos puntos de reconocimiento. Se genera con `tools/gen_pagina.py` (editable) o se reemplaza por el arte final. Los 4 sellos se proyectan en la página derecha (posiciones en `PAGINA.sellos`, `js/config.js`). Si cambias la imagen, vuelve a compilar el `.mind` (página primero, luego los 12 stickers).

Diseño actual del interior: estilo pasaporte moderno, tipografía sin serifa (Montserrat), colores sobrios. Cada marca tiene un hueco circular grande para el sello y 3 espacios (22 mm) para los stickers. La pestaña Escanear usa la cámara casi a pantalla completa; el código manual está en el botón "Código".

## Escaneo con stickers (sin pedir QR)

Las actividades de la pestaña Marcas solo envían a "Escanear". Al apuntar la cámara al pasaporte, cada sticker nuevo que se reconoce queda marcado como completado en Marcas; al completar los 3 de una marca aparece el aviso de estampado y el sello se proyecta en su hueco sin volver a apuntar. La cámara pide 720x1280 (vertical) o 1280x720 (horizontal) y se reinicia sola al girar el teléfono. Se siguen hasta 4 objetivos a la vez (página + 3 stickers): si hay más stickers a la vista, acércate a los que faltan.

# Pasaporte a Viña (Salcobrand)

App web para GitHub Pages. Al abrir pide el registro (nombre completo, correo y número de teléfono) y recuerda la cuenta en el teléfono. Muestra las 4 marcas (OGX, Cluny, Mossy, Cacao Butter) con 3 actividades cada una (prueba RA, reto en redes y compra) como checklist, una cámara que escanea QR y un QR personal por pasaporte.

## Cómo funciona

- **Registro y recuerdo de cuenta:** se guarda en `localStorage` del teléfono. Si se pierde (otro teléfono, borrar datos), "Entrar" recupera la cuenta con correo y teléfono.
- **Sellos:** siempre se leen del servidor al abrir, por eso el pasaporte los muestra aunque cambie de teléfono. Cada marca-actividad cuenta una sola vez por persona.
- **Cámara:** escanea dos tipos de QR.
  - QR de actividad (`?a=ogx-prueba`): suma el sello. También funciona con la cámara nativa del teléfono, porque es un enlace.
  - QR de pasaporte (`?p=SB-27-XXXXX`): muestra los sellos de esa persona (nombre abreviado y sellos, nunca correo ni teléfono).
- **Mi QR:** el QR personal contiene solo el número de pasaporte. Se usa en caja para el sello de compra.
- **Sin internet:** los sellos se guardan y se envían cuando vuelve la conexión.

## Puesta en marcha

1. **Google Sheets:** crea una hoja nueva, abre Extensiones > Apps Script y pega `apps-script/Code.gs`. Ejecuta la función `preparar` una vez (crea las hojas Personas, Sellos, Eventos y Resumen).
2. **Publicar el script:** Implementar > Nueva implementación > Aplicación web. Ejecutar como: yo. Acceso: cualquier usuario. Copia la URL que termina en `/exec`.
3. **Conectar:** pega esa URL en `js/config.js` (campo `URL`). Si queda vacío, la app funciona en modo local (solo en el teléfono, sirve para probar).
4. **GitHub Pages:** sube la carpeta a un repositorio y activa Pages (Settings > Pages > rama main, carpeta raíz).
5. **QR de actividades:** abre `qr-actividades.html` en el sitio publicado, revisa la dirección e imprime los 12 QR.
6. **Actividades con RA:** en `js/config.js` puedes poner `url` en cada actividad para mostrar el botón "Abrir experiencia".

## Modo prueba

Abre el sitio con `?prueba=CLAVE` (la clave está en `js/config.js`, `CLAVE_PRUEBA`). Aparece la etiqueta MODO PRUEBA y cada actividad permite marcar y desmarcar a mano. Los sellos de prueba quedan con origen `prueba` en la hoja. Para salir: `?prueba=off`. **Cambia la clave antes del lanzamiento.**

## Antes de lanzar

- Los QR de actividad no están firmados: quien los fotografíe puede sumar el sello sin hacer la actividad. Para el concurso real conviene que la experiencia RA o el cajero confirmen la acción en el servidor (códigos firmados o de un solo uso).
- Los sellos de compra deberían validarse con la compra real (cajero o Mi Salcobrand), no solo por QR.
- Safari borra el almacenamiento local tras unos 7 días sin uso; por eso existe "Entrar" con correo y teléfono.
- Datos personales: revisar bases legales, consentimiento y política de privacidad con Legal. Revisar también los derechos del Festival.
- Fechas, cupos y premios son propuestas editables en `js/config.js`.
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
js/scanner.js         cámara y lectura de QR
js/app.js             interfaz
js/vendor/            jsQR y qrcode-generator
apps-script/Code.gs   servidor (Google Sheets)
```

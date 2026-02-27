# Congelados Docta - Web de pedidos (GitHub Pages)

Sitio estático (sin backend) para armar un carrito y enviar el pedido por WhatsApp.

✅ Incluye:
- Carrito con subtotal
- Modalidad: Envío / Retiro
- Selección de sabores (Empanadas / Tartas / Canastitas)
- Mensaje de WhatsApp armado automáticamente
- Guardado en el navegador (localStorage)

## Cómo subir a GitHub Pages
1. Creá un repo en GitHub (por ejemplo: `congelados-docta`).
2. Subí estos archivos tal cual (carpetas incluidas):
   - `index.html`
   - `styles.css`
   - `script.js`
   - `assets/` (con `flyer.png` y `logo.png`)
3. En el repo: **Settings → Pages**
   - Source: `Deploy from a branch`
   - Branch: `main` / folder: `/ (root)`
4. Guardá y te va a dar el link del sitio.

## Editar WhatsApp / precios / sabores
- WhatsApp: en `script.js` cambiá `WHATSAPP_NUMBER`
- Productos y precios: array `PRODUCTS` en `script.js`
- Sabores: objeto `FLAVORS` en `script.js`

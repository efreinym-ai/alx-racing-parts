# ALX Racing Parts

Sitio web de ALX Racing Parts: piezas de fibra de carbono y rendimiento.
Av. Las Palmas, #44, Herrera, Santo Domingo Oeste · WhatsApp 829-901-1696

- `index.html`: página completa (HTML, CSS y JS en un solo archivo)
- `img/`: fotos optimizadas (Unsplash, licencia libre)
- `logo-alx.jpg`: logo del cliente

Publicado con GitHub Pages.

## Panel de productos (admin.html)

El cliente entra en `/admin.html` con su correo y contraseña para subir productos
(foto, descripción, precio). Usa Supabase (plan gratis):

1. Crear un proyecto en supabase.com.
2. Ejecutar `supabase-setup.sql` en el SQL Editor (con el correo del cliente).
3. Crear el usuario del cliente en Authentication > Users.
4. Poner la Project URL, la anon key y el correo en `config.js`.

Mientras `config.js` esté vacío, la tienda muestra el catálogo de muestra.

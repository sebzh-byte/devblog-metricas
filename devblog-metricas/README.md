# Mi dev-blog — API de métricas

Cuenta las visitas de los sitios estáticos (landing, blog y landing del CMS) por **página**, **día** y **origen**. Tiene un panel en `/` para ver las gráficas.

## Rutas

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/api/collect` | Registra una visita `{ site, path, ref }` |
| GET | `/api/stats` | Resumen de todos los sitios (total, hoy, últimos 14 días) |
| GET | `/api/stats?site=blog` | Páginas más vistas, días y orígenes de un sitio |
| DELETE | `/api/stats?site=blog` | Reinicia un sitio (encabezado `Authorization: Bearer <ADMIN_TOKEN>`) |
| GET | `/api/health` | Estado del servicio |

## Medir un sitio

Pega esto antes de `</body>` en cada sitio y cambia `data-site`:

```html
<script src="https://TU-METRICAS.vercel.app/metrics.js" data-site="blog" defer></script>
```

## Correr en local

```powershell
npm run dev   # http://localhost:4100
```

Sin base de datos guarda en memoria (se borra al reiniciar).

## Desplegar en Vercel

1. Sube la carpeta a un repo de GitHub e impórtalo en Vercel (**Add New > Project > Deploy**).
2. En **Storage** conecta **Upstash Redis** (las variables se agregan solas). Puedes usar la misma base de tu blog: las claves empiezan con `metricas:` y no se mezclan.
3. Opcional: variable `ADMIN_TOKEN` para poder reiniciar contadores.
4. **Redeploy** y pega el script en tus sitios.

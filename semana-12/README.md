# Semana 12 — Ajax y servicios web (React + Django)

**Repositorio:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV->
**Carpeta:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV-/tree/main/semana-12>

React se conecta con la API REST de Django (Semana 8) usando Axios. El recurso de la práctica es `categorias`, en `frontend/src/practica/ListaPractica.jsx`.

## Cómo ejecutar

Se necesitan dos terminales a la vez.

**Django (puerto 8000)**

```powershell
cd semana-12/src
pip install -r requirements.txt
python manage.py runserver
```

**React (puerto 5173)**

```powershell
cd semana-12/frontend
npm install
npm run dev
```

Abrir `http://localhost:5173/`.

## Interfaz

El frontend comparte un menú lateral adaptable entre las secciones de **Gestión** y **Prácticas**. La selección se mantiene en la ruta hash; las vistas no activas permanecen ocultas para conservar su estado, y la práctica S12 consulta la API solo cuando está seleccionada.

## Qué se hizo

| Ejercicio | Contenido |
|---|---|
| 1 | Verificación de la API en `/api/categorias/` y tabla CRUD |
| 2 | CORS en Django con `django-cors-headers` (`settings.py`) |
| 3 | Axios instalado y `src/api.js` con `baseURL` y `timeout` |
| 4 | GET con `useEffect` y lista con `map()` |
| 5 | Estados de carga, error y lista vacía (`try/catch/finally`) |
| 6 | POST con formulario controlado y mensaje del error 400 |
| 7 | DELETE (204) con `filter()` y PATCH (200) con `map()` |
| 8 | Búsqueda con `params: { search }` y `useEffect` con `[buscar]` |

## Cambios en Django

- `corsheaders` en `INSTALLED_APPS` y `CorsMiddleware` al inicio de `MIDDLEWARE`.
- `CORS_ALLOWED_ORIGINS` con `http://localhost:5173`.
- `django-cors-headers` agregado a `requirements.txt`.

## Nota

La API aún no tiene autenticación ni permisos: cualquier persona que conozca la URL puede listar, crear, modificar o eliminar registros.
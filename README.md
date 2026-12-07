# Cena de Voluntarios

Aplicación de registro y sorteos para la Cena de Voluntarios de la iglesia Vida.

## Stack

- **Frontend:** Next.js 15 + React 19 + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes (Serverless)
- **Base de datos:** PostgreSQL via Supabase
- **Deploy:** Vercel

## Configuración local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar variables de entorno en `.env.local`:
   ```
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
   ADMIN_PASSWORD=contraseña-del-panel-admin
   JWT_SECRET=una-cadena-larga-al-azar
   ```

3. Crear las tablas en Supabase ejecutando el contenido de `supabase_schema.sql` en el SQL Editor de Supabase.

4. Ejecutar en desarrollo:
   ```bash
   npm run dev
   ```

## Deploy en Vercel

1. Crea un proyecto en [Vercel](https://vercel.com) e importa este repositorio.
2. Añade las variables de entorno `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD` y `JWT_SECRET` en la sección de Environment Variables del proyecto Vercel.
3. Despliega.

## Estructura

- `/` - Página principal con enlace al registro
- `/register` - Panel de usuario para registrarse
- `/admin` - Panel administrador con registro manual, lista de usuarios y sorteos
- `/api/participants` - Crear y listar participantes
- `/api/draw` - Obtener participantes restantes y realizar sorteos
- `/api/winners` - Listar ganadores

## Características

- Registro de usuarios con nombre, apellido, email y teléfono
- Código de país seleccionable (Paraguay por defecto)
- Teléfono como clave primaria (único)
- Panel admin para registro manual
- Lista completa de participantes
- Sistema de sorteos aleatorios sin repetición
- Diseño centrado en el verde de la marca

## Rendimiento

La aplicación está preparada para soportar ~1000 usuarios concurrentes:
- API Routes serverless de Vercel escalan automáticamente
- Supabase maneja conexiones concurrentes de Postgres
- Si se espera más carga, considerar añadir caching con `unstable_cache` o Redis

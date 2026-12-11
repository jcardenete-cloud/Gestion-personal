# Proyecto de Gestión de Encargos y Personal

Este proyecto consta de un backend en Python (Flask) y un frontend en React (Vite). Está diseñado para ser compatible tanto con bases de datos **Oracle** (modo Thin/Thick) como con **Postgres** (a través de la API y SDK de **Supabase**).

## Requisitos

- Python 3.8+
- Node.js 18+
- Base de datos Oracle o una instancia de Supabase (PostgreSQL)

---

## Configuración del Backend

1. Navega a la carpeta `server`.
2. Instala las dependencias:
   ```bash
   pip install -r requirements.txt
   ```
3. Configura la base de datos en `database.properties` (desarrollo local) o mediante variables de entorno (producción/GitHub).

### Opciones de Configuración (`database.properties`)

Crea o edita el archivo `server/database.properties` con las siguientes propiedades según tu base de datos:

#### Para Oracle Database:
```properties
db.user=tu_usuario
db.password=tu_contrasena
db.dsn=host:puerto/nombre_servicio
# Si utilizas Thick mode, indica la ruta al Oracle Instant Client (ej. C:\oracle\instantclient_21_3)
db.client_path=ruta_al_instant_client
```

#### Para PostgreSQL / Supabase:
```properties
# Configuración de Postgres directa
pg.host=tu_pg_host
pg.project_ref=tu_project_ref
pg.database=postgres
pg.schema=jcf
pg.port=5432

# Credenciales de API de Supabase para acceso HTTP
supabase.url=https://tu_proyecto.supabase.co
# Se utiliza el service_role key en lugar del anon_key para omitir políticas de RLS
supabase.service_role_key=tu_supabase_service_role_key
```

### Variables de Entorno (Producción / GitHub)

En entornos de producción (desplegados desde GitHub), las siguientes variables de entorno tienen prioridad sobre el archivo `database.properties`:
- `PORT`: Puerto en el que corre el servidor backend (por defecto `5000`).
- `SECRET_KEY`: Clave secreta para las sesiones de Flask.
- `PG_HOST`: Host de la base de datos PostgreSQL.
- `PG_PROJECT_REF`: Referencia del proyecto en Supabase.
- `PG_DATABASE`: Nombre de la base de datos (por defecto `postgres`).
- `PG_SCHEMA`: Esquema de la base de datos (por defecto `jcf`).
- `PG_PORT`: Puerto (por defecto `5432`).
- `PG_PASSWORD`: Contraseña de PostgreSQL (utilizada a nivel de aplicación para verificar el inicio de sesión en el modo Postgres).
- `SUPABASE_URL`: URL del proyecto de Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: Clave de API de rol de servicio (Service Role Key) de Supabase (con fallback a `SUPABASE_KEY` si se usa la clave antigua).

4. Ejecuta el servidor de desarrollo local:
   ```bash
   python app.py
   ```
   El servidor correrá en `http://localhost:5000` (o el puerto configurado en `PORT`).

---

## Configuración del Frontend

1. Navega a la carpeta `client`.
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. (Opcional) Configura la URL del backend mediante variables de entorno en un archivo `.env` o `.env.production` (ej. `VITE_API_URL=https://tu-backend.com/api`).
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:5173`.

> [!NOTE]
> La aplicación frontend permite configurar la URL del backend en la pantalla de inicio de sesión. Esta URL tiene prioridad y se guarda en el `localStorage` del navegador.

---

## Automatización y Scripts (Desarrollo Local en Windows)

El proyecto incluye scripts preparados para facilitar el control de los servicios en sistemas Windows:

- **`start_services.bat`**: Inicia tanto el backend como el frontend en segundo plano.
- **`stop_services.bat`**: Detiene automáticamente cualquier proceso escuchando en los puertos `5000` (Backend) y `5173` (Frontend).
- **`run_hidden.vbs`**: Ejecuta `start_services.bat` de forma oculta para no dejar consolas abiertas.
- **`create_shortcuts.ps1`**: Script de PowerShell que crea dos accesos directos en tu escritorio ("Arrancar Gestion Personal" y "Detener Gestion Personal") para controlar la aplicación con un solo clic.

Para crear los accesos directos, abre PowerShell en la raíz del proyecto y ejecuta:
```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force
.\create_shortcuts.ps1
```

---

## Estructura de Tablas

La aplicación gestiona y espera que existan las siguientes tablas en el esquema configurado:

- **`UBICACION`**: Almacena las sedes u oficinas del personal (`REF_UBI`, `A_LUGAR`).
- **`ENCARGOS`**: Proyectos o encargos asignados (`CODIGOPR`, `NOMBRE`, `AREA`, `INICIO`, `FIN`, `CLIENTE`, `FIN_REAL`, `PRESUPUESTO`, `DESCRIPCION`, `INFOR`).
- **`LISTA_PERSONAL`**: Información de los empleados (`REF_PER`, `NOMBRE`, `APELLIDO1`, `APELLIDO2`, `PERFIL`, `BAJA`, `USUARIO`, `ACTIVO`, `REF_UBI`, `INCORPORACION`, `IDEMPLEADO`, etc.).
- **`PERSONAL_PROYECTOS`**: Relación y asignación de personal a proyectos/encargos (`REF_PER`, `CODIGOPR`, `ALTA`, `BAJA`, `PORCENTAJE`, `RTP`).
- **`VACACIONES`**: Control de días festivos y periodos de vacaciones de la plantilla (`ID_VACACION`, `REF_PER`, `DURACION`, `FECHA_DESDE`, `FECHA_HASTA`, `PARTICION_NUM`, `ORIGEN_FICHERO`, `FECHA_CARGA`).
- **`FESTIVOS`**: Registro de días inhábiles por sede (`ID_FESTIVO`, `YEAR`, `REF_UBI`, `FECHA`, `DESCRIPCION`).

> [!TIP]
> Si se utiliza **Oracle**, el backend creará automáticamente las tablas `VACACIONES` y `FESTIVOS`, así como sus respectivas secuencias (`SEQ_VACACIONES`, `SEQ_FESTIVOS`), si detecta que no existen en el inicio de la petición.
> En **Postgres / Supabase**, se asume que todo el esquema de tablas ha sido creado previamente.

### Creación completa en Oracle

El script [`oracle_schema.sql`](./oracle_schema.sql) crea las tablas de negocio, configuración y usuarios de la aplicación, además de las secuencias y triggers necesarios para generar identificadores. Se puede ejecutar varias veces: crea los objetos que falten y no borra ni modifica datos existentes. También añade `PERSONAL_PROYECTOS.TARIFA` si esa columna aún no existe.

Conéctate en SQL*Plus o SQLcl como el usuario propietario del esquema y ejecuta desde la raíz del repositorio:

```sql
@oracle_schema.sql
```

En Oracle, el esquema corresponde al usuario conectado; el usuario debe tener permisos para crear tablas, secuencias y triggers, y alterar `PERSONAL_PROYECTOS`. El script está pensado para una instalación nueva; no sincroniza ni actualiza otras columnas o restricciones de tablas preexistentes.

Los usuarios administradores también disponen de **Exportar a Oracle** en la aplicación. La pantalla descarga un `.sql` con los datos de las 11 tablas; al ejecutarlo, elimina primero los datos existentes en esas tablas y después los inserta, ajustando las secuencias. Conéctate al esquema destino y ejecuta el archivo, por ejemplo:

```text
sqlplus usuario@//servidor:1521/servicio @gestion_personal_oracle.sql
```

SQL*Plus solicitará la contraseña. La aplicación no solicita ni almacena credenciales Oracle: la conexión directa desde el navegador no es segura ni está disponible en esta arquitectura.

---

## Despliegue e Integración Continua (CI/CD)

- **GitHub**: Tanto el frontend como el backend se ejecutan directamente desde GitHub, estando conectados a la base de datos de Supabase a través de su API. Ya no se utiliza Render para el despliegue.
- **Azure Pipelines**: Configurado en [azure-pipelines.yml](file:///e:/fcardene/Utiles/Repositorio_DevOps/Gestion-Personal/azure-pipelines.yml) para sincronizar automáticamente la rama `main` del repositorio de Azure DevOps con un repositorio espejo de GitHub mediante un Personal Access Token (`GITHUB_PAT`).

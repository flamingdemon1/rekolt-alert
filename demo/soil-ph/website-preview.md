# Soil Monitoring website preview

Open `/soil` using the normal local launcher. With no Oracle reader settings,
the page displays three explicitly labelled sample values for layout review.

For Oracle-backed history, run [enable-reader.sql](enable-reader.sql) once on
the existing APEX schema containing `REKOLT_DEMO_PH`. Create a separate ORDS
OAuth client using the client-credentials grant and assign it
`rekolt_demo_sensor_reader`. Put its credentials in the FastAPI environment or
local `.env` using the three `SOIL_ORDS_*` variables in `.env.example`. The base
URL is the HTTPS schema URL through `/ords/<schema alias>`, without a module
suffix. Restart FastAPI, open `/soil`, and refresh after replaying a reading.

The page displays simulated plot-1 readings from Oracle. It shows the latest
stored pH and receipt time and up to 20 rows of history. The browser receives
the readings from FastAPI and can refresh them without Oracle credentials.
Existing ingestion and the APEX chart use the same table. If a configured
Oracle connection fails, the page reports the error rather than showing samples.

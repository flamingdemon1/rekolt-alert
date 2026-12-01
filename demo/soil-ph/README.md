# Simulated plot pH for Rékolt Alert

**Kavish — first run.** Open an ESP32 Arduino project in Wokwi. Replace its sketch and diagram with the two files here. Start the simulation, open Serial Monitor at 115200 and turn the knob. Every ten seconds one JSON reading appears. Try left, centre and right: expect approximately 0, 7 and 14. Save three lines showing the change. This mode uses no account credentials or Oracle connection. The pH number is a simple linear demonstration; real soil requires an appropriate probe, calibration and sampling procedure.

**Oracle setup.** In a fresh REST-enabled demo schema run install.sql once using APEX SQL Workshop → SQL Scripts. In the ORDS OAuth client administration for that schema create a client for client credentials and assign the rekolt_demo_sensor_writer role. Obtain a short-lived access token from your ORDS OAuth token endpoint on your own computer. Keep the client secret there. Copy the deployed HTTPS reading URL from RESTful Services; the module suffix is /rekolt-demo/reading. Before connecting the device, POST a sample JSON line without a token (expect 401 or 403 and no insert), then with the writer token (201). Replay the same line (409); send an inconsistent pH with a new event ID (400). The schema and OAuth client require access from the Oracle account owner.

**Connected simulation.** Use a private execution environment for the bearer token. Wokwi says traffic on its public gateway is monitored. With a private gateway and an ESP32 Arduino core with its public TLS CA bundle enabled, set ENDPOINT in the sketch to the full reading URL. Restart, enter the short-lived bearer token in Serial Monitor and watch for HTTP 201. The sketch waits for Wi-Fi and clock sync before authenticated HTTPS uploads. Keep the shared browser project in offline mode. On the free browser setup you can instead POST its serial samples from your own computer; describe this as a manual transfer during the demo.

**APEX.** Add a line chart with the SQL below. Use RECEIVED_AT on the horizontal axis and PH as the value. Label it “Simulated soil pH · plot-1”. Configure a periodic region refresh or refresh manually after turning the knob. For a demo alert, use a report or badge for values outside an explicitly selected demonstration band and label it as such. Plant-specific targets require a sourced range for the actual crop.

```sql
select received_at, ph
from rekolt_demo_ph
where device = 'plot-1' and source = 'simulated'
order by received_at
```

Wokwi reference: https://docs.wokwi.com/guides/esp32-wifi

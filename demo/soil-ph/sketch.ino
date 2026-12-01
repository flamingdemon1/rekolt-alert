// Simulated soil pH. Leave ENDPOINT empty for the offline Wokwi demo.
#include <WiFi.h>
#include <esp_crt_bundle.h>
#include <esp_http_client.h>
#include <esp_system.h>
#include <time.h>

const char* ENDPOINT = "";
const int PH_PIN = 34;
String token;
char sessionId[17];
unsigned long sequence = 0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  snprintf(sessionId, sizeof(sessionId), "%08lx%08lx",
           (unsigned long)esp_random(), (unsigned long)esp_random());
  if (*ENDPOINT) {
    if (strncmp(ENDPOINT, "https://", 8) != 0) {
      Serial.println("Set an HTTPS endpoint.");
      return;
    }
    WiFi.begin("Wokwi-GUEST", "");
    configTime(0, 0, "pool.ntp.org");
    Serial.println("Enter a short-lived demo bearer token in the private serial console.");
  }
}

void loop() {
  if (Serial.available()) {
    token = Serial.readStringUntil('\n');
    token.trim();
  }
  int raw = analogRead(PH_PIN);
  char reading[160];
  snprintf(reading, sizeof(reading),
           "{\"event_id\":\"%s-%lu\",\"device\":\"plot-1\",\"source\":\"simulated\",\"raw\":%d,\"ph\":%.2f}",
           sessionId, sequence++, raw, raw * 14.0 / 4095.0);
  Serial.println(reading);
  if (strncmp(ENDPOINT, "https://", 8) == 0 && token.length() &&
      WiFi.status() == WL_CONNECTED && time(nullptr) > 1700000000) {
    esp_http_client_config_t config = {};
    config.url = ENDPOINT;
    config.method = HTTP_METHOD_POST;
    config.crt_bundle_attach = esp_crt_bundle_attach;
    config.disable_auto_redirect = true;
    config.timeout_ms = 5000;
    auto client = esp_http_client_init(&config);
    if (client) {
      String auth = "Bearer " + token;
      esp_http_client_set_header(client, "Authorization", auth.c_str());
      esp_http_client_set_header(client, "Content-Type", "application/json");
      esp_http_client_set_post_field(client, reading, strlen(reading));
      esp_err_t result = esp_http_client_perform(client);
      int status = esp_http_client_get_status_code(client);
      Serial.printf("Upload: %s, HTTP %d\n", esp_err_to_name(result), status);
      if (status == 401 || status == 403) token = "";
      esp_http_client_cleanup(client);
    }
  }
  delay(10000);
}

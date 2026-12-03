# Shop password service on Oracle

The Cloudflare Worker manages shop accounts and sessions in D1. It sends password derivation requests to a separate FastAPI process on Oracle over HTTPS. New records use PBKDF2-HMAC-SHA256 with 600,000 iterations. The service also accepts the existing 210,000-iteration SHA-256 records, so no database migration is needed.

## Deploy the Oracle service first

1. Check out the reviewed revision on the Oracle VM. Use the existing Python virtual environment with FastAPI and Uvicorn installed.
2. Generate a random token with `openssl rand -hex 32`. Store it as `SHOP_PASSWORD_SERVICE_TOKEN` in `/etc/rekolt-shop-password.env`, owned by `root` with mode `0600`. Set the same value as a secret on the Cloudflare Worker. Keep it out of build variables, Git and logs.
3. Create `/etc/systemd/system/rekolt-shop-password.service` with the following contents. Adjust the working directory and executable path to match the Oracle checkout.

   ```ini
   [Unit]
   Description=Rekolt Alert shop password service
   After=network.target

   [Service]
   User=ubuntu
   WorkingDirectory=/home/ubuntu/rekolt-alert
   EnvironmentFile=/etc/rekolt-shop-password.env
   ExecStart=/home/ubuntu/rekolt-alert/.venv/bin/python -m uvicorn backend.app.shop_password:app --host 127.0.0.1 --port 8002
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

4. Run `sudo systemctl daemon-reload` and `sudo systemctl enable --now rekolt-shop-password`. Route a stable HTTPS hostname to `http://127.0.0.1:8002` using a named tunnel or an HTTPS reverse proxy on the VM. Use a certificate trusted by Cloudflare. Keep port 8002 bound to loopback and omit request bodies and authorization headers from proxy logs.
5. Verify `POST https://<auth-host>/v1/derive` without a token returns `401`. A controlled request with the configured service token and a test payload should return a 32-byte hash encoded in Base64. The endpoint accepts the password bytes and 16-byte salt in Base64 and an iteration count of `600000` or `210000`.

## Connect the Worker

1. In the Worker runtime settings, configure the secrets `SHOP_PASSWORD_SERVICE_URL` as `https://<auth-host>/v1/derive` and `SHOP_PASSWORD_SERVICE_TOKEN` as the matching Oracle token. These settings are read server-side at request time.
2. Deploy the reviewed Worker change after verifying the Oracle endpoint. Register a throwaway shop account, sign out, and sign in again. An unavailable hashing service yields `503` and the Worker log reason `password_service_unavailable`.

For local development, run the site without the runtime secrets to derive passwords directly through Web Crypto. The staging Worker requires the Oracle service.

# Rékolt Alert

## Development map

- Use `experiment/kreol-voice` for Dokter Plant. The React/TypeScript UI uses Next.js conventions and vinext. Start at `app/check-plant/page.tsx`; hands-free turns and HTTP calls live in `app/components/HandsFreeVoiceConversation.tsx` and `app/lib/voice-client.ts`.
- Python/FastAPI starts at `backend/app/main.py`. Follow voice requests through `backend/app/api/language.py`, provider selection in `backend/app/config.py`, provider calls in `backend/app/services/` and prompt builders in `backend/app/prompts/`.
- The experimental my.t path transcribes speech, generates a Kreol reply and synthesises audio. Keep credentials server-side. Use mocked calls during development, identify live checks that consume wallet credit, and keep transcripts, audio and keys out of usage logs.
- Evaluate farmer-facing changes against short natural turns, relevance to the latest utterance and time to first audible reply. Keep the separate Oracle sensor demo on `experiment/soil-ph-demo`; its setup guide is `demo/soil-ph/README.md` on that branch.

## Commands

From the repository root with dependencies available:

- Windows full stack: `start-local.cmd`. UI only: `npm run dev`. API only: `python -m uvicorn backend.app.main:app --port 8000`.
- Backend tests: `python -m pytest -q`. Frontend tests: `npm run test:frontend`. Lint: `npm run lint`. Production build: `npm run build`. Use Node 22.13 or later.

## References

[README](README.md) for setup, [voice API contract](docs/voice-api-contract.md) for request shapes, [Creole testing](docs/creole-testing.md) for evaluation and [architecture](docs/architecture.md) for the original design. Check the active branch for provider behaviour as the design predates the my.t experiment. See [HANDOFF.md](HANDOFF.md) for current evidence and next steps.

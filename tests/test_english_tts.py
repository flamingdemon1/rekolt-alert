import sys
from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from backend.app.api import language
from backend.app.schemas.requests import SpeechRequest
from backend.app.services.english_tts import EnglishTTSService


def test_english_speech_routes_to_george_and_reuses_model(tmp_path, monkeypatch):
    for name in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        (tmp_path / name).touch()
    loads, requests = [], []

    class FakeKokoro:
        def __init__(self, model, voices):
            loads.append((model, voices))

        def create(self, text, **settings):
            requests.append((text, settings))
            return [0.0], 24_000

    def write_audio(audio, samples, sample_rate, **format_settings):
        assert (samples, sample_rate) == ([0.0], 24_000)
        assert format_settings == {"format": "WAV", "subtype": "PCM_16"}
        audio.write(b"wave")

    monkeypatch.setitem(sys.modules, "kokoro_onnx", SimpleNamespace(Kokoro=FakeKokoro))
    monkeypatch.setitem(sys.modules, "soundfile", SimpleNamespace(write=write_audio))
    monkeypatch.setattr(language, "_english_tts_service", EnglishTTSService(tmp_path))
    for _ in range(2):
        result = language.synthesize_english(SpeechRequest(text="Check the leaves."))
        assert result.body == b"wave"
        assert result.media_type == "audio/wav"
        assert result.headers["cache-control"] == "no-store"

    assert len(loads) == 1
    assert requests == [
        ("Check the leaves.", {"voice": "bm_george", "speed": 1.0, "lang": "en-gb"})
    ] * 2


def test_english_speech_without_voice_installation_returns_503(tmp_path, monkeypatch):
    monkeypatch.setattr(language, "_english_tts_service", EnglishTTSService(tmp_path))
    with pytest.raises(HTTPException) as error:
        language.synthesize_english(SpeechRequest(text="Check the leaves."))
    assert error.value.status_code == 503

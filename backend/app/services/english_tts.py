"""Optional local English speech synthesis with Kokoro's George voice."""

from io import BytesIO
from pathlib import Path
from threading import Lock

_MODEL_DIR = Path(__file__).resolve().parents[3] / "generated" / "english-voice"
_MODEL_FILE = "kokoro-v1.0.onnx"
_VOICES_FILE = "voices-v1.0.bin"


class EnglishSpeechUnavailable(RuntimeError):
    """English neural speech has not been installed on this backend."""


class EnglishTTSService:
    def __init__(self, model_dir: Path = _MODEL_DIR) -> None:
        self._model_dir = model_dir
        self._model = None
        self._lock = Lock()

    def synthesize_wav(self, text: str) -> bytes:
        cleaned = text.strip()
        if not cleaned:
            raise ValueError("Speech text cannot be empty.")

        model_file = self._model_dir / _MODEL_FILE
        voices_file = self._model_dir / _VOICES_FILE
        if not model_file.is_file() or not voices_file.is_file():
            raise EnglishSpeechUnavailable("The English voice is not installed.")

        try:
            from kokoro_onnx import Kokoro
            from soundfile import write
        except ImportError as error:
            raise EnglishSpeechUnavailable("The English voice is not installed.") from error

        with self._lock:
            if self._model is None:
                self._model = Kokoro(str(model_file), str(voices_file))
            samples, sample_rate = self._model.create(
                cleaned, voice="bm_george", speed=1.0, lang="en-gb"
            )
        audio = BytesIO()
        write(audio, samples, sample_rate, format="WAV", subtype="PCM_16")
        return audio.getvalue()

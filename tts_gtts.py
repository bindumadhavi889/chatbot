from gtts import gTTS
from gtts.tts import gTTSError
import os
import uuid

GTTS_LANG_MAP = {
    "en": "en",
    "hi": "hi",
    "te": "te",
    "ta": "ta",
    "kn": "kn",
    "ml": "ml",
    "mr": "mr"
}

def text_to_speech(text: str, language: str):
    lang = GTTS_LANG_MAP.get(language, "en")

    os.makedirs("audio", exist_ok=True)
    out_path = f"audio/reply_{uuid.uuid4().hex}.mp3"

    try:
        tts = gTTS(text=text, lang=lang)
        tts.save(out_path)
        return out_path
    except gTTSError as e:
        print("gTTS failed:", e)
        return None

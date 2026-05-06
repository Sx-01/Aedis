import sys
import json
import os
import struct
import math

try:
    import sounddevice as sd
    from vosk import Model, KaldiRecognizer, SetLogLevel
except ImportError:
    print("ERROR: Missing packages. Run: py -m pip install vosk sounddevice", flush=True)
    sys.exit(1)

SetLogLevel(-1)

DIR = os.path.dirname(os.path.abspath(__file__))
model_dir = next((f for f in os.listdir(DIR) if f.startswith('vosk-model')), None)

if not model_dir:
    print("ERROR: No vosk model found", flush=True)
    sys.exit(1)

model = Model(os.path.join(DIR, model_dir))
rec = KaldiRecognizer(model, 16000)

SILENCE_RMS = 200
MIN_CHARS = 3
last_text = ""

def get_rms(data):
    count = len(data) // 2
    shorts = struct.unpack('<' + 'h' * count, data)
    sum_squares = sum(s * s for s in shorts)
    return math.sqrt(sum_squares / count) if count > 0 else 0

print("READY", flush=True)

with sd.RawInputStream(samplerate=16000, blocksize=4000, dtype='int16', channels=1) as stream:
    while True:
        try:
            data, _ = stream.read(8000)
            raw = bytes(data)
            rms = get_rms(raw)

            if rms < SILENCE_RMS:
                rec.AcceptWaveform(raw)
                continue

            if rec.AcceptWaveform(raw):
                result = json.loads(rec.Result())
                text = result.get("text", "").strip()
                if text and len(text) >= MIN_CHARS and text != last_text:
                    last_text = text
                    print("HEARD:" + text, flush=True)
        except Exception as e:
            continue

"""Voix des histoires en vidéo (branche voix-leo uniquement). Lit tools/voix_histoires.json.
La clé vient du secret GitHub, jamais affichée. Ne régénère pas ce qui existe déjà."""
import base64, json, os, re, urllib.request, urllib.error
KEY = os.environ["ELEVENLABS_API_KEY"].strip(); VOICE = "AfbuxQ9DVtS4azaxN1W7"; DIR = "assets/voix/histoires/"
os.makedirs(DIR, exist_ok=True); LOG = open("tools/voix_log.txt", "w", encoding="utf-8")
def say(*a): print(*a, flush=True); print(*a, file=LOG, flush=True)
def post(body):
    r = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/%s/with-timestamps?output_format=mp3_44100_128" % VOICE,
        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=180) as f: return f.status, json.loads(f.read())
    except urllib.error.HTTPError as e: return e.code, e.read().decode("utf-8", "replace")[:300]
    except Exception as e: return 0, repr(e)[:200]
tot = 0
MAX = int(os.environ.get("MAX_CARACTERES", "0") or 0)   # plafond choisi par Yasser (0 : aucun)
say("plafond", MAX or "aucun")
for j in json.load(open("tools/voix_histoires.json", encoding="utf-8")):
    f = DIR + j["id"]
    if os.path.exists(f + ".mp3"): continue
    t = j["t"]
    if MAX and tot + len(t) > MAX: say(j["id"], "plafond atteint, voix non générée"); continue
    if j["m"] == "v2":
        t = re.sub(r"\[[^\]]+\]\s*", "", t)
        b = {"text": t, "model_id": "eleven_multilingual_v2", "language_code": "fr", "voice_settings": {"stability": .26, "similarity_boost": .8, "style": .8, "speed": 1.03, "use_speaker_boost": True}}
        b.pop("language_code")
    else: b = {"text": t, "model_id": "eleven_v3", "language_code": "fr", "voice_settings": {"stability": j.get("s", .5), "similarity_boost": .8}}
    st, d = post(b)
    if st != 200: say(j["id"], "echec", st, d); continue
    open(f + ".mp3", "wb").write(base64.b64decode(d["audio_base64"])); a = d["alignment"]
    json.dump({"t": t, "c": a["characters"], "d": a["character_start_times_seconds"], "f": a["character_end_times_seconds"]}, open(f + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    tot += len(t); say(j["id"], "ok", len(t), "caracteres", round(a["character_end_times_seconds"][-1], 2), "s")
say("total", tot, "caracteres")
try:   # quota : des nombres et une date, jamais la clé
    import datetime
    r = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": KEY})
    d = json.loads(urllib.request.urlopen(r, timeout=30).read())
    say("quota", d.get("tier"), d.get("character_count"), "/", d.get("character_limit"), "remise a zero", datetime.datetime.fromtimestamp(d.get("next_character_count_reset_unix") or 0, datetime.timezone.utc).isoformat())
except urllib.error.HTTPError as e: say("quota illisible", e.code)
except Exception as e: say("quota illisible", type(e).__name__)

import json
import os
import time
import urllib.error
import urllib.request
from google import genai
from google.genai import types
from .config import settings
from .schemas import GeminiCounterClauseOutput

_client: genai.Client | None = None
_client_api_key: str | None = None

# Circuit breaker: when the local OmniRoute gateway is unreachable, stop
# stalling requests on it for a cooldown window instead of timing out every call.
_omni_retry_after: float = 0.0


def _omni_gateway_available() -> bool:
    return time.time() >= _omni_retry_after


def _get_client() -> genai.Client:
    global _client, _client_api_key
    api_key = settings.gemini_api_key
    if not api_key or api_key == "MY_GEMINI_API_KEY":
        raise RuntimeError("GEMINI_API_KEY is not configured on the backend.")
    if _client is None or _client_api_key != api_key:
        _client = genai.Client(api_key=api_key)
        _client_api_key = api_key
    return _client


def _call_openai_compatible(
    base_url: str,
    api_key: str,
    model: str,
    system_prompt: str,
    user_prompt: str,
    timeout_seconds: float = 20,
) -> dict:
    url = f"{base_url.rstrip('/')}/chat/completions"
    body = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 2000,
        "response_format": {"type": "json_object"},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "ClauseGuard/1.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout_seconds) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    content = data["choices"][0]["message"]["content"]
    return json.loads(content)


def _get_fallback_models() -> list[str]:
    candidates = [
        settings.gemini_cloud_model or "gemini-3.5-flash",
        "gemini-3.5-flash-lite",
        "gemini-2.5-flash",
        "gemini-3.8-flash",
    ]
    return list(dict.fromkeys(candidates))


# Verified Malaysian statutory allowlist (the ONLY provisions the model may cite).
# Contracts Act 1950 ss.75, 29, 24; Specific Relief Act 1950 s.7(2); Distress Act 1951 s.5.
STATUTORY_ALLOWLIST = (
    "Contracts Act 1950 (Act 136) s.75 - compensation for breach where penalty stipulated; "
    "Contracts Act 1950 (Act 136) s.29 - agreements in restraint of legal proceedings void; "
    "Contracts Act 1950 (Act 136) s.24 - what considerations and objects are lawful; "
    "Specific Relief Act 1950 (Act 137) s.7(2) - recovery of specific immovable property; "
    "Distress Act 1951 (Act 255) s.5 - application for warrant of distress."
)

LANGUAGE_NAMES = {"en": "English", "ms": "Bahasa Melayu", "zh": "Mandarin Chinese", "ta": "Tamil"}


def _sanitize_counter_payload(payload: dict) -> dict:
    """Groq/GPT-OSS often returns risk_level in mixed case ("High")."""
    risk = str(payload.get("risk_level", "MEDIUM")).upper().strip()
    if risk not in ("LOW", "MEDIUM", "HIGH"):
        risk = "MEDIUM"
    payload["risk_level"] = risk
    for key in ("legal_concern", "suggested_counter_clause"):
        if not isinstance(payload.get(key), str) or not payload[key].strip():
            raise ValueError(f"Missing field: {key}")
    return payload


def generate_counter_clause(
    clause_id: str,
    redacted_text: str,
    jurisdiction: str,
    language: str = "en",
) -> GeminiCounterClauseOutput:
    global _omni_retry_after
    safe_language = language if language in LANGUAGE_NAMES else "en"
    schema_hint = json.dumps(GeminiCounterClauseOutput.model_json_schema())
    system_prompt = (
        "You are senior Malaysian legal counsel. Draft concise, direct legal redlines: "
        "a brief legal concern and a balanced, enforceable counter-clause. "
        f"Respond in language '{safe_language}' ({LANGUAGE_NAMES[safe_language]}). "
        "Preserve all [REDACTED...] and [NAME_...] placeholders verbatim. "
        "Only cite Malaysian statutes from this verified allowlist: "
        f"{STATUTORY_ALLOWLIST}. Never cite Section 28 of any act. "
        f"Return ONLY valid JSON matching this schema: {schema_hint}"
    )
    user_prompt = (
        f"Jurisdiction: {jurisdiction}\n"
        f"Clause ID: {clause_id}\n\n"
        f"Redacted Clause Text:\n{redacted_text}\n\n"
        "State the core legal concern in 1-2 sentences and draft a concise, balanced, "
        "enforceable counter-clause. Preserve all [REDACTED] tokens verbatim."
    )

    last_error: Exception | None = None

    # 1. Try OmniRoute local gateway first (OpenAI-compatible /chat/completions)
    omni_url = (os.getenv("OMNIROUTE_BASE_URL") or settings.omniroute_base_url or "").strip()
    if omni_url and _omni_gateway_available():
        try:
            payload = _call_openai_compatible(
                base_url=omni_url,
                api_key=os.getenv("OMNIROUTE_API_KEY", settings.omniroute_api_key) or "omniroute-local",
                model=os.getenv("OMNIROUTE_MODEL", settings.omniroute_model) or "auto",
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                timeout_seconds=45,
            )
            _omni_retry_after = 0.0
            return GeminiCounterClauseOutput.model_validate(_sanitize_counter_payload(payload))
        except Exception as exc:
            _omni_retry_after = time.time() + 60
            last_error = exc

    # 2. Try Groq Cloud (https://api.groq.com/openai/v1)
    groq_key = (os.getenv("GROQ_API_KEY") or settings.groq_api_key or "").strip()
    if groq_key:
        try:
            payload = _call_openai_compatible(
                base_url="https://api.groq.com/openai/v1",
                api_key=groq_key,
                model=os.getenv("GROQ_MODEL", settings.groq_model) or "openai/gpt-oss-120b",
                system_prompt=system_prompt,
                user_prompt=user_prompt,
            )
            return GeminiCounterClauseOutput.model_validate(_sanitize_counter_payload(payload))
        except Exception as exc:
            last_error = exc

    # 3. Fallback to Gemini only if OmniRoute and Groq are unset/unavailable
    try:
        client = _get_client()
        config = types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.2,
            max_output_tokens=650,
            response_mime_type="application/json",
            response_schema=GeminiCounterClauseOutput,
        )
        slept_on_429 = False
        for model_name in _get_fallback_models():
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=user_prompt,
                    config=config,
                )
                payload = json.loads(response.text or "{}")
                return GeminiCounterClauseOutput.model_validate(_sanitize_counter_payload(payload))
            except Exception as exc:
                last_error = exc
                if "429" in str(exc) and not slept_on_429:
                    slept_on_429 = True
                    time.sleep(0.15)
                continue
    except Exception as exc:
        last_error = exc

    raise last_error or RuntimeError("All LLM providers (OmniRoute, Groq, Gemini) failed.")
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    env: str = "development"
    gemini_api_key: str = ""
    gemini_cloud_model: str = "gemini-3.5-flash"
    omniroute_base_url: str = "http://localhost:20128/v1"
    omniroute_api_key: str = "omniroute-local"
    omniroute_model: str = "auto"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    firebase_project_id: str = "project2-8e03b"
    cors_origins: str = "http://localhost:3000,http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
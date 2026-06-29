from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./fueltrack-demo.db"
    secret_key: str = "change-this-secret"
    admin_name: str = "FuelTrack Admin"
    admin_email: str = "admin@example.com"
    admin_password: str = "Admin@123"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()

# Hosting providers usually give a URL starting with postgresql://.
# SQLAlchemy needs the psycopg driver name used by this project.
if settings.database_url.startswith("postgres://"):
    settings.database_url = settings.database_url.replace(
        "postgres://", "postgresql+psycopg://", 1
    )
elif settings.database_url.startswith("postgresql://"):
    settings.database_url = settings.database_url.replace(
        "postgresql://", "postgresql+psycopg://", 1
    )

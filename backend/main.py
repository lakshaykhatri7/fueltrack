from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from config import settings
from database import Base, engine
from models import User
from routes import router
from security import encrypt_password


def create_admin():
    with Session(engine) as database:
        admin = database.scalar(
            select(User).where(User.email == settings.admin_email.lower())
        )
        if not admin:
            database.add(
                User(
                    name=settings.admin_name,
                    email=settings.admin_email.lower(),
                    password_hash=encrypt_password(settings.admin_password),
                    role="admin",
                )
            )
            database.commit()


@asynccontextmanager
async def startup(app):
    Base.metadata.create_all(engine)
    create_admin()
    yield


app = FastAPI(title="FuelTrack Beginner API", lifespan=startup)
app.include_router(router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


project_folder = Path(__file__).resolve().parents[1]
frontend_folder = project_folder / "frontend" / "dist"
assets_folder = frontend_folder / "assets"

if assets_folder.exists():
    app.mount("/assets", StaticFiles(directory=assets_folder), name="assets")


@app.get("/{page:path}", include_in_schema=False)
def show_react_app(page: str):
    return FileResponse(frontend_folder / "index.html")


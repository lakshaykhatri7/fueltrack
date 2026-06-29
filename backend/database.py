from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from config import settings


class Base(DeclarativeBase):
    pass


options = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, connect_args=options, pool_pre_ping=True)


def get_database():
    with Session(engine) as database:
        yield database


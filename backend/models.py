from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


def current_time():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="user")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=current_time)
    vehicles: Mapped[list["Vehicle"]] = relationship(back_populates="owner")
    fuel_logs: Mapped[list["FuelLog"]] = relationship(back_populates="user")


class Vehicle(Base):
    __tablename__ = "vehicles"
    id: Mapped[int] = mapped_column(primary_key=True)
    registration_number: Mapped[str] = mapped_column(String(30), unique=True)
    maker: Mapped[str] = mapped_column(String(100))
    model: Mapped[str] = mapped_column(String(100))
    fuel_type: Mapped[str] = mapped_column(String(30))
    color: Mapped[str] = mapped_column(String(50))
    registration_date: Mapped[str] = mapped_column(String(30))
    vehicle_class: Mapped[str] = mapped_column(String(100))
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=current_time)
    owner: Mapped[User] = relationship(back_populates="vehicles")
    fuel_logs: Mapped[list["FuelLog"]] = relationship(back_populates="vehicle")


class FuelLog(Base):
    __tablename__ = "fuel_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"))
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    fuel_type: Mapped[str] = mapped_column(String(30))
    litres: Mapped[float] = mapped_column(Float)
    filled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=current_time)
    user: Mapped[User] = relationship(back_populates="fuel_logs")
    vehicle: Mapped[Vehicle] = relationship(back_populates="fuel_logs")


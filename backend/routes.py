from fastapi import APIRouter, HTTPException
from sqlalchemy import func, select

from config import settings
from dependencies import CurrentUser, Database, require_role
from helpers import clean_number, demo_vehicle, fuel_json, user_json, vehicle_json
from models import FuelLog, User, Vehicle
from schemas import FuelData, LoginData, RegisterData, VehicleData
from security import correct_password, create_token, encrypt_password


router = APIRouter(prefix="/api")


@router.post("/admin/users", status_code=201)
def create_user(data: RegisterData, user: CurrentUser, database: Database):
    require_role(user, "admin")
    email = data.email.lower()
    existing_user = database.scalar(select(User).where(User.email == email))
    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        name=data.name,
        email=email,
        password_hash=encrypt_password(data.password),
        role="user",
    )
    database.add(user)
    database.commit()
    database.refresh(user)
    return {"access_token": create_token(user), "user": user_json(user)}


@router.post("/auth/login")
def login(data: LoginData, database: Database):
    user = database.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not correct_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return {"access_token": create_token(user), "user": user_json(user)}


@router.get("/vehicles/lookup/{number}")
def lookup_vehicle(number: str, user: CurrentUser):
    require_role(user, "user")
    number = clean_number(number)
    if len(number) < 6:
        raise HTTPException(status_code=400, detail="Invalid vehicle number")
    return demo_vehicle(number)


@router.post("/vehicles", status_code=201)
def save_vehicle(data: VehicleData, user: CurrentUser, database: Database):
    require_role(user, "user")
    number = clean_number(data.registration_number)
    vehicle = database.scalar(
        select(Vehicle).where(Vehicle.registration_number == number)
    )
    if vehicle:
        if vehicle.owner_id != user.id:
            raise HTTPException(status_code=409, detail="Vehicle belongs to another user")
        return vehicle_json(vehicle)

    vehicle = Vehicle(
        **data.model_dump(exclude={"registration_number"}),
        registration_number=number,
        owner_id=user.id,
    )
    database.add(vehicle)
    database.commit()
    database.refresh(vehicle)
    return vehicle_json(vehicle)


@router.get("/fuel-logs")
def user_fuel_logs(user: CurrentUser, database: Database):
    require_role(user, "user")
    logs = database.scalars(
        select(FuelLog)
        .where(FuelLog.user_id == user.id)
        .order_by(FuelLog.filled_at.desc())
    ).all()
    return [fuel_json(log) for log in logs]


@router.post("/fuel-logs", status_code=201)
def save_fuel(data: FuelData, user: CurrentUser, database: Database):
    require_role(user, "user")
    vehicle = database.get(Vehicle, data.vehicle_id)
    if not vehicle or vehicle.owner_id != user.id:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    log = FuelLog(**data.model_dump(), user_id=user.id)
    database.add(log)
    database.commit()
    database.refresh(log)
    return fuel_json(log)


@router.get("/admin/overview")
def admin_overview(user: CurrentUser, database: Database):
    require_role(user, "admin")
    users = database.scalars(select(User).order_by(User.created_at.desc())).all()
    vehicles = database.scalars(
        select(Vehicle).order_by(Vehicle.created_at.desc())
    ).all()
    logs = database.scalars(
        select(FuelLog).order_by(FuelLog.filled_at.desc())
    ).all()

    total_litres = database.scalar(
        select(func.coalesce(func.sum(FuelLog.litres), 0))
    )
    return {
        "stats": {
            "users": sum(item.role == "user" for item in users),
            "vehicles": len(vehicles),
            "entries": len(logs),
            "litres": float(total_litres),
            "spend": 0,
        },
        "users": [user_json(item) for item in users],
        "vehicles": [
            vehicle_json(item) | {"owner_name": item.owner.name}
            for item in vehicles
        ],
        "fuel_logs": [fuel_json(item) for item in logs],
    }

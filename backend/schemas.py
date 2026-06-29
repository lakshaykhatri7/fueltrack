from pydantic import BaseModel, EmailStr, Field


class RegisterData(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)


class LoginData(BaseModel):
    email: EmailStr
    password: str


class VehicleData(BaseModel):
    registration_number: str
    maker: str
    model: str
    fuel_type: str
    color: str
    registration_date: str
    vehicle_class: str


class FuelData(BaseModel):
    vehicle_id: int
    fuel_type: str
    litres: float = Field(gt=0, le=500)


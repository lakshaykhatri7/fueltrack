from hashlib import sha256


VEHICLES = [
    ("Tata Motors", "Nexon XZ+", "Petrol", "Daytona Grey"),
    ("Mahindra", "XUV700 AX7", "Diesel", "Midnight Black"),
    ("Hyundai", "Creta SX", "Diesel", "Atlas White"),
    ("Maruti Suzuki", "Baleno Alpha", "Petrol", "Nexa Blue"),
]


def clean_number(number):
    return "".join(letter for letter in number.upper() if letter.isalnum())


def demo_vehicle(number):
    number = clean_number(number)
    seed = int(sha256(number.encode()).hexdigest(), 16)
    maker, model, fuel_type, color = VEHICLES[seed % len(VEHICLES)]
    return {
        "registration_number": number,
        "maker": maker,
        "model": model,
        "fuel_type": fuel_type,
        "color": color,
        "registration_date": f"01-01-{2019 + seed % 7}",
        "vehicle_class": "Motor Car",
        "source": "Demo Vahan",
    }


def user_json(user):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role, "created_at": user.created_at}


def vehicle_json(vehicle):
    return {
        "id": vehicle.id,
        "registration_number": vehicle.registration_number,
        "maker": vehicle.maker,
        "model": vehicle.model,
        "fuel_type": vehicle.fuel_type,
        "color": vehicle.color,
        "registration_date": vehicle.registration_date,
        "vehicle_class": vehicle.vehicle_class,
        "owner_id": vehicle.owner_id,
        "created_at": vehicle.created_at,
    }


def fuel_json(log):
    return {
        "id": log.id,
        "vehicle_id": log.vehicle_id,
        "user_id": log.user_id,
        "fuel_type": log.fuel_type,
        "litres": log.litres,
        "filled_at": log.filled_at,
        "registration_number": log.vehicle.registration_number,
        "vehicle_name": f"{log.vehicle.maker} {log.vehicle.model}",
        "user_name": log.user.name,
    }


from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    q = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for m in db.scalars(q).all():
        print(f"{m.id}. {m.kode} - {m.nama} ({m.sks} SKS)")
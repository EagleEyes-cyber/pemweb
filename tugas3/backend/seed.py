from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import SesiWorkshop

data_sesi = [
    SesiWorkshop(kode="pagi", nama="Pagi", waktu="08.00 - 10.00", materi="Tabel & Form", kuota=30),
    SesiWorkshop(kode="siang", nama="Siang", waktu="13.00 - 15.00", materi="Flexbox & Grid", kuota=30),
    SesiWorkshop(kode="sore", nama="Sore", waktu="15.30 - 17.00", materi="Latihan Mandiri", kuota=30),
]

with Session(engine) as db:
    if not db.scalars(select(SesiWorkshop)).first():
        db.add_all(data_sesi)
        db.commit()
        print("Berhasil mengisi 3 sesi workshop.")
    else:
        print("Data sesi workshop sudah ada.")
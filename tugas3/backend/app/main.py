from typing import Annotated, Literal
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Pendaftar, SesiWorkshop

app = FastAPI(title="API Pendaftaran Workshop Web")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class SesiOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    kode: str
    nama: str
    waktu: str
    materi: str
    kuota: int


class PendaftarIn(BaseModel):
    nama: str = Field(min_length=3, max_length=150)
    nim: str = Field(pattern=r"^\d{9}$")
    kelas: Literal["RA", "RB", "RC", "RD"]
    email: str = Field(min_length=5, max_length=150)
    telepon: str | None = Field(default=None, max_length=20)
    sesi_id: int = Field(ge=1)
    minat: str | None = None
    alasan: str | None = None


class PendaftarOut(PendaftarIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str
    sesi: SesiOut


@app.get("/")
def beranda():
    return {"pesan": "API Pendaftaran Workshop Web berjalan"}


@app.get("/sesi", response_model=list[SesiOut])
def daftar_sesi(db: DB):
    return db.scalars(select(SesiWorkshop).order_by(SesiWorkshop.id)).all()


@app.get("/pendaftar", response_model=list[PendaftarOut])
def daftar_pendaftar(db: DB):
    return db.scalars(select(Pendaftar).order_by(Pendaftar.id.desc())).all()


@app.get("/pendaftar/{pendaftar_id}", response_model=PendaftarOut)
def detail_pendaftar(pendaftar_id: int, db: DB):
    data = db.get(Pendaftar, pendaftar_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Pendaftar tidak ditemukan")
    return data


@app.post("/pendaftar", response_model=PendaftarOut, status_code=201)
def tambah_pendaftar(payload: PendaftarIn, db: DB):
    if db.get(SesiWorkshop, payload.sesi_id) is None:
        raise HTTPException(status_code=404, detail="Sesi workshop tidak ditemukan")

    baru = Pendaftar(**payload.model_dump(), status="Terdaftar")
    db.add(baru)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="NIM atau Email sudah terdaftar")
    db.refresh(baru)
    return baru


@app.put("/pendaftar/{pendaftar_id}", response_model=PendaftarOut)
def ubah_pendaftar(pendaftar_id: int, payload: PendaftarIn, db: DB):
    data = db.get(Pendaftar, pendaftar_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Pendaftar tidak ditemukan")
    if db.get(SesiWorkshop, payload.sesi_id) is None:
        raise HTTPException(status_code=404, detail="Sesi workshop tidak ditemukan")

    for key, val in payload.model_dump().items():
        setattr(data, key, val)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="NIM atau Email sudah digunakan pendaftar lain")
    db.refresh(data)
    return data


@app.delete("/pendaftar/{pendaftar_id}", status_code=204)
def hapus_pendaftar(pendaftar_id: int, db: DB):
    data = db.get(Pendaftar, pendaftar_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Pendaftar tidak ditemukan")
    db.delete(data)
    db.commit()
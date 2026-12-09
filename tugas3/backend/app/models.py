from sqlalchemy import CHAR, CheckConstraint, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class SesiWorkshop(Base):
    __tablename__ = "sesi_workshop"
    __table_args__ = (
        CheckConstraint("kuota > 0", name="sesi_kuota_check"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    nama: Mapped[str] = mapped_column(String(50), nullable=False)
    waktu: Mapped[str] = mapped_column(String(30), nullable=False)
    materi: Mapped[str] = mapped_column(String(100), nullable=False)
    kuota: Mapped[int] = mapped_column(nullable=False, default=30)

    pendaftar_list: Mapped[list["Pendaftar"]] = relationship(back_populates="sesi")


class Pendaftar(Base):
    __tablename__ = "pendaftar"
    __table_args__ = (
        CheckConstraint("kelas IN ('RA', 'RB', 'RC', 'RD')", name="pendaftar_kelas_check"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(150), nullable=False)
    nim: Mapped[str] = mapped_column(CHAR(9), unique=True, nullable=False)
    kelas: Mapped[str] = mapped_column(String(5), nullable=False)
    email: Mapped[str] = mapped_column(String(150), unique=True, nullable=False)
    telepon: Mapped[str | None] = mapped_column(String(20), nullable=True)
    sesi_id: Mapped[int] = mapped_column(ForeignKey("sesi_workshop.id"), nullable=False)
    minat: Mapped[str | None] = mapped_column(Text, nullable=True)
    alasan: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="Terdaftar")

    sesi: Mapped["SesiWorkshop"] = relationship(
        back_populates="pendaftar_list", lazy="joined"
    )
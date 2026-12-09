"""migrasi pertama tabel matkul

Revision ID: 12052060b15c
Revises: 
Create Date: 2026-12-09 14:49:24.348913

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '12052060b15c'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column('matkul', 'nama',
               existing_type=sa.TEXT(),
               type_=sa.String(),
               existing_nullable=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column('matkul', 'nama',
               existing_type=sa.String(),
               type_=sa.TEXT(),
               existing_nullable=False)
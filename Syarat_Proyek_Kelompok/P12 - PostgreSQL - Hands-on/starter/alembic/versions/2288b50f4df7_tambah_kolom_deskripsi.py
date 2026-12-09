"""tambah kolom deskripsi

Revision ID: 2288b50f4df7
Revises: 12052060b15c
Create Date: 2026-12-09 14:56:29.513868

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2288b50f4df7'
down_revision: Union[str, Sequence[str], None] = '12052060b15c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('matkul', sa.Column('deskripsi', sa.String(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('matkul', 'deskripsi')
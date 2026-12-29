
"""add full name to users

Revision ID: 60aa5af2f3f0
Revises: 6fd340aa8b7d
"""

from alembic import op
import sqlalchemy as sa


revision = '60aa5af2f3f0'
down_revision = '6fd340aa8b7d'
branch_labels = None
depends_on = None


def upgrade():

    op.add_column(
        'users',
        sa.Column(
            'full_name',
            sa.String(length=150),
            nullable=True
        )
    )


def downgrade():

    op.drop_column('users', 'full_name')



"""Add appointment payment fields

Revision ID: 6fd340aa8b7d
Revises: dcbce6d11ba0
"""

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision = '6fd340aa8b7d'
down_revision = 'dcbce6d11ba0'
branch_labels = None
depends_on = None


def upgrade():

    with op.batch_alter_table('appointments') as batch_op:

        batch_op.add_column(
            sa.Column(
                'payment_status',
                sa.String(length=30),
                nullable=False,
                server_default='pending'
            )
        )

        batch_op.add_column(
            sa.Column(
                'payment_id',
                sa.String(length=150),
                nullable=True
            )
        )


def downgrade():

    with op.batch_alter_table('appointments') as batch_op:

        batch_op.drop_column('payment_id')
        batch_op.drop_column('payment_status')

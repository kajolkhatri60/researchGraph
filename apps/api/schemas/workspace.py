"""Pydantic schemas for the Workspace resource."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WorkspaceCreate(BaseModel):
    """Payload for creating a new workspace."""

    name: str


class WorkspaceUpdate(BaseModel):
    """Payload for updating an existing workspace."""

    name: str | None = None


class WorkspaceRead(BaseModel):
    """Response schema for a workspace."""

    id: str
    name: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

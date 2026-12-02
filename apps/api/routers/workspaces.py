"""Workspaces router — CRUD endpoints for the Workspace resource."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlmodel import Session

from db import get_session
from schemas.workspace import WorkspaceCreate, WorkspaceRead, WorkspaceUpdate
from services import workspace_service

router = APIRouter(tags=["workspaces"])

SessionDep = Annotated[Session, Depends(get_session)]


@router.post("/", response_model=WorkspaceRead, status_code=201)
def create_workspace(payload: WorkspaceCreate, session: SessionDep) -> WorkspaceRead:
    """Create a new workspace."""
    workspace = workspace_service.create_workspace(session, payload.name)
    return WorkspaceRead.model_validate(workspace)


@router.get("/", response_model=list[WorkspaceRead])
def list_workspaces(session: SessionDep) -> list[WorkspaceRead]:
    """Return all workspaces ordered by creation date descending."""
    workspaces = workspace_service.list_workspaces(session)
    return [WorkspaceRead.model_validate(w) for w in workspaces]


# MUST be registered before GET /{id} so FastAPI does not treat "demo" as a UUID.
@router.get("/demo", response_model=WorkspaceRead)
def get_demo_workspace(session: SessionDep) -> WorkspaceRead:
    """Return the demo workspace, creating it if it does not exist."""
    workspace = workspace_service.get_or_create_demo_workspace(session)
    return WorkspaceRead.model_validate(workspace)


@router.get("/{id}", response_model=WorkspaceRead)
def get_workspace(id: str, session: SessionDep) -> WorkspaceRead:
    """Return a workspace by id. Raises 404 if not found."""
    workspace = workspace_service.get_workspace(session, id)
    if workspace is None:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return WorkspaceRead.model_validate(workspace)


@router.patch("/{id}", response_model=WorkspaceRead)
def update_workspace(
    id: str, payload: WorkspaceUpdate, session: SessionDep
) -> WorkspaceRead:
    """Update workspace name. Raises 404 if not found."""
    if payload.name is None:
        workspace = workspace_service.get_workspace(session, id)
        if workspace is None:
            raise HTTPException(status_code=404, detail="Workspace not found")
        return WorkspaceRead.model_validate(workspace)

    workspace = workspace_service.update_workspace(session, id, payload.name)
    if workspace is None:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return WorkspaceRead.model_validate(workspace)


@router.delete("/{id}", status_code=204)
def delete_workspace(id: str, session: SessionDep) -> Response:
    """Delete a workspace. Raises 404 if not found."""
    deleted = workspace_service.delete_workspace(session, id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return Response(status_code=204)

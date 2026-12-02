"""WebSocket router — connection registry and live event endpoint."""

import asyncio
from collections import defaultdict

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

# Module-level registry: workspace_id -> set of active WebSocket connections
connection_registry: dict[str, set[WebSocket]] = defaultdict(set)


def add_connection(workspace_id: str, websocket: WebSocket) -> None:
    """Register a new WebSocket connection for a workspace."""
    connection_registry[workspace_id].add(websocket)


def remove_connection(workspace_id: str, websocket: WebSocket) -> None:
    """Remove a WebSocket connection from the registry."""
    connection_registry[workspace_id].discard(websocket)
    if not connection_registry[workspace_id]:
        del connection_registry[workspace_id]


async def broadcast(workspace_id: str, message: dict[str, str | bool | int | float | None]) -> None:
    """Broadcast a JSON message to all connections in a workspace."""
    connections = set(connection_registry.get(workspace_id, set()))
    for ws in connections:
        try:
            await ws.send_json(message)
        except Exception:  # noqa: BLE001
            remove_connection(workspace_id, ws)


@router.websocket("/{workspace_id}")
async def websocket_endpoint(websocket: WebSocket, workspace_id: str) -> None:
    await websocket.accept()
    add_connection(workspace_id, websocket)
    try:
        # Send connected confirmation immediately
        await websocket.send_json({
            "type": "connected",
            "workspace_id": workspace_id,
        })
        # Send test_event after 1 second
        await asyncio.sleep(1)
        await websocket.send_json({
            "type": "test_event",
            "message": "WebSocket active",
            "workspace_id": workspace_id,
        })
        # Keep connection alive — listen for incoming messages
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass  # Clean disconnect — do not raise
    finally:
        remove_connection(workspace_id, websocket)

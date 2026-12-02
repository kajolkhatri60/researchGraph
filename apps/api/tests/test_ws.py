"""Integration tests for the WebSocket endpoint (/ws/{workspace_id}).

Requirements: 8.2, 8.3, 8.4
"""

from starlette.testclient import TestClient

# Import the test app from conftest so the in-memory SQLite override is active
# and the alembic lifespan is replaced with the lightweight table-creation one.
from tests.conftest import app


def test_websocket_connected_message() -> None:
    """Connecting to /ws/{workspace_id} immediately yields a 'connected' message."""
    client = TestClient(app)
    workspace_id = "test-ws-workspace-id"
    with client.websocket_connect(f"/ws/{workspace_id}") as ws:
        msg = ws.receive_json()
        assert msg["type"] == "connected"
        assert msg["workspace_id"] == workspace_id


def test_websocket_test_event() -> None:
    """Within ~2 seconds of connecting a 'test_event' message arrives."""
    client = TestClient(app)
    workspace_id = "test-ws-workspace-id-2"
    with client.websocket_connect(f"/ws/{workspace_id}") as ws:
        connected = ws.receive_json()
        assert connected["type"] == "connected"
        # asyncio.sleep(1) inside the endpoint fires before this receive_json returns
        test_event = ws.receive_json()
        assert test_event["type"] == "test_event"
        assert test_event["workspace_id"] == workspace_id


def test_websocket_clean_disconnect() -> None:
    """Exiting the context manager disconnects without raising an unhandled exception."""
    client = TestClient(app)
    workspace_id = "test-ws-workspace-id-3"
    with client.websocket_connect(f"/ws/{workspace_id}") as ws:
        ws.receive_json()  # connected — consume so the endpoint doesn't block
    # Reaching here without an exception means clean disconnect

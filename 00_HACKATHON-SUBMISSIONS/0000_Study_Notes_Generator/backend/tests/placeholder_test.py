"""
Placeholder tests for Study Notes Generator backend
"""

import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_root_endpoint():
    """Test the root endpoint returns correct response"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Study Notes Generator API"
    assert data["version"] == "1.0.0"


def test_health_check():
    """Test the health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data


def test_upload_endpoint_invalid_file():
    """Test upload endpoint with invalid file type"""
    # Test with non-PDF file
    files = {"file": ("test.txt", b"test content", "text/plain")}
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    assert "Only PDF files are allowed" in response.json()["detail"]


def test_status_endpoint_not_found():
    """Test status endpoint with non-existent task ID"""
    response = client.get("/api/status/non-existent-id")
    assert response.status_code == 404
    assert "Task not found" in response.json()["detail"]


def test_result_endpoint_not_found():
    """Test result endpoint with non-existent task ID"""
    response = client.get("/api/result/non-existent-id")
    assert response.status_code == 404
    assert "Task not found" in response.json()["detail"]


def test_regenerate_endpoint_not_found():
    """Test regenerate endpoint with non-existent task ID"""
    response = client.post("/api/regenerate/non-existent-id")
    assert response.status_code == 404
    assert "Task not found" in response.json()["detail"]


if __name__ == "__main__":
    pytest.main([__file__])

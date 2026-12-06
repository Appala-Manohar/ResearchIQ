def test_health_check(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["online", "healthy"]
    assert "service" in data
    assert data["database"] == "healthy"
    assert data["storage"] == "healthy"

import asyncio
import json
import httpx
import main

async def run_all_checks():
    print("=" * 65)
    print("   CHESTAI LIVE ENDPOINT VERIFICATION (HTTP STATUS 200 TEST)")
    print("=" * 65)

    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=main.app), base_url="http://localhost:8000") as client:
        tests = [
            ("GET", "/health", None),
            ("GET", "/api/v1/health", None),
            ("GET", "/api/v1/system/db-status", None),
            ("GET", "/api/v1/patients", None),
            ("GET", "/api/v1/patients/PT-8942", None),
            ("GET", "/api/v1/scans", None),
            ("GET", "/api/v1/scans/SCN-2026-0901", None),
            ("GET", "/api/v1/explain/SCN-2026-0901/gradcam", None),
            ("GET", "/api/v1/reports", None),
            ("GET", "/api/v1/analytics/overview", None),
            ("GET", "/api/v1/model/metrics", None),
            ("GET", "/api/v1/datasets", None),
            ("GET", "/api/v1/training/jobs", None),
            ("GET", "/api/v1/users", None),
            ("GET", "/api/v1/notifications", None),
            ("GET", "/api/v1/security/logs", None),
            ("GET", "/api/v1/realtime/snapshot", None),
            ("GET", "/api/v1/realtime/settings", None),
            ("GET", "/api/v1/realtime/security/sessions", None),
            ("POST", "/api/v1/auth/login", {"email": "dr.chen@chestai.hospital.org", "password": "demo"}),
            ("POST", "/api/v1/predict", {"patientId": "PT-8942", "modelArchitecture": "DenseNet-121"}),
            ("POST", "/api/v1/chat/rag", {"query": "Bacterial pneumonia symptoms", "patientId": "PT-8942"}),
            ("POST", "/api/v1/realtime/ingest-live-scan", None),
            ("POST", "/api/v1/system/sql-query", {"query": "SELECT id, name FROM patients LIMIT 3;", "engine": "sqlite"}),
        ]

        passed = 0
        for method, endpoint, payload in tests:
            if method == "GET":
                res = await client.get(endpoint)
            else:
                res = await client.post(endpoint, json=payload if payload else {})

            status_icon = "SUCCESS 200 OK" if res.status_code == 200 else f"STATUS {res.status_code}"
            print(f"[{status_icon}] {method:<4} {endpoint}")
            if res.status_code == 200:
                passed += 1

    print("=" * 65)
    print(f"RESULTS: {passed}/{len(tests)} ENDPOINTS RETURNED HTTP 200 OK")
    print("=" * 65)

if __name__ == "__main__":
    asyncio.run(run_all_checks())

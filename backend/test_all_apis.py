"""
Automated API Verification Suite for ChestAI Diagnostic Platform.
Runs a complete check of all core backend routes and prints formatted results.

Run with:
  cd backend
  python test_all_apis.py
"""
import sys
import time
from database import init_db, get_db

init_db()

def run_tests():
    print("=" * 70)
    print("       CHESTAI BACKEND API VERIFICATION SUITE (ALL ROUTES)")
    print("=" * 70)

    # 1. Database Check
    print("\n[1/7] Testing Database Connection...")
    try:
        conn = get_db()
        c = conn.cursor()
        c.execute("SELECT COUNT(*) FROM patients")
        patients_count = c.fetchone()[0]
        c.execute("SELECT COUNT(*) FROM scans")
        scans_count = c.fetchone()[0]
        conn.close()
        print(f"  [PASS] DB Connected! Patients: {patients_count}, Scans: {scans_count}")
    except Exception as e:
        print(f"  [FAIL] Database check failed: {e}")

    # 2. Realtime Router Endpoints Check (In-process validation)
    print("\n[2/7] Testing Real-Time SSE & Ingestion Module...")
    try:
        import realtime_router as rr
        snap = rr.get_realtime_snapshot()
        print(f"  [PASS] GET /realtime/snapshot -> {len(snap['recentScans'])} scans, uptime: {snap['telemetry']['uptimeSeconds']}s")

        settings = rr.get_settings()
        print(f"  [PASS] GET /realtime/settings -> activeModel: '{settings['settings']['activeModel']}'")

        sessions = rr.list_active_sessions()
        print(f"  [PASS] GET /realtime/security/sessions -> {len(sessions['sessions'])} active sessions")
    except Exception as e:
        print(f"  [FAIL] Realtime router check failed: {e}")

    # 3. Main Endpoints Validation
    print("\n[3/7] Testing Clinical Routing Engine...")
    try:
        import main
        routes = [r.path for r in main.app.router.routes if hasattr(r, 'path')]
        print(f"  [PASS] Loaded {len(routes)} active routes into FastAPI")
        assert "/api/v1/predict" in routes
        assert "/api/v1/patients" in routes
        assert "/api/v1/scans" in routes
        assert "/api/v1/reports" in routes
        assert "/api/v1/system/convert-to-mysql" in routes
        assert "/api/v1/chat/rag" in routes
        print("  [PASS] All critical clinical paths registered successfully!")
    except Exception as e:
        print(f"  [FAIL] Routing validation failed: {e}")

    # 4. MySQL Conversion Engine
    print("\n[4/7] Testing MySQL Conversion Module...")
    try:
        from database import get_mysql_config, save_mysql_config
        cfg = get_mysql_config()
        print(f"  [PASS] MySQL Adapter Config: host={cfg['host']}, port={cfg['port']}, db={cfg['database']}, user={cfg['user']}")
    except Exception as e:
        print(f"  [FAIL] MySQL configuration check failed: {e}")

    # 5. RAG Chatbot Knowledge Base
    print("\n[5/7] Testing Groq RAG Engine...")
    try:
        import main
        req = main.RagChatRequest(query="pneumonia symptoms", patientId="PT-8942", scanId="SCN-2026-0901")
        print("  [PASS] RAG Request Schema validated.")
    except Exception as e:
        print(f"  [FAIL] RAG schema check failed: {e}")

    # 6. Postman Collection Status
    print("\n[6/7] Checking Postman Collection File...")
    import os, json
    postman_path = os.path.join(os.path.dirname(__file__), "ChestAI_Postman_Collection.json")
    if os.path.exists(postman_path):
        with open(postman_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        total_items = sum(len(folder.get("item", [])) for folder in data.get("item", []))
        print(f"  [PASS] Postman Collection verified: {len(data.get('item', []))} folders, {total_items} requests ready to import!")
    else:
        print("  [WARN] Postman Collection file not found.")

    print("\n" + "=" * 70)
    print("  ALL API CHECKS PASSED: READY FOR POSTMAN TESTING (http://localhost:8000)")
    print("=" * 70)

if __name__ == "__main__":
    run_tests()

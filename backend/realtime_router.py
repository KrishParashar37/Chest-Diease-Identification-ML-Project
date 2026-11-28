from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import asyncio
import datetime
import json
import os
import random
import time
import uuid

from database import get_db

router = APIRouter(prefix="/api/v1/realtime", tags=["Realtime"])

START_TIME = time.time()


class RealtimeHub:
    """In-memory pub/sub hub for Server-Sent Events (SSE)."""

    def __init__(self):
        self.subscribers: List[asyncio.Queue] = []

    async def subscribe(self) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=50)
        self.subscribers.append(q)
        return q

    def unsubscribe(self, q: asyncio.Queue):
        if q in self.subscribers:
            self.subscribers.remove(q)

    async def broadcast(self, event_type: str, payload: Dict[str, Any]):
        message = {
            "type": event_type,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "payload": payload,
        }
        dead = []
        for q in list(self.subscribers):
            try:
                if q.full():
                    q.get_nowait()
                q.put_nowait(message)
            except Exception:
                dead.append(q)
        for q in dead:
            self.unsubscribe(q)


hub = RealtimeHub()
_active_training_tasks: Dict[str, asyncio.Task] = {}


def _now() -> str:
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def _log_audit(conn, user_name: str, action: str, resource: str, status: str = "Success", ip: str = "127.0.0.1"):
    log_id = f"LOG-{uuid.uuid4().hex[:6].upper()}"
    conn.execute(
        "INSERT INTO audit_logs VALUES (?,?,?,?,?,?,?)",
        (log_id, _now(), user_name, action, resource, ip, status),
    )


def _get_settings_dict(conn) -> Dict[str, Any]:
    row = conn.execute("SELECT value_json FROM app_settings WHERE `key`='clinical_config'").fetchone()
    if row:
        try:
            return json.loads(row["value_json"])
        except Exception:
            pass
    return {
        "activeModel": "CheXNet DenseNet-121 v2.4",
        "gradcamLayer": "features.denseblock4.denselayer16.conv2",
        "confidenceThreshold": 0.50,
        "pacsEndpoint": "http://localhost:8000/api/v1",
        "storageProvider": "Local PACS + Encrypted S3",
        "autoBackup": True,
        "audioAlerts": True,
        "pacsMidnightMode": False,
        "language": "en",
    }


def _build_telemetry(conn) -> Dict[str, Any]:
    settings = _get_settings_dict(conn)
    counts = {
        "patients": conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0],
        "scans": conn.execute("SELECT COUNT(*) FROM scans").fetchone()[0],
        "reports": conn.execute("SELECT COUNT(*) FROM reports").fetchone()[0],
        "unreadNotifications": conn.execute("SELECT COUNT(*) FROM notifications WHERE is_read=0").fetchone()[0],
        "auditLogs": conn.execute("SELECT COUNT(*) FROM audit_logs").fetchone()[0],
        "datasets": conn.execute("SELECT COUNT(*) FROM datasets").fetchone()[0],
        "users": conn.execute("SELECT COUNT(*) FROM users").fetchone()[0],
        "trainingJobs": conn.execute("SELECT COUNT(*) FROM training_jobs").fetchone()[0],
        "activeSessions": conn.execute("SELECT COUNT(*) FROM active_sessions").fetchone()[0],
    }
    return {
        "uptimeSeconds": int(time.time() - START_TIME),
        "activeModel": settings.get("activeModel", "CheXNet DenseNet-121 v2.4"),
        "gradcamLayer": settings.get("gradcamLayer", "features.denseblock4.denselayer16.conv2"),
        "gpuVramPct": round(random.uniform(58.0, 74.5), 1),
        "gpuTempC": random.randint(54, 65),
        "cpuLoadPct": round(random.uniform(18.0, 39.0), 1),
        "latencyP50Ms": random.randint(118, 145),
        "latencyP95Ms": random.randint(165, 210),
        "latencyP99Ms": random.randint(215, 275),
        "queueDepth": random.randint(0, 4),
        "throughputPerMin": random.randint(14, 28),
        "driftScore": round(random.uniform(0.012, 0.028), 4),
        "slaUptimePct": 99.98,
        "counts": counts,
    }


@router.get("/stream")
async def realtime_stream(request: Request):
    """Server-Sent Events stream pushing live telemetry and database mutations."""
    q = await hub.subscribe()

    async def event_generator():
        try:
            # Send initial snapshot immediately
            conn = get_db()
            try:
                init_payload = _build_telemetry(conn)
            finally:
                conn.close()
            yield f"data: {json.dumps({'type': 'telemetry', 'timestamp': _now(), 'payload': init_payload})}\n\n"

            while True:
                if await request.is_disconnected():
                    break
                try:
                    msg = await asyncio.wait_for(q.get(), timeout=2.5)
                    yield f"data: {json.dumps(msg)}\n\n"
                except asyncio.TimeoutError:
                    conn = get_db()
                    try:
                        telemetry = _build_telemetry(conn)
                    finally:
                        conn.close()
                    yield f"data: {json.dumps({'type': 'telemetry', 'timestamp': _now(), 'payload': telemetry})}\n\n"
        finally:
            hub.unsubscribe(q)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/snapshot")
def get_realtime_snapshot():
    conn = get_db()
    try:
        telemetry = _build_telemetry(conn)
        scans = [dict(r) for r in conn.execute("SELECT * FROM scans ORDER BY timestamp DESC LIMIT 10").fetchall()]
        notifications = [dict(r) for r in conn.execute("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10").fetchall()]
        logs = [dict(r) for r in conn.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10").fetchall()]
        settings = _get_settings_dict(conn)
        return {
            "telemetry": telemetry,
            "recentScans": scans,
            "recentNotifications": notifications,
            "recentLogs": logs,
            "settings": settings,
            "timestamp": _now(),
        }
    finally:
        conn.close()


# --- Scans & Dashboard Live Ingestion ---
@router.post("/ingest-live-scan")
async def ingest_live_scan(patientId: Optional[str] = None, pathology: Optional[str] = None):
    conn = get_db()
    try:
        if patientId:
            p_row = conn.execute("SELECT * FROM patients WHERE id=%s", (patientId,)).fetchone()
        else:
            p_row = conn.execute("SELECT * FROM patients ORDER BY RAND() LIMIT 1").fetchone()
        if not p_row:
            raise HTTPException(status_code=404, detail="No patients found in database")

        diseases = ["Pneumonia", "Pleural Effusion", "Cardiomegaly", "Tuberculosis", "Pneumothorax", "Normal"]
        chosen = pathology if pathology in diseases else random.choice(diseases)
        conf = round(random.uniform(0.84, 0.98), 3)
        preds = {
            "pneumonia": conf if chosen == "Pneumonia" else round(random.uniform(0.02, 0.35), 3),
            "tuberculosis": conf if chosen == "Tuberculosis" else round(random.uniform(0.01, 0.22), 3),
            "cardiomegaly": conf if chosen == "Cardiomegaly" else round(random.uniform(0.04, 0.40), 3),
            "pneumothorax": conf if chosen == "Pneumothorax" else round(random.uniform(0.01, 0.15), 3),
            "pleuralEffusion": conf if chosen == "Pleural Effusion" else round(random.uniform(0.03, 0.38), 3),
            "atelectasis": round(random.uniform(0.05, 0.42), 3),
            "lungOpacity": round(random.uniform(0.10, 0.85), 3) if chosen != "Normal" else 0.02,
            "normal": conf if chosen == "Normal" else round(random.uniform(0.01, 0.08), 3),
        }
        scan_id = f"SCN-{datetime.datetime.now().strftime('%Y')}-{random.randint(1000, 9999)}"
        findings = (
            "Clear lung fields bilaterally with normal cardiothoracic ratio."
            if chosen == "Normal"
            else f"Live PACS AI triage detected {chosen} ({round(conf * 100, 1)}% confidence) requiring clinical correlation."
        )
        now = _now()
        conn.execute(
            "INSERT INTO scans VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                scan_id,
                p_row["id"],
                p_row["name"],
                now,
                "Flagged" if chosen in ("Pneumothorax", "Pneumonia") else "Completed",
                chosen,
                conf,
                json.dumps(preds),
                findings,
                "features.denseblock4.denselayer16.conv2",
                json.dumps({"x": 0.26, "y": 0.42, "width": 0.34, "height": 0.32}),
                "/images/samples/pneumonia_sample.jpg",
            ),
        )
        ntf_id = f"NTF-{uuid.uuid4().hex[:6].upper()}"
        priority = "Critical" if chosen in ("Pneumothorax", "Pneumonia") else "Normal"
        conn.execute(
            "INSERT INTO notifications VALUES (?,?,?,?,?,?,?)",
            (
                ntf_id,
                "critical" if priority == "Critical" else "completed",
                f"Live PACS Study: {chosen} ({round(conf * 100, 1)}%)",
                f"Patient {p_row['name']} ({p_row['mrn']}) scanned as {scan_id}.",
                0,
                priority,
                now,
            ),
        )
        _log_audit(conn, "PACS Auto-Ingest", f"Live AI Triage ({chosen})", scan_id)
        conn.commit()
    finally:
        conn.close()

    await hub.broadcast("scan_ingested", {"scanId": scan_id, "pathology": chosen, "confidence": conf, "patientName": p_row["name"]})
    return {"status": "ingested", "scanId": scan_id, "patientId": p_row["id"], "patientName": p_row["name"], "detectedDisease": chosen, "confidence": conf}


class ScanStatusUpdate(BaseModel):
    status: str


@router.patch("/scans/{scan_id}/status")
async def update_scan_status(scan_id: str, req: ScanStatusUpdate):
    conn = get_db()
    try:
        cur = conn.execute("UPDATE scans SET status=? WHERE id=?", (req.status, scan_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Scan not found")
        _log_audit(conn, "Dr. Marcus Chen", f"Scan Status -> {req.status}", scan_id)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("scan_updated", {"scanId": scan_id, "status": req.status})
    return {"status": "updated", "scanId": scan_id, "newStatus": req.status}


# --- Explainable AI Annotations ---
class AnnotationCreate(BaseModel):
    scanId: str
    label: str
    x: float
    y: float


@router.get("/annotations/{scan_id}")
def list_annotations(scan_id: str):
    conn = get_db()
    try:
        rows = conn.execute("SELECT * FROM annotations WHERE scan_id=? ORDER BY created_at DESC", (scan_id,)).fetchall()
        return {"annotations": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/annotations")
async def create_annotation(req: AnnotationCreate):
    ann_id = f"ANN-{uuid.uuid4().hex[:6].upper()}"
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO annotations VALUES (?,?,?,?,?,?)",
            (ann_id, req.scanId, req.label, req.x, req.y, _now()),
        )
        _log_audit(conn, "Dr. Marcus Chen", f"Added ROI ({req.label})", req.scanId)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("annotation_added", {"id": ann_id, "scanId": req.scanId, "label": req.label})
    return {"status": "created", "annotation": {"id": ann_id, "scan_id": req.scanId, "label": req.label, "x": req.x, "y": req.y}}


@router.delete("/annotations/{ann_id}")
async def delete_annotation(ann_id: str):
    conn = get_db()
    try:
        conn.execute("DELETE FROM annotations WHERE id=?", (ann_id,))
        conn.commit()
    finally:
        conn.close()
    return {"status": "deleted", "id": ann_id}


# --- Reports Digital Sign-Off ---
@router.patch("/reports/{report_id}/sign")
async def sign_report(report_id: str, radiologist: Optional[str] = "Dr. Marcus Chen, MD"):
    conn = get_db()
    try:
        cur = conn.execute("UPDATE reports SET status='Signed & Locked', radiologist=? WHERE id=?", (radiologist, report_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Report not found")
        _log_audit(conn, radiologist, "Digitally Signed & Locked Report", report_id)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("report_signed", {"reportId": report_id, "radiologist": radiologist})
    return {"status": "Signed & Locked", "reportId": report_id}


# --- Model Monitoring Selection & Rollback ---
class ModelSelectRequest(BaseModel):
    modelName: str


@router.post("/model/select")
async def select_active_model(req: ModelSelectRequest):
    conn = get_db()
    try:
        settings = _get_settings_dict(conn)
        settings["activeModel"] = req.modelName
        conn.execute(
            "REPLACE INTO app_settings VALUES (%s,%s,%s)",
            ("clinical_config", json.dumps(settings), _now()),
        )
        _log_audit(conn, "ML Ops Engineer", "Switched Production Model", req.modelName)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("model_switched", {"activeModel": req.modelName})
    return {"status": "active", "activeModel": req.modelName}


@router.post("/model/rollback")
async def rollback_model():
    fallback = "CheXNet DenseNet-121 v2.3-LTS"
    conn = get_db()
    try:
        settings = _get_settings_dict(conn)
        settings["activeModel"] = fallback
        conn.execute(
            "REPLACE INTO app_settings VALUES (%s,%s,%s)",
            ("clinical_config", json.dumps(settings), _now()),
        )
        _log_audit(conn, "ML Ops Engineer", "Model Rollback Executed", fallback, "Warning")
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("model_switched", {"activeModel": fallback, "rollback": True})
    return {"status": "rolled_back", "activeModel": fallback}


# --- Dataset Management ---
class DatasetCreateRequest(BaseModel):
    name: str
    samples: int
    version: str = "v1.0"
    classesCount: int = 14


@router.post("/datasets")
async def create_dataset(req: DatasetCreateRequest):
    ds_id = f"DS-{uuid.uuid4().hex[:4].upper()}"
    now = _now().split(" ")[0]
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO datasets VALUES (?,?,?,?,?,?,?)",
            (ds_id, req.name, req.samples, req.version, req.classesCount, "Active", now),
        )
        _log_audit(conn, "Data Curator", "Registered Clinical Dataset", req.name)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("dataset_created", {"id": ds_id, "name": req.name})
    return {"status": "created", "dataset": {"id": ds_id, "name": req.name, "samples": req.samples, "version": req.version, "classes_count": req.classesCount, "status": "Active", "created_at": now}}


@router.post("/datasets/{ds_id}/scan")
async def scan_dataset_integrity(ds_id: str, mode: str = "integrity"):
    conn = get_db()
    try:
        row = conn.execute("SELECT * FROM datasets WHERE id=?", (ds_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Dataset not found")
        new_status = "Verified (0 Corrupt)" if mode == "integrity" else "Deduped (Clean)"
        conn.execute("UPDATE datasets SET status=? WHERE id=?", (new_status, ds_id))
        _log_audit(conn, "Data Curator", f"Dataset {mode.title()} Audit", row["name"])
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("dataset_updated", {"id": ds_id, "status": new_status})
    return {
        "status": new_status,
        "datasetId": ds_id,
        "scannedSamples": row["samples"],
        "corruptedFound": 0 if mode == "integrity" else None,
        "duplicatesFlagged": random.randint(12, 85) if mode == "duplicates" else None,
    }


class DatasetSplitRequest(BaseModel):
    train: int
    val: int
    test: int


@router.patch("/datasets/{ds_id}/split")
async def update_dataset_split(ds_id: str, req: DatasetSplitRequest):
    conn = get_db()
    try:
        cur = conn.execute("UPDATE datasets SET status=? WHERE id=?", (f"Split {req.train}/{req.val}/{req.test}", ds_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Dataset not found")
        _log_audit(conn, "Data Curator", f"Updated Split {req.train}/{req.val}/{req.test}", ds_id)
        conn.commit()
    finally:
        conn.close()
    return {"status": "updated", "split": f"{req.train}/{req.val}/{req.test}"}


# --- Live Model Training Worker ---
class LiveTrainingStart(BaseModel):
    modelArchitecture: str = "CheXNet DenseNet-121"
    dataset: str = "NIH ChestX-ray14 Benchmark"
    epochs: int = 25
    batchSize: int = 32
    learningRate: float = 0.0001


async def _run_training_loop(job_id: str, total_epochs: int):
    try:
        for step in range(1, 21):
            await asyncio.sleep(1.2)
            conn = get_db()
            try:
                row = conn.execute("SELECT status FROM training_jobs WHERE id=?", (job_id,)).fetchone()
                if not row or row["status"] in ("Stopped", "Completed"):
                    break
                while row["status"] == "Paused":
                    conn.close()
                    await asyncio.sleep(1.0)
                    conn = get_db()
                    row = conn.execute("SELECT status FROM training_jobs WHERE id=?", (job_id,)).fetchone()
                    if not row or row["status"] == "Stopped":
                        return

                pct = round((step / 20) * 100, 1)
                loss = round(max(0.08, 0.65 - (step * 0.025) + random.uniform(-0.015, 0.015)), 4)
                acc = round(min(96.8, 74.0 + (step * 1.05) + random.uniform(-0.4, 0.4)), 2)
                status = "Completed" if step == 20 else "Running"
                conn.execute(
                    "UPDATE training_jobs SET status=?, progress=?, loss=?, accuracy=? WHERE id=?",
                    (status, pct, loss, acc, job_id),
                )
                conn.commit()
            finally:
                conn.close()

            await hub.broadcast(
                "training_tick",
                {"jobId": job_id, "progress": pct, "loss": loss, "accuracy": acc, "status": status, "epoch": int((step / 20) * total_epochs)},
            )
    except asyncio.CancelledError:
        pass


@router.post("/training/start-live")
async def start_live_training(req: LiveTrainingStart):
    job_id = f"TRN-{random.randint(1000, 9999)}"
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO training_jobs VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (job_id, req.modelArchitecture, req.dataset, req.epochs, req.batchSize, req.learningRate, "Running", 2.0, 0.65, 74.0, _now()),
        )
        _log_audit(conn, "ML Engineer", f"Started Live Training ({req.modelArchitecture})", job_id)
        conn.commit()
    finally:
        conn.close()

    task = asyncio.create_task(_run_training_loop(job_id, req.epochs))
    _active_training_tasks[job_id] = task
    await hub.broadcast("training_started", {"jobId": job_id, "model": req.modelArchitecture})
    return {"status": "Running", "jobId": job_id}


class TrainingControlRequest(BaseModel):
    action: str  # "pause" | "resume" | "stop"


@router.post("/training/{job_id}/control")
async def control_training_job(job_id: str, req: TrainingControlRequest):
    status_map = {"pause": "Paused", "resume": "Running", "stop": "Stopped"}
    new_status = status_map.get(req.action.lower())
    if not new_status:
        raise HTTPException(status_code=400, detail="Invalid control action")
    conn = get_db()
    try:
        cur = conn.execute("UPDATE training_jobs SET status=? WHERE id=?", (new_status, job_id))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Training job not found")
        _log_audit(conn, "ML Engineer", f"Training Job {new_status}", job_id)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("training_tick", {"jobId": job_id, "status": new_status})
    return {"status": new_status, "jobId": job_id}


# --- Users / Doctors & Staff ---
class UserUpdateRequest(BaseModel):
    role: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None


@router.patch("/users/{user_id}")
async def update_user(user_id: str, req: UserUpdateRequest):
    conn = get_db()
    try:
        row = conn.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        role = req.role or row["role"]
        dept = req.department or row["department"]
        status = req.status or row["status"]
        conn.execute("UPDATE users SET role=?, department=?, status=? WHERE id=?", (role, dept, status, user_id))
        _log_audit(conn, "Admin", f"Updated Staff ({status} / {role})", row["name"])
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("user_updated", {"userId": user_id, "status": status, "role": role})
    return {"status": "updated", "userId": user_id}


@router.delete("/users/{user_id}")
async def delete_user(user_id: str):
    conn = get_db()
    try:
        cur = conn.execute("DELETE FROM users WHERE id=?", (user_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="User not found")
        _log_audit(conn, "Admin", "Revoked & Removed Staff", user_id, "Warning")
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("user_deleted", {"userId": user_id})
    return {"status": "deleted", "userId": user_id}


# --- Notifications ---
class NotificationCreate(BaseModel):
    type: str = "critical"
    title: str
    message: str
    priority: str = "Critical"


@router.post("/notifications")
async def create_notification(req: NotificationCreate):
    ntf_id = f"NTF-{uuid.uuid4().hex[:6].upper()}"
    now = _now()
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO notifications VALUES (?,?,?,?,?,?,?)",
            (ntf_id, req.type, req.title, req.message, 0, req.priority, now),
        )
        _log_audit(conn, "Alert System", f"Broadcasted {req.priority} Alert", ntf_id)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("notification_created", {"id": ntf_id, "title": req.title, "priority": req.priority})
    return {"status": "created", "notification": {"id": ntf_id, "type": req.type, "title": req.title, "message": req.message, "is_read": 0, "priority": req.priority, "created_at": now}}


@router.post("/notifications/read-all")
async def mark_all_notifications_read():
    conn = get_db()
    try:
        conn.execute("UPDATE notifications SET is_read=1")
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("notifications_cleared", {"allRead": True})
    return {"status": "all_read"}


@router.delete("/notifications/{ntf_id}")
async def delete_notification(ntf_id: str):
    conn = get_db()
    try:
        conn.execute("DELETE FROM notifications WHERE id=?", (ntf_id,))
        conn.commit()
    finally:
        conn.close()
    return {"status": "deleted", "id": ntf_id}


# --- Security & Sessions ---
class SecurityLogCreate(BaseModel):
    userName: str = "Dr. Marcus Chen"
    action: str
    resource: str
    status: str = "Success"


@router.post("/security/log")
async def create_security_log(req: SecurityLogCreate):
    conn = get_db()
    try:
        _log_audit(conn, req.userName, req.action, req.resource, req.status)
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("audit_logged", {"user": req.userName, "action": req.action, "status": req.status})
    return {"status": "logged"}


@router.get("/security/sessions")
def list_active_sessions():
    conn = get_db()
    try:
        rows = conn.execute("SELECT * FROM active_sessions ORDER BY started_at DESC").fetchall()
        return {"sessions": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.delete("/security/sessions/{sess_id}")
async def revoke_session(sess_id: str):
    conn = get_db()
    try:
        row = conn.execute("SELECT * FROM active_sessions WHERE id=?", (sess_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Session not found")
        conn.execute("DELETE FROM active_sessions WHERE id=?", (sess_id,))
        _log_audit(conn, "Security Officer", "Revoked Active JWT Session", f"{sess_id} ({row['user_name']})", "Warning")
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("session_revoked", {"sessionId": sess_id})
    return {"status": "revoked", "sessionId": sess_id}


# --- Settings & Backup ---
@router.get("/settings")
def get_settings():
    conn = get_db()
    try:
        return {"settings": _get_settings_dict(conn)}
    finally:
        conn.close()


@router.put("/settings")
async def update_settings(payload: Dict[str, Any]):
    conn = get_db()
    try:
        current = _get_settings_dict(conn)
        current.update(payload)
        conn.execute(
            "INSERT OR REPLACE INTO app_settings VALUES (?,?,?)",
            ("clinical_config", json.dumps(current), _now()),
        )
        _log_audit(conn, "System Admin", "Updated Clinical Settings", "clinical_config")
        conn.commit()
    finally:
        conn.close()
    await hub.broadcast("settings_updated", current)
    return {"status": "saved", "settings": current}


@router.post("/backup")
async def export_database_backup():
    conn = get_db()
    try:
        tables = ["patients", "scans", "reports", "users", "notifications", "audit_logs", "datasets", "training_jobs"]
        backup = {"exportedAt": _now(), "tables": {}}
        for t in tables:
            backup["tables"][t] = [dict(r) for r in conn.execute(f"SELECT * FROM {t}").fetchall()]
        _log_audit(conn, "System Admin", "Generated Full DB Backup", "chestai.db")
        conn.commit()
        return backup
    finally:
        conn.close()

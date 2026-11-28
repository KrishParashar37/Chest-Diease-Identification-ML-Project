import datetime
import json
import os
import sqlite3
import pymysql
import pymysql.cursors

DB_PATH = os.path.join(os.path.dirname(__file__), "chestai.db")
ENV_PATH = os.path.join(os.path.dirname(__file__), ".env")

ACTIVE_ENGINE = "sqlite"  # "mysql" | "sqlite"


def _load_env_file():
    if not os.path.exists(ENV_PATH):
        return
    with open(ENV_PATH, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())


_load_env_file()


def get_mysql_config():
    return {
        "host": os.getenv("MYSQL_HOST", "127.0.0.1"),
        "port": int(os.getenv("MYSQL_PORT", "3306")),
        "user": os.getenv("MYSQL_USER", "root"),
        "password": os.getenv("MYSQL_PASSWORD", ""),
        "database": os.getenv("MYSQL_DATABASE", "chestai_db"),
    }


def save_mysql_config(host=None, port=None, user=None, password=None, database=None):
    current = get_mysql_config()
    if host is not None: current["host"] = host
    if port is not None: current["port"] = int(port)
    if user is not None: current["user"] = user
    if password is not None: current["password"] = password
    if database is not None: current["database"] = database

    lines = []
    if os.path.exists(ENV_PATH):
        with open(ENV_PATH, "r", encoding="utf-8") as f:
            lines = f.readlines()

    keys_written = set()
    new_lines = []
    for line in lines:
        stripped = line.strip()
        matched = False
        for k in ["MYSQL_HOST", "MYSQL_PORT", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE"]:
            if stripped.startswith(f"{k}="):
                val_key = k.replace("MYSQL_", "").lower()
                new_lines.append(f"{k}={current[val_key]}\n")
                keys_written.add(k)
                matched = True
                break
        if not matched:
            new_lines.append(line)

    for k in ["MYSQL_HOST", "MYSQL_PORT", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE"]:
        if k not in keys_written:
            val_key = k.replace("MYSQL_", "").lower()
            new_lines.append(f"{k}={current[val_key]}\n")

    with open(ENV_PATH, "w", encoding="utf-8") as f:
        f.writelines(new_lines)

    for k, v in current.items():
        os.environ[f"MYSQL_{k.upper()}"] = str(v)


class UniversalRow(dict):
    """Row that supports both dict indexing (row['name']) and int indexing (row[0])."""
    def __getitem__(self, key):
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)


class MySQLCursorWrapper:
    def __init__(self, cursor):
        self._cursor = cursor

    @staticmethod
    def _convert_sql(sql: str, params=None) -> str:
        if params is not None and "?" in sql:
            sql = sql.replace("?", "%s")
        return sql

    def execute(self, sql: str, params=None):
        sql = self._convert_sql(sql, params)
        if params is not None:
            self._cursor.execute(sql, tuple(params) if not isinstance(params, (tuple, list, dict)) else params)
        else:
            self._cursor.execute(sql)
        return self

    def executemany(self, sql: str, seq_of_params):
        sql = self._convert_sql(sql, seq_of_params)
        self._cursor.executemany(sql, seq_of_params)
        return self

    def fetchone(self):
        row = self._cursor.fetchone()
        return UniversalRow(row) if isinstance(row, dict) else row

    def fetchall(self):
        rows = self._cursor.fetchall()
        return [UniversalRow(r) if isinstance(r, dict) else r for r in rows]

    @property
    def rowcount(self):
        return self._cursor.rowcount

    @property
    def description(self):
        return self._cursor.description

    def close(self):
        self._cursor.close()


class MySQLConnectionWrapper:
    def __init__(self, conn):
        self._conn = conn

    def cursor(self):
        return MySQLCursorWrapper(self._conn.cursor())

    def execute(self, sql: str, params=None):
        cur = self.cursor()
        cur.execute(sql, params)
        return cur

    def commit(self):
        self._conn.commit()

    def rollback(self):
        self._conn.rollback()

    def close(self):
        self._conn.close()


class SQLiteCursorWrapper:
    def __init__(self, cursor):
        self._cursor = cursor

    @staticmethod
    def _convert_sql(sql: str, params=None) -> str:
        if params is not None and "%s" in sql:
            sql = sql.replace("%s", "?")
        return sql

    def execute(self, sql: str, params=None):
        sql = self._convert_sql(sql, params)
        if params is not None:
            self._cursor.execute(sql, tuple(params) if not isinstance(params, (tuple, list)) else params)
        else:
            self._cursor.execute(sql)
        return self

    def executemany(self, sql: str, seq_of_params):
        sql = self._convert_sql(sql, seq_of_params)
        self._cursor.executemany(sql, seq_of_params)
        return self

    def fetchone(self):
        row = self._cursor.fetchone()
        if row is None:
            return None
        return UniversalRow(dict(row))

    def fetchall(self):
        rows = self._cursor.fetchall()
        return [UniversalRow(dict(r)) for r in rows]

    @property
    def rowcount(self):
        return self._cursor.rowcount

    @property
    def description(self):
        return self._cursor.description

    def close(self):
        self._cursor.close()


class SQLiteConnectionWrapper:
    def __init__(self, conn):
        self._conn = conn

    def cursor(self):
        return SQLiteCursorWrapper(self._conn.cursor())

    def execute(self, sql: str, params=None):
        cur = self.cursor()
        cur.execute(sql, params)
        return cur

    def commit(self):
        self._conn.commit()

    def rollback(self):
        self._conn.rollback()

    def close(self):
        self._conn.close()


def get_sqlite_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return SQLiteConnectionWrapper(conn)


def test_mysql_raw(host, port, user, password, database=None):
    """Test raw connection to MySQL server."""
    conn = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database,
        connect_timeout=3,
        charset="utf8mb4"
    )
    return conn


def get_db():
    """Returns an active DB connection (MySQL if available, otherwise SQLite fallback)."""
    global ACTIVE_ENGINE
    cfg = get_mysql_config()
    try:
        conn = pymysql.connect(
            host=cfg["host"],
            port=cfg["port"],
            user=cfg["user"],
            password=cfg["password"],
            database=cfg["database"],
            charset="utf8mb4",
            cursorclass=pymysql.cursors.DictCursor,
            connect_timeout=2,
            autocommit=False,
        )
        ACTIVE_ENGINE = "mysql"
        return MySQLConnectionWrapper(conn)
    except Exception:
        ACTIVE_ENGINE = "sqlite"
        return get_sqlite_conn()


def init_db():
    """Initializes tables on MySQL if reachable, otherwise on SQLite."""
    global ACTIVE_ENGINE
    cfg = get_mysql_config()
    mysql_ready = False

    try:
        root_conn = pymysql.connect(
            host=cfg["host"],
            port=cfg["port"],
            user=cfg["user"],
            password=cfg["password"],
            charset="utf8mb4",
            connect_timeout=2,
        )
        with root_conn.cursor() as c:
            c.execute(
                f"CREATE DATABASE IF NOT EXISTS `{cfg['database']}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        root_conn.commit()
        root_conn.close()
        mysql_ready = True
    except Exception:
        mysql_ready = False

    if mysql_ready:
        ACTIVE_ENGINE = "mysql"
        _init_mysql_schema()
    else:
        ACTIVE_ENGINE = "sqlite"
        _init_sqlite_schema()


def _init_mysql_schema():
    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS patients (
        id VARCHAR(64) PRIMARY KEY,
        mrn VARCHAR(64) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        age INT NOT NULL,
        gender VARCHAR(32) NOT NULL,
        status VARCHAR(64) NOT NULL,
        risk_level VARCHAR(64) NOT NULL,
        primary_condition VARCHAR(255) NOT NULL,
        referring_doctor VARCHAR(255) NOT NULL,
        admission_date VARCHAR(64) NOT NULL,
        created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id VARCHAR(64) PRIMARY KEY,
        patient_id VARCHAR(64) NOT NULL,
        patient_name VARCHAR(255) NOT NULL,
        timestamp VARCHAR(64) NOT NULL,
        status VARCHAR(64) NOT NULL,
        detected_disease VARCHAR(128) NOT NULL,
        confidence DOUBLE NOT NULL,
        predictions_json TEXT NOT NULL,
        findings TEXT,
        gradcam_layer VARCHAR(255),
        roi_json TEXT,
        image_url TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(64) PRIMARY KEY,
        scan_id VARCHAR(64) NOT NULL,
        patient_id VARCHAR(64) NOT NULL,
        patient_name VARCHAR(255) NOT NULL,
        report_hash VARCHAR(128) NOT NULL,
        radiologist VARCHAR(255) NOT NULL,
        findings TEXT NOT NULL,
        impression TEXT NOT NULL,
        status VARCHAR(64) NOT NULL,
        generated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(128) NOT NULL,
        department VARCHAR(128) NOT NULL,
        status VARCHAR(64) NOT NULL,
        last_login VARCHAR(64)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(64) PRIMARY KEY,
        type VARCHAR(64) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        is_read TINYINT DEFAULT 0,
        priority VARCHAR(64) NOT NULL,
        created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(64) PRIMARY KEY,
        timestamp VARCHAR(64) NOT NULL,
        user_name VARCHAR(255) NOT NULL,
        action VARCHAR(255) NOT NULL,
        resource VARCHAR(255) NOT NULL,
        ip_address VARCHAR(64) NOT NULL,
        status VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS training_jobs (
        id VARCHAR(64) PRIMARY KEY,
        model_name VARCHAR(255) NOT NULL,
        dataset_name VARCHAR(255) NOT NULL,
        epochs INT NOT NULL,
        batch_size INT NOT NULL,
        learning_rate DOUBLE NOT NULL,
        status VARCHAR(64) NOT NULL,
        progress DOUBLE DEFAULT 0.0,
        loss DOUBLE DEFAULT 0.0,
        accuracy DOUBLE DEFAULT 0.0,
        created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS datasets (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        samples INT NOT NULL,
        version VARCHAR(64) NOT NULL,
        classes_count INT NOT NULL,
        status VARCHAR(64) NOT NULL,
        created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS annotations (
        id VARCHAR(64) PRIMARY KEY,
        scan_id VARCHAR(64) NOT NULL,
        label VARCHAR(255) NOT NULL,
        x DOUBLE NOT NULL,
        y DOUBLE NOT NULL,
        created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS app_settings (
        `key` VARCHAR(64) PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS active_sessions (
        id VARCHAR(64) PRIMARY KEY,
        user_name VARCHAR(255) NOT NULL,
        role VARCHAR(128) NOT NULL,
        ip_address VARCHAR(64) NOT NULL,
        device VARCHAR(255) NOT NULL,
        started_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    """)

    conn.commit()

    cur.execute("SELECT COUNT(*) FROM patients")
    if cur.fetchone()[0] == 0:
        _seed_all(cur, placeholder="%s")
        conn.commit()
    conn.close()


def _init_sqlite_schema():
    conn = get_sqlite_conn()
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS patients (
        id TEXT PRIMARY KEY,
        mrn TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        gender TEXT NOT NULL,
        status TEXT NOT NULL,
        risk_level TEXT NOT NULL,
        primary_condition TEXT NOT NULL,
        referring_doctor TEXT NOT NULL,
        admission_date TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id TEXT PRIMARY KEY,
        patient_id TEXT NOT NULL,
        patient_name TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        status TEXT NOT NULL,
        detected_disease TEXT NOT NULL,
        confidence REAL NOT NULL,
        predictions_json TEXT NOT NULL,
        findings TEXT,
        gradcam_layer TEXT,
        roi_json TEXT,
        image_url TEXT
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        scan_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        patient_name TEXT NOT NULL,
        report_hash TEXT NOT NULL,
        radiologist TEXT NOT NULL,
        findings TEXT NOT NULL,
        impression TEXT NOT NULL,
        status TEXT NOT NULL,
        generated_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL,
        department TEXT NOT NULL,
        status TEXT NOT NULL,
        last_login TEXT
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        priority TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        user_name TEXT NOT NULL,
        action TEXT NOT NULL,
        resource TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        status TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS training_jobs (
        id TEXT PRIMARY KEY,
        model_name TEXT NOT NULL,
        dataset_name TEXT NOT NULL,
        epochs INTEGER NOT NULL,
        batch_size INTEGER NOT NULL,
        learning_rate REAL NOT NULL,
        status TEXT NOT NULL,
        progress REAL DEFAULT 0.0,
        loss REAL DEFAULT 0.0,
        accuracy REAL DEFAULT 0.0,
        created_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS datasets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        samples INTEGER NOT NULL,
        version TEXT NOT NULL,
        classes_count INTEGER NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS annotations (
        id TEXT PRIMARY KEY,
        scan_id TEXT NOT NULL,
        label TEXT NOT NULL,
        x REAL NOT NULL,
        y REAL NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS active_sessions (
        id TEXT PRIMARY KEY,
        user_name TEXT NOT NULL,
        role TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        device TEXT NOT NULL,
        started_at TEXT NOT NULL
    )
    """)

    conn.commit()

    cur.execute("SELECT COUNT(*) FROM patients")
    if cur.fetchone()[0] == 0:
        _seed_all(cur, placeholder="?")
        conn.commit()
    conn.close()


def _seed_all(cursor, placeholder="%s"):
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    patients = [
        ("PT-8942", "MRN-2026-8942", "Eleanor Vance", 58, "Female", "Inpatient", "High", "Bacterial Pneumonia", "Dr. Marcus Chen, MD", "2026-11-12", now),
        ("PT-7719", "MRN-2026-7719", "Arthur Pendelton", 64, "Male", "ICU", "Critical", "Pleural Effusion & Cardiomegaly", "Dr. Sarah Al-Mansoor, MD", "2026-11-14", now),
        ("PT-6204", "MRN-2026-6204", "Maya Lin", 34, "Female", "Outpatient", "Low", "Routine Screening (Clear)", "Dr. Evelyn Reed, MD", "2026-11-15", now),
        ("PT-5120", "MRN-2026-5120", "David O'Connor", 49, "Male", "Inpatient", "Moderate", "Suspected Tuberculosis", "Dr. Marcus Chen, MD", "2026-11-13", now),
        ("PT-4391", "MRN-2026-4391", "Sophia Martinez", 72, "Female", "Emergency", "Critical", "Pneumothorax (Left Apical)", "Dr. James Wilson, MD", "2026-11-15", now),
    ]
    p_ph = ", ".join([placeholder] * 11)
    prefix = "INSERT IGNORE INTO" if placeholder == "%s" else "INSERT OR IGNORE INTO"
    cursor.executemany(f"{prefix} patients VALUES ({p_ph})", patients)

    scans = [
        (
            "SCN-2026-0901", "PT-8942", "Eleanor Vance", "2026-11-15 08:30:22", "Completed",
            "Pneumonia", 0.942,
            json.dumps({"pneumonia": 0.942, "tuberculosis": 0.124, "cardiomegaly": 0.285, "pneumothorax": 0.041, "pleuralEffusion": 0.638, "atelectasis": 0.412, "lungOpacity": 0.887, "normal": 0.021}),
            "Dense consolidation in the right lower lobe base with air bronchograms. Reactive pleural effusion suggested by blunted costophrenic angle.",
            "features.denseblock4.denselayer16.conv2",
            json.dumps({"x": 0.28, "y": 0.48, "width": 0.32, "height": 0.34}),
            "/images/samples/pneumonia_sample.jpg",
        ),
        (
            "SCN-2026-0902", "PT-7719", "Arthur Pendelton", "2026-11-15 09:14:05", "Completed",
            "Pleural Effusion", 0.915,
            json.dumps({"pneumonia": 0.380, "tuberculosis": 0.052, "cardiomegaly": 0.764, "pneumothorax": 0.012, "pleuralEffusion": 0.915, "atelectasis": 0.520, "lungOpacity": 0.790, "normal": 0.010}),
            "Bilateral blunting of costophrenic sulci consistent with moderate pleural effusion. Cardiothoracic ratio exceeds 0.56.",
            "features.denseblock4.denselayer16.conv2",
            json.dumps({"x": 0.20, "y": 0.65, "width": 0.60, "height": 0.28}),
            "/images/samples/effusion_sample.jpg",
        ),
        (
            "SCN-2026-0903", "PT-6204", "Maya Lin", "2026-11-15 10:02:40", "Completed",
            "Normal", 0.985,
            json.dumps({"pneumonia": 0.012, "tuberculosis": 0.005, "cardiomegaly": 0.020, "pneumothorax": 0.002, "pleuralEffusion": 0.015, "atelectasis": 0.018, "lungOpacity": 0.022, "normal": 0.985}),
            "Clear lung fields bilaterally. Cardiac silhouette within normal limits. Diaphragm contours sharp.",
            "features.denseblock4.denselayer16.conv2",
            json.dumps({"x": 0.1, "y": 0.1, "width": 0.8, "height": 0.8}),
            "/images/samples/normal_sample.jpg",
        ),
    ]
    s_ph = ", ".join([placeholder] * 12)
    cursor.executemany(f"{prefix} scans VALUES ({s_ph})", scans)

    reports = [
        (
            "REP-2026-8942-01", "SCN-2026-0901", "PT-8942", "Eleanor Vance",
            "sha256-e9b40f28a719d38c412f", "Dr. Marcus Chen, MD",
            "Right lower lobe alveolar opacification with silhouetting of the right hemidiaphragm.",
            "Findings highly consistent with Acute Bacterial Lobar Pneumonia with small parapneumonic effusion. Recommend immediate targeted antibiotic therapy and follow-up CXR in 14 days.",
            "Verified", "2026-11-15 08:45:00",
        )
    ]
    r_ph = ", ".join([placeholder] * 10)
    cursor.executemany(f"{prefix} reports VALUES ({r_ph})", reports)

    users = [
        ("USR-01", "Dr. Marcus Chen", "marcus.chen@chestai.hospital.org", "Lead Radiologist", "Thoracic Radiology", "Active", "2026-11-15 08:00:00"),
        ("USR-02", "Dr. Sarah Al-Mansoor", "sarah.mansoor@chestai.hospital.org", "Consultant Pulmonologist", "Pulmonary & Critical Care", "Active", "2026-11-15 09:12:00"),
        ("USR-03", "Dr. Evelyn Reed", "evelyn.reed@chestai.hospital.org", "Attending Radiologist", "Emergency Radiology", "Active", "2026-11-14 17:40:00"),
        ("USR-04", "Dr. James Wilson", "james.wilson@chestai.hospital.org", "Chief of Radiology", "Diagnostic Imaging", "Active", "2026-11-15 07:45:00"),
    ]
    u_ph = ", ".join([placeholder] * 7)
    cursor.executemany(f"{prefix} users VALUES ({u_ph})", users)

    notifications = [
        ("NTF-01", "critical", "Critical Pathology Alert: Pneumothorax Detected", "Patient Sophia Martinez (MRN-2026-4391) detected with 91.2% Pneumothorax on Emergency radiograph.", 0, "Critical", now),
        ("NTF-02", "completed", "Batch AI Analysis Finished", "18 automated inpatient ICU radiograph scans triaged and classified.", 0, "Normal", now),
        ("NTF-03", "model", "CheXNet Model Telemetry Stable", "DenseNet-121 v2.4 operating at 94.6% accuracy with 142ms latency on GPU cluster.", 1, "Low", now),
    ]
    n_ph = ", ".join([placeholder] * 7)
    cursor.executemany(f"{prefix} notifications VALUES ({n_ph})", notifications)

    logs = [
        ("LOG-101", now, "Dr. Marcus Chen", "Scan AI Inference", "SCN-2026-0901", "192.168.1.104", "Success"),
        ("LOG-102", now, "Dr. Marcus Chen", "Certified Report Signed", "REP-2026-8942-01", "192.168.1.104", "Success"),
        ("LOG-103", now, "Dr. Sarah Al-Mansoor", "Patient EHR Accessed", "PT-7719", "192.168.1.118", "Success"),
    ]
    l_ph = ", ".join([placeholder] * 7)
    cursor.executemany(f"{prefix} audit_logs VALUES ({l_ph})", logs)

    datasets = [
        ("DS-01", "NIH ChestX-ray14 Benchmark", 112120, "v2.1", 14, "Active", "2026-01-10"),
        ("DS-02", "CheXpert Multicenter Cohort", 224316, "v1.0", 14, "Active", "2026-03-15"),
        ("DS-03", "Hospital In-House Validated CXR", 15400, "v3.0", 8, "Synchronized", "2026-11-01"),
    ]
    d_ph = ", ".join([placeholder] * 7)
    cursor.executemany(f"{prefix} datasets VALUES ({d_ph})", datasets)

    jobs = [
        ("TRN-1001", "CheXNet DenseNet-121", "NIH ChestX-ray14", 50, 32, 0.0001, "Completed", 100.0, 0.142, 94.6, "2026-11-10"),
        ("TRN-1002", "ResNet-50 v2 Backbone", "CheXpert Multi-label", 30, 64, 0.0005, "Standby", 0.0, 0.0, 0.0, "2026-11-14"),
    ]
    j_ph = ", ".join([placeholder] * 11)
    cursor.executemany(f"{prefix} training_jobs VALUES ({j_ph})", jobs)

    # Sessions & settings
    sess_ph = ", ".join([placeholder] * 6)
    cursor.executemany(
        f"{prefix} active_sessions VALUES ({sess_ph})",
        [
            ("SES-901", "Dr. Marcus Chen", "Lead Radiologist", "192.168.1.104", "Chrome / Windows 11 PACS", now),
            ("SES-902", "Dr. Sarah Al-Mansoor", "Consultant Pulmonologist", "192.168.1.118", "Edge / ICU Workstation", now),
            ("SES-903", "Dr. Evelyn Reed", "Attending Radiologist", "192.168.1.142", "Safari / ER iPad Pro", now),
        ],
    )

    settings_json = json.dumps({
        "activeModel": "CheXNet DenseNet-121 v2.4",
        "gradcamLayer": "features.denseblock4.denselayer16.conv2",
        "confidenceThreshold": 0.50,
        "pacsEndpoint": "http://localhost:8000/api/v1",
        "storageProvider": "Local PACS + Encrypted S3",
        "autoBackup": True,
        "audioAlerts": True,
        "pacsMidnightMode": False,
        "language": "en",
    })
    k_col = "`key`" if placeholder == "%s" else "key"
    cursor.execute(
        f"{prefix} app_settings ({k_col}, value_json, updated_at) VALUES ({placeholder}, {placeholder}, {placeholder})",
        ("clinical_config", settings_json, now),
    )


def convert_sqlite_to_mysql(host="127.0.0.1", port=3306, user="root", password="", database="chestai_db"):
    """
    Connects to MySQL, creates database & tables, and transfers all records
    from SQLite (chestai.db) into MySQL.
    """
    global ACTIVE_ENGINE

    # 1. Connect to MySQL server
    root_conn = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        charset="utf8mb4",
        connect_timeout=4
    )
    with root_conn.cursor() as cur:
        cur.execute(
            f"CREATE DATABASE IF NOT EXISTS `{database}` "
            "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
        )
    root_conn.commit()
    root_conn.close()

    # 2. Save credentials to .env so future restarts use MySQL
    save_mysql_config(host=host, port=port, user=user, password=password, database=database)

    # 3. Create tables in MySQL
    my_conn = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database,
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False
    )
    my_wrapper = MySQLConnectionWrapper(my_conn)

    # Temporary switch to initialize MySQL schema
    ACTIVE_ENGINE = "mysql"
    _init_mysql_schema()

    # 4. Migrate tables from SQLite
    migrated_counts = {}
    total_rows = 0

    if os.path.exists(DB_PATH):
        sq_conn = sqlite3.connect(DB_PATH)
        sq_conn.row_factory = sqlite3.Row

        tables = [
            "patients", "scans", "reports", "users", "notifications",
            "audit_logs", "training_jobs", "datasets", "annotations",
            "app_settings", "active_sessions"
        ]

        my_cur = my_wrapper.cursor()

        for tbl in tables:
            try:
                rows = sq_conn.execute(f"SELECT * FROM `{tbl}`").fetchall()
            except Exception:
                continue

            if not rows:
                migrated_counts[tbl] = 0
                continue

            cols = rows[0].keys()
            col_sql = ", ".join([f"`{c}`" for c in cols])
            ph_sql = ", ".join(["%s"] * len(cols))
            sql = f"INSERT IGNORE INTO `{tbl}` ({col_sql}) VALUES ({ph_sql})"

            vals = [tuple(r[c] for c in cols) for r in rows]
            my_cur.executemany(sql, vals)
            my_wrapper.commit()
            migrated_counts[tbl] = len(vals)
            total_rows += len(vals)

        sq_conn.close()

    my_wrapper.close()
    ACTIVE_ENGINE = "mysql"

    return {
        "status": "success",
        "engine": "MySQL 8.0 Server",
        "database": database,
        "host": host,
        "port": port,
        "migratedTables": migrated_counts,
        "totalRowsMigrated": total_rows,
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

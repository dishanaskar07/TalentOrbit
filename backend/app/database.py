import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import get_settings

logger = logging.getLogger("talentorbit.database")
settings = get_settings()

ACTIVE_DATABASE_BACKEND = "postgresql"


def _create_db_engine():
    global ACTIVE_DATABASE_BACKEND
    primary_url = settings.DATABASE_URL

    if primary_url.startswith("sqlite"):
        ACTIVE_DATABASE_BACKEND = "sqlite"
        return create_engine(primary_url, connect_args={"check_same_thread": False})

    try:
        engine = create_engine(primary_url, pool_pre_ping=True)
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        ACTIVE_DATABASE_BACKEND = "postgresql"
        logger.info("Connected to primary PostgreSQL database.")
        return engine
    except Exception as exc:
        if not settings.ALLOW_SQLITE_FALLBACK:
            raise
        logger.warning(
            "PostgreSQL unavailable (%s). Falling back to local SQLite (%s) because ALLOW_SQLITE_FALLBACK=true.",
            exc,
            settings.SQLITE_FALLBACK_URL,
        )
        ACTIVE_DATABASE_BACKEND = "sqlite"
        return create_engine(
            settings.SQLITE_FALLBACK_URL,
            connect_args={"check_same_thread": False},
        )


engine = _create_db_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_database_status() -> dict:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"connected": True, "backend": ACTIVE_DATABASE_BACKEND}
    except Exception as exc:
        return {"connected": False, "backend": ACTIVE_DATABASE_BACKEND, "error": str(exc)}

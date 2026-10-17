from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

# SQLite connection with multi-thread check disabled for FastAPI compatibility
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def initialize_database():
    Base.metadata.create_all(bind=engine)

    if engine.dialect.name == "sqlite":
        with engine.begin() as connection:
            columns = {
                column["name"]
                for column in inspect(connection).get_columns("users")
            }
            if "hashed_password" not in columns:
                connection.execute(
                    text("ALTER TABLE users ADD COLUMN hashed_password VARCHAR(255)")
                )

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

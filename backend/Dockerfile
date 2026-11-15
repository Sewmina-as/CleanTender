FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY alembic.ini .
COPY alembic ./alembic
COPY app ./app

RUN useradd --system --create-home appuser && mkdir -p /srv/storage && chown appuser /srv/storage
USER appuser
ENV STORAGE_DIR=/srv/storage

EXPOSE 8000
# Run migrations as a separate release step:  docker run ... alembic upgrade head
# Run the worker from the same image:         docker run ... python -m app.workers.run
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

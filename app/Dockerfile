FROM python:3.13-slim AS app

WORKDIR /app

COPY . .
RUN pip install --no-cache-dir -r requirements.txt

# Create a non-root user and a writable data directory
RUN useradd -m app && \
    mkdir -p /data && \
    chown app:app /data

USER app

CMD ["python", "app.py"]
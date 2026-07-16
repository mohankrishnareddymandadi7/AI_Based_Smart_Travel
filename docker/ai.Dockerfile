# ============================================================
# docker/ai.Dockerfile
# Python AI microservice container
# ============================================================

FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for OpenCV
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for layer caching
COPY ai-service/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy AI service source
COPY ai-service/ .

# Create uploads directory
RUN mkdir -p uploads model

# Create non-root user
RUN useradd -m -u 1001 aiuser && chown -R aiuser:aiuser /app
USER aiuser

EXPOSE 8000

# Train model if not exists, then start server
CMD ["sh", "-c", "[ -f model/traffic_model.pkl ] || python model/train_model.py && python app.py"]

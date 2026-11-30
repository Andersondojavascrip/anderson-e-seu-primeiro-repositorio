FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg curl ca-certificates unzip \
    && curl -fsSL https://rclone.org/install.sh | bash \
    && apt-get purge -y unzip && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir -U "yt-dlp[default]" requests
WORKDIR /app
COPY espelhar.py agendar.py ./
ENV PASTA_VIDEOS=/videos PYTHONUNBUFFERED=1
ENTRYPOINT ["python"]

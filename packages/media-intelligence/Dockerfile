# denser media-intelligence — stub ASR by default (whisper: build with --build-arg FEATURES=whisper)
ARG RUST_IMAGE=rust:1-bookworm
FROM ${RUST_IMAGE} AS builder
WORKDIR /src

# whisper-rs-sys needs clang/libclang (bindgen) + cmake/C++ for whisper.cpp
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    pkg-config \
    clang \
    libclang-dev \
  && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY src ./src
ARG FEATURES=
RUN if [ -n "$FEATURES" ]; then \
      cargo build --release --features "$FEATURES"; \
    else \
      cargo build --release; \
    fi

FROM debian:bookworm-slim
# ffmpeg: non-WAV decode; libstdc++: whisper.cpp when FEATURES=whisper
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    ffmpeg \
    libstdc++6 \
  && rm -rf /var/lib/apt/lists/*
COPY --from=builder /src/target/release/denser-media-intelligence /usr/local/bin/denser-media-intelligence
ENV PORT=8091
EXPOSE 8091
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD curl -sf http://127.0.0.1:8091/health >/dev/null || exit 1
CMD ["denser-media-intelligence"]

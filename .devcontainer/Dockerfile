# syntax=docker/dockerfile:1

# ------------------------------------------------------------------------------
# Stage 1: Build libpostal
# ------------------------------------------------------------------------------
FROM debian:bookworm-slim AS libpostal_builder

ARG LIBPOSTAL_REPO="https://github.com/openvenues/libpostal.git"
ARG LIBPOSTAL_COMMIT="master"

RUN set -eux; \
  apt-get update; \
  apt-get install -y --no-install-recommends \
  ca-certificates curl git \
  build-essential \
  libtool autoconf automake pkg-config \
  ; \
  rm -rf /var/lib/apt/lists/*

WORKDIR /src/libpostal

RUN set -eux; \
  git clone "${LIBPOSTAL_REPO}" .; \
  git checkout "${LIBPOSTAL_COMMIT}"; \
  ./bootstrap.sh; \
  # Generate default model Downloader
  ./configure --prefix=/usr --datadir=/data --disable-data-download; \
  cp src/libpostal_data /tmp/libpostal_data_default; \
  # Build and Install
  make -j"$(nproc)"; \
  make install; \
  strip /usr/lib/libpostal.so* || true

# ------------------------------------------------------------------------------
# Stage 2: Your devcontainer (Node) + libpostal runtime bits
# ------------------------------------------------------------------------------
FROM mcr.microsoft.com/devcontainers/javascript-node:24-trixie

# Runtime deps for libpostal + your original build tools if you want them
RUN set -eux; \
  apt-get update; \
  apt-get install -y --no-install-recommends \
    ca-certificates curl \
  ; \
  rm -rf /var/lib/apt/lists/*

# Copy libpostal artifacts
COPY --from=libpostal_builder /usr/lib/libpostal.so* /usr/lib/
COPY --from=libpostal_builder /usr/lib/libpostal.a /usr/lib/
COPY --from=libpostal_builder /usr/lib/libpostal.la /usr/lib/
COPY --from=libpostal_builder /usr/include/libpostal /usr/include/libpostal
COPY --from=libpostal_builder /usr/lib/pkgconfig/libpostal.pc /usr/lib/pkgconfig/libpostal.pc

# Copy data downloader scripts
COPY --from=libpostal_builder /tmp/libpostal_data_default /usr/local/bin/libpostal_data_default

# Make the loader aware
RUN ldconfig

# Environment variables
ENV LD_LIBRARY_PATH=/usr/lib
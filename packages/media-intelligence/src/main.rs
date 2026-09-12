//! denser media-intelligence — internal ASR (+ future Notes LLM) service.
//!
//! Default binary serves a stub `/v1/transcribe` that returns timed cues with
//! stable `cueId`s so Node can integrate without a Whisper model. Enable the
//! `whisper` feature and set `WHISPER_MODEL_PATH` for whisper-rs (see README).

use axum::{
    extract::Json,
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};
use tower_http::trace::TraceLayer;
use uuid::Uuid;

#[derive(Debug, Deserialize)]
struct TranscribeRequest {
    /// Opaque blob storage key or URL the service can fetch.
    #[serde(rename = "storageKey")]
    storage_key: String,
    #[serde(rename = "mimeType")]
    mime_type: Option<String>,
    #[serde(rename = "recordingArtifactId")]
    recording_artifact_id: Option<String>,
}

#[derive(Debug, Serialize)]
struct CueSegment {
    #[serde(rename = "cueId")]
    cue_id: Uuid,
    start: f64,
    end: f64,
    text: String,
}

#[derive(Debug, Serialize)]
struct TranscribeResponse {
    segments: Vec<CueSegment>,
}

async fn health() -> impl IntoResponse {
    Json(serde_json::json!({ "ok": true, "service": "denser-media-intelligence" }))
}

/// Stub ASR: deterministic cues so CI / local Node adapters work without models.
async fn transcribe(Json(body): Json<TranscribeRequest>) -> impl IntoResponse {
    tracing::info!(
        storage_key = %body.storage_key,
        mime = body.mime_type.as_deref().unwrap_or("-"),
        recording = body.recording_artifact_id.as_deref().unwrap_or("-"),
        "transcribe (stub)"
    );

    let segments = vec![
        CueSegment {
            cue_id: Uuid::new_v4(),
            start: 0.0,
            end: 1.6,
            text: "Hello from denser media-intelligence stub.".into(),
        },
        CueSegment {
            cue_id: Uuid::new_v4(),
            start: 1.6,
            end: 3.4,
            text: "Replace this path with whisper-rs when WHISPER_MODEL_PATH is set.".into(),
        },
    ];

    (StatusCode::OK, Json(TranscribeResponse { segments }))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "denser_media_intelligence=info,tower_http=info".into()),
        )
        .init();

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(8091);

    let app = Router::new()
        .route("/health", get(health))
        .route("/v1/transcribe", post(transcribe))
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind(("0.0.0.0", port))
        .await
        .expect("bind");
    tracing::info!(port, "media-intelligence listening");
    axum::serve(listener, app).await.expect("serve");
}

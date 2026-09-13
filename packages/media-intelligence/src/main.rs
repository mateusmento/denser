//! denser media-intelligence — internal ASR + Notes LLM service.
//!
//! Default binary serves stub `/v1/transcribe` cues. Enable `--features whisper`
//! and set `WHISPER_MODEL_PATH` for whisper-rs (see README).
//! Notes: `POST /v1/notes` (extractive by default; OpenAI-compatible when `NOTES_LLM_BASE_URL` set).

mod asr_stub;
mod notes;

#[cfg(feature = "whisper")]
mod audio;

#[cfg(feature = "whisper")]
mod asr_whisper;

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
#[serde(rename_all = "camelCase")]
pub struct TranscribeRequest {
    /// Opaque blob storage key (or absolute / `file://` path for local dogfood).
    pub storage_key: String,
    pub mime_type: Option<String>,
    pub recording_artifact_id: Option<String>,
    /// Optional HTTP(S) URL Node resolved via BlobStore.getUrl.
    pub audio_url: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CueSegment {
    pub cue_id: Uuid,
    pub start: f64,
    pub end: f64,
    pub text: String,
}

#[derive(Debug, Serialize)]
pub struct TranscribeResponse {
    pub segments: Vec<CueSegment>,
}

async fn health() -> impl IntoResponse {
    let whisper = cfg!(feature = "whisper");
    let model = std::env::var("WHISPER_MODEL_PATH")
        .ok()
        .filter(|v| !v.trim().is_empty());
    Json(serde_json::json!({
        "ok": true,
        "service": "denser-media-intelligence",
        "whisperFeature": whisper,
        "whisperModelConfigured": model.is_some(),
        "notesLlmConfigured": notes::notes_llm_configured_for_health(),
    }))
}

async fn transcribe(Json(body): Json<TranscribeRequest>) -> impl IntoResponse {
    tracing::info!(
        storage_key = %body.storage_key,
        mime = body.mime_type.as_deref().unwrap_or("-"),
        recording = body.recording_artifact_id.as_deref().unwrap_or("-"),
        has_audio_url = body.audio_url.as_ref().is_some_and(|u| !u.is_empty()),
        "transcribe"
    );

    #[cfg(feature = "whisper")]
    {
        if let Ok(model_path) = std::env::var("WHISPER_MODEL_PATH") {
            let trimmed = model_path.trim();
            if !trimmed.is_empty() {
                return match asr_whisper::transcribe_with_whisper(trimmed, &body).await {
                    Ok(payload) => (StatusCode::OK, Json(payload)).into_response(),
                    Err(err) => {
                        tracing::error!(error = %err, "whisper ASR failed");
                        (
                            StatusCode::BAD_GATEWAY,
                            Json(serde_json::json!({ "error": err.to_string() })),
                        )
                            .into_response()
                    }
                };
            }
        }
        tracing::warn!("whisper feature enabled but WHISPER_MODEL_PATH unset; using stub");
    }

    (StatusCode::OK, Json(asr_stub::stub_transcribe(&body.storage_key))).into_response()
}

async fn notes_generate(Json(body): Json<notes::NotesRequest>) -> impl IntoResponse {
    tracing::info!(
        transcription = body.transcription_id.as_deref().unwrap_or("-"),
        segments = body.segments.len(),
        "notes"
    );
    match notes::generate_notes(&body).await {
        Ok(payload) => (StatusCode::OK, Json(payload)).into_response(),
        Err(err) => {
            tracing::error!(error = %err, "notes generate failed");
            (
                StatusCode::BAD_GATEWAY,
                Json(serde_json::json!({ "error": err })),
            )
                .into_response()
        }
    }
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
        .route("/v1/notes", post(notes_generate))
        .layer(TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind(("0.0.0.0", port))
        .await
        .expect("bind");
    tracing::info!(
        port,
        whisper = cfg!(feature = "whisper"),
        notes_llm = notes::notes_llm_configured_for_health(),
        "media-intelligence listening"
    );
    axum::serve(listener, app).await.expect("serve");
}

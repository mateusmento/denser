//! Stub ASR cues for CI / local without a Whisper model.

use uuid::Uuid;

use crate::{CueSegment, TranscribeResponse};

pub fn stub_transcribe(storage_key: &str) -> TranscribeResponse {
    tracing::info!(storage_key, "transcribe (stub)");
    TranscribeResponse {
        segments: vec![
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
        ],
    }
}

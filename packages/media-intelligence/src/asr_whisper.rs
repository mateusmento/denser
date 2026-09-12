//! whisper-rs ASR path (feature = "whisper").

use uuid::Uuid;
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext, WhisperContextParameters};

use crate::audio::{decode_pcm_16k_mono, load_audio_bytes, AudioError};
use crate::{CueSegment, TranscribeRequest, TranscribeResponse};

#[derive(Debug)]
pub enum WhisperError {
    Audio(AudioError),
    Model(String),
    Run(String),
}

impl std::fmt::Display for WhisperError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Audio(e) => write!(f, "{e}"),
            Self::Model(msg) | Self::Run(msg) => write!(f, "{msg}"),
        }
    }
}

impl From<AudioError> for WhisperError {
    fn from(value: AudioError) -> Self {
        Self::Audio(value)
    }
}

pub async fn transcribe_with_whisper(
    model_path: &str,
    body: &TranscribeRequest,
) -> Result<TranscribeResponse, WhisperError> {
    let bytes = load_audio_bytes(&body.storage_key, body.audio_url.as_deref()).await?;
    let samples = decode_pcm_16k_mono(&bytes, body.mime_type.as_deref()).await?;

    let model_path = model_path.to_owned();
    let language = std::env::var("WHISPER_LANGUAGE").ok();

    tokio::task::spawn_blocking(move || run_whisper(&model_path, &samples, language.as_deref()))
        .await
        .map_err(|e| WhisperError::Run(format!("whisper task join: {e}")))?
}

fn run_whisper(
    model_path: &str,
    samples: &[f32],
    language: Option<&str>,
) -> Result<TranscribeResponse, WhisperError> {
    let ctx = WhisperContext::new_with_params(model_path, WhisperContextParameters::default())
        .map_err(|e| WhisperError::Model(format!("load model {model_path}: {e}")))?;
    let mut state = ctx
        .create_state()
        .map_err(|e| WhisperError::Run(format!("create state: {e}")))?;

    let mut params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
    params.set_print_special(false);
    params.set_print_progress(false);
    params.set_print_realtime(false);
    params.set_print_timestamps(false);
    if let Some(lang) = language {
        params.set_language(Some(lang));
    }

    state
        .full(params, samples)
        .map_err(|e| WhisperError::Run(format!("whisper full: {e}")))?;

    let n = state
        .full_n_segments()
        .map_err(|e| WhisperError::Run(format!("n_segments: {e}")))?;

    let mut segments = Vec::with_capacity(n as usize);
    for i in 0..n {
        let text = state
            .full_get_segment_text(i)
            .map_err(|e| WhisperError::Run(format!("segment text: {e}")))?
            .trim()
            .to_owned();
        if text.is_empty() {
            continue;
        }
        // whisper.cpp timestamps are in centiseconds (10 ms).
        let t0 = state
            .full_get_segment_t0(i)
            .map_err(|e| WhisperError::Run(format!("segment t0: {e}")))? as f64
            / 100.0;
        let t1 = state
            .full_get_segment_t1(i)
            .map_err(|e| WhisperError::Run(format!("segment t1: {e}")))? as f64
            / 100.0;
        segments.push(CueSegment {
            cue_id: Uuid::new_v4(),
            start: t0,
            end: t1.max(t0),
            text,
        });
    }

    Ok(TranscribeResponse { segments })
}

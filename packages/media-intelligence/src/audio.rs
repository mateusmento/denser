//! Resolve recording audio bytes for ASR.
//!
//! Order: `audioUrl` (HTTP GET) → `MEDIA_AUDIO_ROOT`/`storageKey` → local `file://` / absolute path.

use std::path::{Path, PathBuf};
use tokio::fs;
use tokio::process::Command;

#[derive(Debug)]
pub enum AudioError {
    MissingSource,
    Fetch(String),
    Io(String),
    Decode(String),
}

impl std::fmt::Display for AudioError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::MissingSource => write!(
                f,
                "no audio source: pass audioUrl, or set MEDIA_AUDIO_ROOT, or use a local storageKey path"
            ),
            Self::Fetch(msg) | Self::Io(msg) | Self::Decode(msg) => write!(f, "{msg}"),
        }
    }
}

pub async fn load_audio_bytes(
    storage_key: &str,
    audio_url: Option<&str>,
) -> Result<Vec<u8>, AudioError> {
    if let Some(url) = audio_url.filter(|u| !u.is_empty()) {
        return fetch_url(url).await;
    }

    if let Ok(root) = std::env::var("MEDIA_AUDIO_ROOT") {
        let trimmed = root.trim();
        if !trimmed.is_empty() {
            let path = Path::new(trimmed).join(storage_key);
            return fs::read(&path)
                .await
                .map_err(|e| AudioError::Io(format!("read {}: {e}", path.display())));
        }
    }

    if let Some(path) = local_path_from_storage_key(storage_key) {
        return fs::read(&path)
            .await
            .map_err(|e| AudioError::Io(format!("read {}: {e}", path.display())));
    }

    Err(AudioError::MissingSource)
}

fn local_path_from_storage_key(storage_key: &str) -> Option<PathBuf> {
    if let Some(rest) = storage_key.strip_prefix("file://") {
        return Some(PathBuf::from(rest));
    }
    let path = Path::new(storage_key);
    if path.is_absolute() {
        return Some(path.to_path_buf());
    }
    None
}

async fn fetch_url(url: &str) -> Result<Vec<u8>, AudioError> {
    let response = reqwest::get(url)
        .await
        .map_err(|e| AudioError::Fetch(format!("GET {url}: {e}")))?;
    if !response.status().is_success() {
        return Err(AudioError::Fetch(format!(
            "GET {url}: HTTP {}",
            response.status()
        )));
    }
    response
        .bytes()
        .await
        .map(|b| b.to_vec())
        .map_err(|e| AudioError::Fetch(format!("GET {url} body: {e}")))
}

/// Decode container bytes to 16 kHz mono f32 PCM for whisper.
pub async fn decode_pcm_16k_mono(bytes: &[u8], mime_type: Option<&str>) -> Result<Vec<f32>, AudioError> {
    if looks_like_wav(bytes, mime_type) {
        if let Ok(samples) = decode_wav_to_16k_mono(bytes) {
            return Ok(samples);
        }
    }
    decode_via_ffmpeg(bytes).await
}

fn looks_like_wav(bytes: &[u8], mime_type: Option<&str>) -> bool {
    if mime_type.is_some_and(|m| m.contains("wav") || m.contains("wave")) {
        return true;
    }
    bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WAVE"
}

fn decode_wav_to_16k_mono(bytes: &[u8]) -> Result<Vec<f32>, AudioError> {
    let cursor = std::io::Cursor::new(bytes);
    let mut reader = hound::WavReader::new(cursor)
        .map_err(|e| AudioError::Decode(format!("wav: {e}")))?;
    let spec = reader.spec();
    let samples: Result<Vec<f32>, _> = match spec.sample_format {
        hound::SampleFormat::Float => reader.samples::<f32>().collect(),
        hound::SampleFormat::Int => reader
            .samples::<i32>()
            .map(|s| {
                s.map(|v| {
                    let max = (1i64 << (spec.bits_per_sample.saturating_sub(1).min(31))) as f32;
                    (v as f32) / max
                })
            })
            .collect(),
    };
    let interleaved =
        samples.map_err(|e| AudioError::Decode(format!("wav samples: {e}")))?;
    let mono = if spec.channels <= 1 {
        interleaved
    } else {
        interleaved
            .chunks(spec.channels as usize)
            .map(|frame| frame.iter().sum::<f32>() / frame.len() as f32)
            .collect()
    };
    resample_linear(&mono, spec.sample_rate, 16_000)
}

fn resample_linear(input: &[f32], from_rate: u32, to_rate: u32) -> Result<Vec<f32>, AudioError> {
    if from_rate == 0 {
        return Err(AudioError::Decode("wav sample rate is 0".into()));
    }
    if from_rate == to_rate {
        return Ok(input.to_vec());
    }
    let ratio = to_rate as f64 / from_rate as f64;
    let out_len = ((input.len() as f64) * ratio).round().max(1.0) as usize;
    let mut out = Vec::with_capacity(out_len);
    for i in 0..out_len {
        let src = i as f64 / ratio;
        let i0 = src.floor() as usize;
        let i1 = (i0 + 1).min(input.len().saturating_sub(1));
        let t = (src - i0 as f64) as f32;
        let a = input.get(i0).copied().unwrap_or(0.0);
        let b = input.get(i1).copied().unwrap_or(a);
        out.push(a + (b - a) * t);
    }
    Ok(out)
}

async fn decode_via_ffmpeg(bytes: &[u8]) -> Result<Vec<f32>, AudioError> {
    let mut input = tempfile::Builder::new()
        .suffix(".bin")
        .tempfile()
        .map_err(|e| AudioError::Io(format!("temp input: {e}")))?;
    use std::io::Write;
    input
        .write_all(bytes)
        .map_err(|e| AudioError::Io(format!("temp write: {e}")))?;
    input
        .flush()
        .map_err(|e| AudioError::Io(format!("temp flush: {e}")))?;

    let output = tempfile::Builder::new()
        .suffix(".wav")
        .tempfile()
        .map_err(|e| AudioError::Io(format!("temp output: {e}")))?;
    let out_path = output.path().to_path_buf();

    let status = Command::new("ffmpeg")
        .args([
            "-y",
            "-i",
            input.path().to_str().unwrap_or(""),
            "-ac",
            "1",
            "-ar",
            "16000",
            "-f",
            "wav",
            out_path.to_str().unwrap_or(""),
        ])
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .status()
        .await
        .map_err(|e| {
            AudioError::Decode(format!(
                "ffmpeg not runnable ({e}); install ffmpeg or send WAV audio"
            ))
        })?;

    if !status.success() {
        return Err(AudioError::Decode(
            "ffmpeg failed to decode audio to 16kHz mono WAV".into(),
        ));
    }

    let wav_bytes = fs::read(&out_path)
        .await
        .map_err(|e| AudioError::Io(format!("read ffmpeg wav: {e}")))?;
    decode_wav_to_16k_mono(&wav_bytes)
}

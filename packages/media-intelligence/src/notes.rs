//! Notes generation: extractive TipTap template, optional OpenAI-compatible LLM.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use uuid::Uuid;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NotesSegment {
    pub cue_id: Uuid,
    pub start: f64,
    pub end: f64,
    pub text: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NotesRequest {
    pub transcription_id: Option<String>,
    pub segments: Vec<NotesSegment>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NotesResponse {
    pub title: String,
    pub body: Value,
}

fn format_cue_label(start: f64) -> String {
    let total = start.max(0.0).floor() as i64;
    let minutes = total / 60;
    let secs = total % 60;
    format!("{minutes}:{secs:02}")
}

fn text_node(text: &str) -> Value {
    json!({ "type": "text", "text": text })
}

fn paragraph(content: Vec<Value>) -> Value {
    json!({ "type": "paragraph", "content": content })
}

fn heading(level: u8, text: &str) -> Value {
    json!({
        "type": "heading",
        "attrs": { "level": level },
        "content": [text_node(text)]
    })
}

fn bullet_list(items: &[String]) -> Value {
    let content: Vec<Value> = items
        .iter()
        .map(|item| {
            json!({
                "type": "listItem",
                "content": [paragraph(vec![text_node(item)])]
            })
        })
        .collect();
    json!({ "type": "bulletList", "content": content })
}

fn first_cue_cite(segments: &[NotesSegment]) -> Vec<Value> {
    let Some(first) = segments.first() else {
        return vec![text_node("No transcript cues were available.")];
    };
    let cue_text = first.text.trim();
    let cue_text = if cue_text.is_empty() { "—" } else { cue_text };
    vec![
        text_node("Opening cue "),
        json!({
            "type": "timedCue",
            "attrs": {
                "cueId": first.cue_id.to_string(),
                "start": first.start,
                "end": first.end,
                "label": format_cue_label(first.start),
            }
        }),
        text_node(&format!(": {cue_text}")),
    ]
}

fn cue_texts(segments: &[NotesSegment]) -> Vec<&str> {
    segments
        .iter()
        .map(|s| s.text.trim())
        .filter(|t| !t.is_empty())
        .collect()
}

fn prose_from_segments(segments: &[NotesSegment]) -> String {
    cue_texts(segments).join(" ")
}

/// Split joined transcript into short paragraphs (~2–3 sentences each).
fn prose_paragraphs(prose: &str) -> Vec<String> {
    let trimmed = prose.trim();
    if trimmed.is_empty() {
        return vec![];
    }
    let sentences: Vec<&str> = trimmed
        .split_inclusive(['.', '!', '?'])
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .collect();
    if sentences.is_empty() {
        return vec![trimmed.to_string()];
    }
    let mut paragraphs = Vec::new();
    let mut chunk = String::new();
    for (i, sentence) in sentences.iter().enumerate() {
        if !chunk.is_empty() {
            chunk.push(' ');
        }
        chunk.push_str(sentence);
        if (i + 1) % 3 == 0 {
            paragraphs.push(std::mem::take(&mut chunk));
        }
    }
    if !chunk.is_empty() {
        paragraphs.push(chunk);
    }
    paragraphs
}

fn extractive_bullets(segments: &[NotesSegment], skip: usize, limit: usize) -> Vec<String> {
    cue_texts(segments)
        .into_iter()
        .filter(|t| t.len() >= 24)
        .skip(skip)
        .take(limit)
        .map(|t| t.to_string())
        .collect()
}

fn keyword_bullets(segments: &[NotesSegment], needles: &[&str], limit: usize) -> Vec<String> {
    cue_texts(segments)
        .into_iter()
        .filter(|t| {
            let lower = t.to_ascii_lowercase();
            needles.iter().any(|n| lower.contains(n))
        })
        .take(limit)
        .map(|t| t.to_string())
        .collect()
}

fn title_from_segments(segments: &[NotesSegment]) -> String {
    let Some(first) = cue_texts(segments).first().copied() else {
        return "Meeting notes".to_string();
    };
    let mut title: String = first.chars().take(72).collect();
    if first.chars().count() > 72 {
        title.push('…');
    }
    title
}

/// Build TipTap Notes without an LLM (dogfood / CI fallback).
/// User-facing only — no env / operator instructions in the body.
pub fn extractive_notes(segments: &[NotesSegment]) -> NotesResponse {
    let prose = prose_from_segments(segments);
    let paragraphs = prose_paragraphs(&prose);
    let key_points = extractive_bullets(segments, 0, 5);
    let takeaways = {
        let mut items = extractive_bullets(segments, 5, 3);
        if items.is_empty() {
            items = key_points.iter().take(2).cloned().collect();
        }
        items
    };
    let decisions = keyword_bullets(
        segments,
        &["decid", "agree", "we'll go", "we will go", "approved", "settled"],
        3,
    );
    let actions = keyword_bullets(
        segments,
        &["todo", "action", "next step", "follow up", "follow-up", "assign", "will ship", "need to"],
        3,
    );

    let mut content = Vec::new();
    if segments.first().is_some() {
        content.push(paragraph(first_cue_cite(segments)));
    }
    if paragraphs.is_empty() {
        content.push(paragraph(vec![text_node("No transcript cues were available.")]));
    } else {
        for para in &paragraphs {
            content.push(paragraph(vec![text_node(para)]));
        }
    }
    content.push(heading(2, "Key points"));
    content.push(bullet_list(&if key_points.is_empty() {
        vec!["No substantial cues to summarize.".to_string()]
    } else {
        key_points.clone()
    }));
    content.push(heading(2, "Takeaways"));
    content.push(bullet_list(&if takeaways.is_empty() {
        vec!["No additional takeaways beyond the summary.".to_string()]
    } else {
        takeaways
    }));
    content.push(heading(2, "Decisions"));
    content.push(bullet_list(&if decisions.is_empty() {
        vec!["None noted in the transcript.".to_string()]
    } else {
        decisions
    }));
    content.push(heading(2, "Actions"));
    content.push(bullet_list(&if actions.is_empty() {
        vec!["None noted in the transcript.".to_string()]
    } else {
        actions
    }));

    NotesResponse {
        title: title_from_segments(segments),
        body: json!({ "type": "doc", "content": content }),
    }
}

#[derive(Debug, Deserialize)]
struct LlmNotesJson {
    title: Option<String>,
    prose: Option<String>,
    #[serde(default)]
    key_points: Vec<String>,
    #[serde(default)]
    takeaways: Vec<String>,
    #[serde(default)]
    decisions: Vec<String>,
    #[serde(default)]
    actions: Vec<String>,
}

fn tip_tap_from_llm(segments: &[NotesSegment], parsed: LlmNotesJson) -> NotesResponse {
    let prose = parsed
        .prose
        .filter(|p| !p.trim().is_empty())
        .unwrap_or_else(|| prose_from_segments(segments));

    let or_dash = |items: Vec<String>| {
        if items.is_empty() {
            vec!["—".to_string()]
        } else {
            items
        }
    };

    let body = json!({
        "type": "doc",
        "content": [
            paragraph(first_cue_cite(segments)),
            paragraph(vec![text_node(&prose)]),
            heading(2, "Key points"),
            bullet_list(&or_dash(parsed.key_points)),
            heading(2, "Takeaways"),
            bullet_list(&or_dash(parsed.takeaways)),
            heading(2, "Decisions"),
            bullet_list(&or_dash(parsed.decisions)),
            heading(2, "Actions"),
            bullet_list(&or_dash(parsed.actions)),
        ]
    });

    NotesResponse {
        title: parsed
            .title
            .filter(|t| !t.trim().is_empty())
            .unwrap_or_else(|| "Meeting notes".to_string()),
        body,
    }
}

fn notes_llm_configured() -> bool {
    std::env::var("NOTES_LLM_BASE_URL")
        .ok()
        .is_some_and(|v| !v.trim().is_empty())
}

pub fn notes_llm_configured_for_health() -> bool {
    notes_llm_configured()
}

/// Generate Notes — LLM when configured, else extractive.
pub async fn generate_notes(req: &NotesRequest) -> Result<NotesResponse, String> {
    if !notes_llm_configured() {
        return Ok(extractive_notes(&req.segments));
    }
    match call_openai_compatible(&req.segments).await {
        Ok(parsed) => Ok(tip_tap_from_llm(&req.segments, parsed)),
        Err(err) => {
            tracing::warn!(error = %err, "notes LLM failed; falling back to extractive");
            Ok(extractive_notes(&req.segments))
        }
    }
}

async fn call_openai_compatible(segments: &[NotesSegment]) -> Result<LlmNotesJson, String> {
    let base = std::env::var("NOTES_LLM_BASE_URL")
        .map_err(|_| "NOTES_LLM_BASE_URL unset".to_string())?;
    let base = base.trim().trim_end_matches('/');
    let model = std::env::var("NOTES_LLM_MODEL").unwrap_or_else(|_| "gpt-4o-mini".to_string());
    let api_key = std::env::var("NOTES_LLM_API_KEY").unwrap_or_default();

    let transcript = segments
        .iter()
        .map(|s| format!("[{:.1}-{:.1}] {}", s.start, s.end, s.text.trim()))
        .collect::<Vec<_>>()
        .join("\n");

    let system = r#"You write meeting notes from a transcript. Reply with ONLY JSON:
{"title":"...","prose":"1-3 short paragraphs","key_points":["..."],"takeaways":["..."],"decisions":["..."],"actions":["..."]}
Use empty arrays when unknown. No markdown fences."#;

    let mut req = reqwest::Client::new()
        .post(format!("{base}/chat/completions"))
        .header("Content-Type", "application/json")
        .json(&json!({
            "model": model,
            "temperature": 0.2,
            "messages": [
                { "role": "system", "content": system },
                { "role": "user", "content": format!("Transcript:\n{transcript}") }
            ]
        }));

    if !api_key.trim().is_empty() {
        req = req.bearer_auth(api_key.trim());
    }

    let response = req
        .send()
        .await
        .map_err(|e| format!("notes LLM request failed: {e}"))?;
    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        return Err(format!("notes LLM HTTP {status}: {body}"));
    }

    let payload: Value = response
        .json()
        .await
        .map_err(|e| format!("notes LLM JSON: {e}"))?;
    let content = payload
        .pointer("/choices/0/message/content")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "notes LLM missing choices[0].message.content".to_string())?;

    let cleaned = content
        .trim()
        .trim_start_matches("```json")
        .trim_start_matches("```")
        .trim_end_matches("```")
        .trim();

    serde_json::from_str(cleaned).map_err(|e| format!("notes LLM parse: {e}; body={cleaned}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn extractive_includes_sections_without_operator_copy() {
        let segments = vec![NotesSegment {
            cue_id: Uuid::nil(),
            start: 0.0,
            end: 2.0,
            text: "We should ship the empty auto-end grace this week.".into(),
        }];
        let notes = extractive_notes(&segments);
        assert!(notes.title.contains("ship the empty auto-end"));
        let body = notes.body.to_string();
        assert!(!body.contains("NOTES_LLM_BASE_URL"));
        assert!(!body.contains("Extractive notes"));
        assert!(body.contains("Key points"));
        assert!(body.contains("Takeaways"));
    }
}

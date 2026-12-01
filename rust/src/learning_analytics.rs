//! Rust-owned aggregation for PRINCIPIA learning analytics.
use serde_json::{json, Value};
use std::collections::{BTreeMap, BTreeSet};

const MAX_ROWS: usize = 10_000;
const MAX_TOTAL: u64 = 1_000_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AnalyticsError {
    InvalidInput,
    TooManyRows,
    InvalidAttempt,
    InvalidSession,
    InvalidTask,
}

fn rows<'a>(input: &'a Value, key: &str) -> Result<&'a Vec<Value>, AnalyticsError> {
    let value = input.get(key).and_then(Value::as_array).ok_or(AnalyticsError::InvalidInput)?;
    if value.len() > MAX_ROWS { return Err(AnalyticsError::TooManyRows); }
    Ok(value)
}

fn number(row: &Value, key: &str) -> Option<u64> {
    row.get(key).and_then(Value::as_u64)
}

fn topic(row: &Value) -> Result<String, AnalyticsError> {
    let explicit = row.get("topic").and_then(Value::as_str).unwrap_or("");
    let source = if explicit.is_empty() {
        row.get("path").and_then(Value::as_str).unwrap_or("")
    } else { explicit };
    let source = if source.is_empty() {
        let body = row.get("body").and_then(Value::as_str).unwrap_or("");
        body.lines().find_map(|line| line.trim().strip_prefix("Nguồn:").map(str::trim)).unwrap_or("")
    } else { source };
    let first = source.split(&['›', '/', '>'][..]).next().unwrap_or("").trim();
    let normalized = if first.is_empty() { "Chưa phân loại" } else { first };
    if normalized.len() > 128 { return Err(AnalyticsError::InvalidInput); }
    Ok(normalized.to_owned())
}

/// Validate canonical ISO calendar dates without adding a date dependency.
fn valid_date(value: &str) -> bool {
    let bytes = value.as_bytes();
    if bytes.len() != 10
        || bytes[4] != b'-'
        || bytes[7] != b'-'
        || bytes[..4].iter().any(|byte| !byte.is_ascii_digit())
        || bytes[5..7].iter().any(|byte| !byte.is_ascii_digit())
        || bytes[8..10].iter().any(|byte| !byte.is_ascii_digit())
    {
        return false;
    }
    let year = u32::from(bytes[0] - b'0') * 1000
        + u32::from(bytes[1] - b'0') * 100
        + u32::from(bytes[2] - b'0') * 10
        + u32::from(bytes[3] - b'0');
    let month = u32::from(bytes[5] - b'0') * 10 + u32::from(bytes[6] - b'0');
    let day = u32::from(bytes[8] - b'0') * 10 + u32::from(bytes[9] - b'0');
    if year == 0 || month == 0 || month > 12 || day == 0 {
        return false;
    }
    let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
    let days = match month {
        2 => if leap { 29 } else { 28 },
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    };
    day <= days
}

/// Summarize already date-filtered attempts, sessions, errors and plan tasks.
pub fn summarize(input: &Value) -> Result<Value, AnalyticsError> {
    let attempts = rows(input, "attempts")?;
    let sessions = rows(input, "focusSessions")?;
    let errors = rows(input, "errors")?;
    let tasks = rows(input, "tasks")?;
    let today = input.get("today").and_then(Value::as_str).ok_or(AnalyticsError::InvalidInput)?;
    if !valid_date(today) { return Err(AnalyticsError::InvalidInput); }

    let mut total = 0u64;
    let mut correct = 0u64;
    for attempt in attempts {
        let count = number(attempt, "total").ok_or(AnalyticsError::InvalidAttempt)?;
        let score = number(attempt, "score").ok_or(AnalyticsError::InvalidAttempt)?;
        if count == 0 || count > MAX_TOTAL || score > count { return Err(AnalyticsError::InvalidAttempt); }
        total = total.checked_add(count).ok_or(AnalyticsError::InvalidAttempt)?;
        correct = correct.checked_add(score).ok_or(AnalyticsError::InvalidAttempt)?;
    }
    let accuracy = if total == 0 { 0 } else { ((correct as f64 / total as f64) * 100.0).round() as u32 };

    let mut focus_seconds = 0u64;
    let mut active_days = BTreeSet::new();
    for session in sessions {
        let seconds = number(session, "seconds").ok_or(AnalyticsError::InvalidSession)?;
        let date = session.get("date").and_then(Value::as_str).ok_or(AnalyticsError::InvalidSession)?;
        if seconds == 0 || seconds > 86_400 || !valid_date(date) { return Err(AnalyticsError::InvalidSession); }
        focus_seconds = focus_seconds.checked_add(seconds).ok_or(AnalyticsError::InvalidSession)?;
        active_days.insert(date);
    }

    let mut topics = BTreeMap::<String, u32>::new();
    for error in errors {
        let name = topic(error)?;
        let count = topics.entry(name).or_default();
        *count = count.checked_add(1).ok_or(AnalyticsError::InvalidInput)?;
    }
    let mut weak: Vec<(String, u32)> = topics.into_iter().collect();
    weak.sort_by(|left, right| right.1.cmp(&left.1).then_with(|| left.0.cmp(&right.0)));
    weak.truncate(5);

    let mut open_tasks = 0u32;
    let mut overdue = 0u32;
    for task in tasks {
        let done = task.get("done").and_then(Value::as_bool).ok_or(AnalyticsError::InvalidTask)?;
        if !done {
            open_tasks += 1;
            if let Some(due_value) = task.get("due") {
                let due = due_value.as_str().ok_or(AnalyticsError::InvalidTask)?;
                if !due.is_empty() {
                    if !valid_date(due) { return Err(AnalyticsError::InvalidTask); }
                    if due < today { overdue += 1; }
                }
            }
        }
    }

    let mut recommendations: Vec<String> = Vec::new();
    if attempts.is_empty() {
        recommendations.push("Làm một bài luyện ngắn để PRINCIPIA có dữ liệu đánh giá tiến bộ.".to_owned());
    } else if accuracy < 60 {
        recommendations.push("Ôn lại kiến thức nền và giải chậm từng bước trước khi tăng độ khó.".to_owned());
    } else if accuracy < 85 {
        recommendations.push("Tập trung sửa lỗi sai, sau đó làm lại câu tương tự để củng cố.".to_owned());
    } else {
        recommendations.push("Độ chính xác đang tốt; thử một bộ câu hỏi khó hơn để kiểm tra chiều sâu hiểu bài.".to_owned());
    }
    if let Some((name, _)) = weak.first() {
        recommendations.push(format!("Ưu tiên ôn {name} vì đây là chủ đề xuất hiện nhiều nhất trong lỗi sai tuần này."));
    }
    if focus_seconds < 3_600 {
        recommendations.push("Thử chia việc học thành các phiên tập trung 15–25 phút.".to_owned());
    }
    if overdue > 0 {
        recommendations.push(format!("Xử lý hoặc dời {overdue} nhiệm vụ học tập đã quá hạn."));
    }

    Ok(json!({
        "attempts": attempts.len(), "questions": total, "correct": correct, "accuracy": accuracy,
        "focusSeconds": focus_seconds, "focusSessions": sessions.len(), "focusDays": active_days.len(),
        "openTasks": open_tasks, "overdue": overdue,
        "weakTopics": weak.iter().map(|(name,count)| json!({"topic":name,"count":count})).collect::<Vec<_>>(),
        "recommendations": recommendations
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn aggregates_attempts_focus_errors_and_tasks() {
        let input = json!({
            "today":"2026-11-26",
            "attempts":[{"total":10,"score":8},{"total":5,"score":4}],
            "focusSessions":[{"seconds":1800,"date":"2026-11-25"},{"seconds":900,"date":"2026-11-25"}],
            "errors":[{"path":"Cơ học › Động lực học"},{"path":"Cơ học / Lực"},{"path":"Điện học"}],
            "tasks":[{"done":false,"due":"2026-11-25"},{"done":false,"due":"2026-11-26"},{"done":true,"due":"2026-11-20"}]
        });
        let result = summarize(&input).unwrap();
        assert_eq!(result["accuracy"], 80);
        assert_eq!(result["focusSeconds"], 2700);
        assert_eq!(result["focusDays"], 1);
        assert_eq!(result["overdue"], 1);
        assert_eq!(result["weakTopics"][0]["topic"], "Cơ học");
        assert_eq!(result["weakTopics"][0]["count"], 2);
    }

    #[test]
    fn rejects_invalid_scores_and_oversized_collections() {
        assert_eq!(summarize(&json!({"today":"2026-11-26","attempts":[{"total":2,"score":3}],"focusSessions":[],"errors":[],"tasks":[]})), Err(AnalyticsError::InvalidAttempt));
        let many = vec![json!({"total":1,"score":1}); MAX_ROWS + 1];
        assert_eq!(summarize(&json!({"today":"2026-11-26","attempts":many,"focusSessions":[],"errors":[],"tasks":[]})), Err(AnalyticsError::TooManyRows));
    }
    #[test]
    fn validates_iso_calendar_dates_and_leap_years() {
        assert!(valid_date("2024-02-29"));
        assert!(valid_date("2000-02-29"));
        assert!(valid_date("2026-12-01"));
        assert!(!valid_date("1900-02-29"));
        assert!(!valid_date("2026-02-29"));
        assert!(!valid_date("2026-04-31"));
        assert!(!valid_date("2026-13-01"));
        assert!(!valid_date("2026-00-10"));
        assert!(!valid_date("2026-1-01"));
        assert!(!valid_date("0000-01-01"));
    }

    #[test]
    fn rejects_invalid_today_session_and_task_dates() {
        assert_eq!(
            summarize(&json!({"today":"2026-02-30","attempts":[],"focusSessions":[],"errors":[],"tasks":[]})),
            Err(AnalyticsError::InvalidInput)
        );
        assert_eq!(
            summarize(&json!({"today":"2026-12-01","attempts":[],"focusSessions":[{"seconds":60,"date":"2026-02-30"}],"errors":[],"tasks":[]})),
            Err(AnalyticsError::InvalidSession)
        );
        assert_eq!(
            summarize(&json!({"today":"2026-12-01","attempts":[],"focusSessions":[],"errors":[],"tasks":[{"done":false,"due":"2026-02-30"}]})),
            Err(AnalyticsError::InvalidTask)
        );
        assert_eq!(
            summarize(&json!({"today":"2026-12-01","attempts":[],"focusSessions":[],"errors":[],"tasks":[{"done":false,"due":42}]})),
            Err(AnalyticsError::InvalidTask)
        );
    }


}

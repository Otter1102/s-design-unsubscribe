import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const SPREADSHEET_ID = "1F6LxZ8XOBvKHQEwjgRYbWdib1Sf229A1igu0qmc94ZY";
const BLOCKLIST_SHEET = "ブロックリスト";

function getAuth() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not set");

  const creds = JSON.parse(raw);
  return new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    // バリデーション
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "メールアドレスが無効です" }, { status: 400 });
    }

    const normalized = email.trim().toLowerCase();

    const auth = getAuth();
    const sheets = google.sheets({ version: "v4", auth });

    // ①「ブロックリスト」シートの既存データを確認（重複チェック）
    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${BLOCKLIST_SHEET}!A:A`,
    });

    const rows = existing.data.values ?? [];
    const already = rows.some(
      (r) => r[0]?.toString().trim().toLowerCase() === normalized
    );

    if (already) {
      return NextResponse.json({ ok: true, already: true });
    }

    // ② 末尾に追記
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${BLOCKLIST_SHEET}!A:A`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [[normalized]] },
    });

    return NextResponse.json({ ok: true, already: false });
  } catch (err: unknown) {
    console.error("[unsubscribe] error:", err);
    return NextResponse.json({ error: "サーバーエラーが発生しました。しばらく後にお試しください。" }, { status: 500 });
  }
}

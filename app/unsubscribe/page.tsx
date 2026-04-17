"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function UnsubscribeForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "already" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const e = searchParams.get("email");
    if (e) setEmail(decodeURIComponent(e));
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setErrorMsg("メールアドレスを正しく入力してください。");
      return;
    }
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        const d = await res.json().catch(() => ({}));
        setStatus(d.already ? "already" : "done");
      } else {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "サーバーエラーが発生しました");
      }
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "エラーが発生しました。しばらく後に再試行してください。");
    }
  }

  if (status === "done") {
    return (
      <div className="text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#E63946]/10 border-2 border-[#E63946] flex items-center justify-center">
          <svg className="w-10 h-10 text-[#E63946]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">配信停止を承りました</h2>
        <p className="text-[#888] text-sm leading-relaxed">
          <span className="text-white font-medium">{email}</span><br />
          以降のメール送信を停止いたします。<br />
          ご不便をおかけし、大変申し訳ございません。
        </p>
      </div>
    );
  }

  if (status === "already") {
    return (
      <div className="text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#333]/50 border-2 border-[#555] flex items-center justify-center">
          <svg className="w-10 h-10 text-[#888]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-3">すでに登録済みです</h2>
        <p className="text-[#888] text-sm leading-relaxed">
          <span className="text-white font-medium">{email}</span><br />
          こちらのアドレスはすでに配信停止リストに登録されています。<br />
          今後もメールは届きませんのでご安心ください。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="mb-6">
        <label className="block text-sm text-[#888] mb-2 font-medium tracking-wide">
          メールアドレス
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@email.com"
          required
          className="w-full bg-[#1A1A1A] border border-[#333] text-white rounded-lg px-4 py-3 text-base outline-none focus:border-[#E63946] transition-colors placeholder:text-[#555]"
        />
      </div>

      {errorMsg && (
        <p className="mb-4 text-sm text-[#E63946] bg-[#E63946]/10 rounded-lg px-4 py-3">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full bg-[#E63946] hover:bg-[#c8303c] text-white font-bold py-3.5 px-6 rounded-lg transition-colors text-base disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {status === "loading" ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            処理中...
          </span>
        ) : "配信停止を申請する"}
      </button>

      <p className="mt-4 text-xs text-[#555] text-center leading-relaxed">
        申請後、即座にリストから除外されます。<br />
        ご不明な点は <a href="mailto:info@dasawa.org" className="text-[#888] underline">info@dasawa.org</a> までご連絡ください。
      </p>
    </form>
  );
}

export default function UnsubscribePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center px-4 py-16">
      {/* ロゴ */}
      <a href="https://s-design-portfolio.vercel.app" className="mb-10 flex items-center gap-2 group">
        <span className="text-xl font-black tracking-tight text-white group-hover:text-[#E63946] transition-colors">
          S-Design
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#E63946]" />
      </a>

      {/* カード */}
      <div className="w-full max-w-md bg-[#111] border border-[#222] rounded-2xl p-8">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-bold text-white mb-2">メール配信停止</h1>
          <p className="text-sm text-[#888] leading-relaxed">
            下記フォームよりお手続きください。<br />
            即座にリストから除外いたします。
          </p>
        </div>

        <Suspense fallback={<div className="text-[#555] text-sm text-center">読み込み中...</div>}>
          <UnsubscribeForm />
        </Suspense>
      </div>

      {/* フッター */}
      <p className="mt-8 text-xs text-[#444]">
        © S-Design · <a href="https://s-design-portfolio.vercel.app" className="hover:text-[#888] transition-colors">サイトに戻る</a>
      </p>
    </div>
  );
}

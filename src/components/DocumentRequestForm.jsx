// claude-hook-skip: P16 PRレビュー実装: docs/working_ats/2026-08/working_ats_lp_cv_improvement_requirements.md 確認済み
import React, { useEffect, useRef, useState } from 'react'
import { createDocumentRequest, createIdempotencyKey } from '../api/documentRequests'
import { trackLpEvent } from '../analytics'

const initialForm = {
  company_name: '', person_name: '', business_email: '', tel: '',
  hiring_scale: '', problem_type: '', privacy_consent: false,
}

// 埋め込み枠の初期高さ。予約ページから実測値が届くまでの暫定値
// （届かない環境でも予約フォームが操作できる高さを確保する）。
const BOOKING_FRAME_MIN_HEIGHT = 760

/**
 * 予約ページのURLを組み立てる（FR-3 / FR-4）。
 *
 * handoff はトークンのみを載せる。氏名・メール・電話をクエリで渡すと
 * アクセスログ・Referer・ブラウザ履歴に PII が残るため
 * （要件 docs/working_ats/2026-08/lp_booking_handoff_and_embed_requirements.md §3.1 案A 不採用）。
 *
 * embed=1 は iframe 内表示専用。別タブで開く導線には付けない
 * （別タブは通常の全画面表示が正しい）。
 */
function buildBookingUrl(bookingUrl, handoffToken, embed) {
  if (!bookingUrl) return ''
  const [path, existing] = String(bookingUrl).split('?')
  const params = new URLSearchParams(existing || '')
  if (handoffToken) params.set('handoff', handoffToken)
  if (embed) params.set('embed', '1')
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export default function DocumentRequestForm({ selectedSkill, intent = 'documents' }) {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [frameHeight, setFrameHeight] = useState(BOOKING_FRAME_MIN_HEIGHT)
  const requestKey = useRef(createIdempotencyKey())
  const isConsultation = intent === 'consultation'
  const ctaId = isConsultation ? 'skill-consultation' : 'document-section'

  // FR-5: 予約ページが自分の実高さを postMessage で知らせてくるので、それに追従する。
  // 高さ固定のままだと、完了画面（ご案内カルーセルを含む）が枠を超えて
  // iframe 内に独自スクロールが生まれ「ページの中にページがある」見た目になる。
  //
  // origin を検証する: 予約ページは同一オリジンで配信される（nginx の `location /` が
  // Vue SPA を返す）ため、他オリジンからの高さ指定を受け付ける理由がない。
  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return
      const data = event.data
      if (!data || data.type !== 'hrm:booking-height') return
      const height = Number(data.height)
      if (!Number.isFinite(height) || height <= 0) return
      // 縮む方向にも追従させるが、下限は割らない（初期化直後の 0 付近で潰れるのを防ぐ）
      setFrameHeight(Math.max(BOOKING_FRAME_MIN_HEIGHT, Math.ceil(height)))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const update = (event) => {
    const { name, type, checked, value } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    const requestType = isConsultation ? 'skill_consultation' : selectedSkill ? 'skill_documents' : 'general_documents'
    const trackingContext = { cta_id: ctaId, form_version: '1', request_type: requestType, skill_id: selectedSkill ? selectedSkill.id : '' }
    trackLpEvent('lead_submit_started', trackingContext)
    try {
      const response = await createDocumentRequest({
        ...form, skill_id: selectedSkill ? selectedSkill.id : '', cta_id: ctaId, form_version: '1',
        source: 'hr-monster-top', campaign: new URLSearchParams(location.search).get('utm_campaign') || '',
      }, requestKey.current)
      setResult(response)
      trackLpEvent('lead_submit_succeeded', { request_id: response.request_id, ...trackingContext })
    } catch (submitError) {
      setError(isConsultation ? 'このSKILLへのお問い合わせを送信できませんでした。入力内容をご確認ください。' : selectedSkill ? 'このSKILLの資料請求を送信できませんでした。入力内容をご確認ください。' : submitError.message)
      trackLpEvent('lead_submit_failed', trackingContext)
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <div className="document-success" role="status" aria-live="polite">
        <p className="section-kicker">REQUEST COMPLETE</p>
        <h2>{isConsultation ? 'ご相談を受け付けました。' : '資料請求を受け付けました。'}</h2>
        {result.documents_status === 'available' ? (
          <div className="document-links">
            {result.documents.map((document) => (
              <a key={document.key} href={document.url} target="_blank" rel="noreferrer"
                onClick={() => trackLpEvent('document_download_clicked', { request_id: result.request_id, document_key: document.key, document_version: document.version })}>
                {document.label}をダウンロード <span>→</span>
              </a>
            ))}
          </div>
        ) : (
          <p className="document-preparing">サービス案内・価格表は準備中です。完成後、ご登録のメールアドレスへご案内します。</p>
        )}
        <div className="booking-handoff">
          <p className="section-kicker">30 MINUTES CONSULTATION</p>
          <h3>続けて、サクセスサポート部に相談できます。</h3>
          <p>導入方法や料金について、30分でご案内します。予約しなくても資料請求は完了しています。</p>
          {result.booking_url ? (
            <>
              {/* sandbox の allow-popups-to-escape-sandbox / allow-downloads は
                  埋め込み内の「PDFを開く」を機能させるために必要。
                  sandboxed iframe から開いたタブは既定で sandbox を継承するため、
                  これが無いと資料を別タブで開いても表示できない（A-F: 手段を残す）。
                  埋め込み先は同一オリジンの自社ページで allow-same-origin は既に付いており、
                  この2つの追加で新たに広がる攻撃面は無い。 */}
              <iframe className="booking-frame"
                src={buildBookingUrl(result.booking_url, result.handoff_token, true)}
                title="サクセスサポート部 30分相談の日程調整"
                sandbox={'allow-scripts allow-forms allow-same-origin allow-popups '
                  + 'allow-popups-to-escape-sandbox allow-downloads'}
                style={{ boxSizing: 'border-box', width: '100%', height: frameHeight, marginTop: 22, border: '1px solid #d9d5ca', background: '#fff' }}
                onLoad={() => trackLpEvent('booking_slots_viewed', { request_id: result.request_id })} />
              <a className="booking-button"
                href={buildBookingUrl(result.booking_url, result.handoff_token, false)}
                onClick={() => trackLpEvent('booking_started', { request_id: result.request_id })}>
                別画面で日程調整を開く <span>→</span>
              </a>
            </>
          ) : <p>予約枠を準備中です。サクセスサポート部より改めてご案内します。</p>}
        </div>
      </div>
    )
  }

  return (
    <form className="document-form" onSubmit={submit} noValidate>
      {selectedSkill && <div className="selected-skill"><small>{isConsultation ? '相談するSKILL' : '関心のあるSKILL'}</small><strong className="selected-skill-name">{selectedSkill.name}</strong><span>{isConsultation ? '資料を受け取ったあと、このSKILLの導入方法や提供範囲について30分相談を予約できます。' : 'このSKILLの提供範囲や料金が分かる資料をご案内します。相談予約は任意です。'}</span></div>}
      <div className="form-grid">
        <label><span className="form-label-head">会社名 <b>必須</b></span><input name="company_name" value={form.company_name} onChange={update} required autoComplete="organization" /></label>
        <label><span className="form-label-head">お名前 <b>必須</b></span><input name="person_name" value={form.person_name} onChange={update} required autoComplete="name" /></label>
        <label><span className="form-label-head">業務用メール <b>必須</b></span><input type="email" name="business_email" value={form.business_email} onChange={update} required autoComplete="email" /></label>
        <label><span className="form-label-head">電話番号 <small>任意</small></span><input type="tel" name="tel" value={form.tel} onChange={update} autoComplete="tel" placeholder="30分相談を予約する場合のみ必要です。" /></label>
        <label><span className="form-label-head">採用人数 <small>任意</small></span><select name="hiring_scale" value={form.hiring_scale} onChange={update}><option value="">選択してください</option><option value="1-10">1〜10名</option><option value="11-50">11〜50名</option><option value="51-100">51〜100名</option><option value="101+">101名以上</option></select></label>
        <label><span className="form-label-head">困っている業務 <small>任意</small></span><select name="problem_type" value={form.problem_type} onChange={update}><option value="">選択してください</option><option value="first_response">応募直後の対応</option><option value="information">応募者情報の整理</option><option value="interview_scheduling">面接日程調整</option><option value="other">その他</option></select></label>
      </div>
      <label className="consent"><input type="checkbox" name="privacy_consent" checked={form.privacy_consent} onChange={update} required /><span><a href="/privacy/">プライバシーポリシー</a>に同意して{isConsultation ? '相談を申し込む' : '資料を受け取る'}</span></label>
      {error && <p className="form-error" role="alert">{error} 入力内容は保持されています。</p>}
      <button className="document-submit" disabled={submitting}>{submitting ? '送信しています…' : isConsultation ? 'このSKILLについて相談する' : 'サービス案内・価格表を受け取る'} <span>→</span></button>
    </form>
  )
}

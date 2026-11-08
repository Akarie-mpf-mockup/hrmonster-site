export const APPLICANT_STATUS_FLOW = [
  'received',
  'registered',
  'contacted',
  'answered',
  'routed',
  'booked',
  'reminded',
  'handed_off',
]

export const EXPERIENCE_CTA = {
  label: '14日間無料で試す',
  href: '/create_client',
}

export const SCENES = [
  {
    id: 'arrival',
    index: 1,
    status: 'registered',
    eyebrow: '00:02 / APPLICATION RECEIVED',
    title: '応募が届く',
    description: '求人媒体や自社サイトから届いた応募をひとつに集め、求人と応募者をすぐに紐づけます。',
    metric: { value: '12件', label: '新着応募を自動で受付' },
    accent: '#f49478',
    job: '応募を検知しています',
  },
  {
    id: 'contact',
    index: 2,
    status: 'contacted',
    eyebrow: '00:02 / FIRST CONTACT',
    title: '0秒で初回対応',
    description: '応募が来た瞬間に、メールやSMSで受付と次の案内を送信。夜間や休日でも機会を逃しません。',
    metric: { value: '24/365', label: '休まず初回連絡' },
    accent: '#ffc56d',
    job: '初回メッセージを送信中',
  },
  {
    id: 'conversation',
    index: 3,
    status: 'answered',
    eyebrow: '00:07 / CONVERSATION',
    title: '会話して、情報を集める',
    description: '希望勤務地、資格、働き方、面接希望。応募者との会話を、採用で使える情報へ整理します。',
    metric: { value: '4項目', label: '回答を構造化' },
    accent: '#b8d87b',
    job: '応募者の回答を整理中',
  },
  {
    id: 'routing',
    index: 4,
    status: 'routed',
    eyebrow: '00:08 / RULE BASED ROUTING',
    title: 'ルールに沿って、次へ進める',
    description: '企業が設定した条件に沿って、担当者、求人、次の案内を振り分けます。採用判断は人に残します。',
    metric: { value: '3分岐', label: '設定どおりに処理' },
    accent: '#77d5bf',
    job: '次のアクションを判定中',
  },
  {
    id: 'booking',
    index: 5,
    status: 'booked',
    eyebrow: '00:12 / INTERVIEW BOOKING',
    title: '面接日程を決める',
    description: '応募者と面接官の空きを照合し、候補提示、仮押さえ、確定まで。往復のやりとりを減らします。',
    metric: { value: '16:00', label: '面接日時を確定' },
    accent: '#6db9da',
    job: 'カレンダーを照合中',
  },
  {
    id: 'followup',
    index: 6,
    status: 'reminded',
    eyebrow: '08:00 / FOLLOW UP',
    title: '忘れず、追いかける',
    description: '未回答のフォローや面接前のリマインドも、決めたタイミングで実行。送って終わりにしません。',
    metric: { value: '6件', label: '面接リマインド完了' },
    accent: '#9aa8f1',
    job: '面接予定をフォロー中',
  },
  {
    id: 'handoff',
    index: 7,
    status: 'handed_off',
    eyebrow: '09:00 / HUMAN HANDOFF',
    title: '人にしかできない仕事を、人へ',
    description: '朝には、定型業務が整理済み。採用担当者は、判断と対話が必要な応募者に集中できます。',
    metric: { value: '42時間', label: '月間削減の試算' },
    accent: '#f49478',
    job: '要確認だけを引き継ぎます',
  },
]

export function getAdjacentSceneIndex(current, delta) {
  return Math.min(SCENES.length - 1, Math.max(0, current + delta))
}

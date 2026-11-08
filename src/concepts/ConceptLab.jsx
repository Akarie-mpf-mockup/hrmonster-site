import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import DocumentRequestForm from '../components/DocumentRequestForm'
import {
  startLpExitTracking,
  trackCtaClick,
  trackLpEvent,
  trackLpView,
  trackSceneReached,
} from '../analytics'
import EvolvingCharacter from './EvolvingCharacter'

const GrowthCanvas = lazy(() => import('./GrowthCanvas'))
const MONSTER_IMAGE = `${import.meta.env.BASE_URL}babym_on_robottte.png`
const RESPONSE_TIMING_SKILL_IMAGE = `${import.meta.env.BASE_URL}skill-response-timing.png`
const EVOLUTION_LEVEL_X_IMAGE = `${import.meta.env.BASE_URL}evolution-level-x.webp`
const NEXT_SILHOUETTE_IMAGE = `${import.meta.env.BASE_URL}character-next-silhouette.webp`
const CONTAINED_MONSTER_IMAGE = `${import.meta.env.BASE_URL}monster-contained.png`
const KINOSHITA_CASE_IMAGE = `${import.meta.env.BASE_URL}case-kinoshita.png`
const MEDICAL_CARE_CASE_IMAGE = `${import.meta.env.BASE_URL}case-medical-care-service.png`

const outcomeSkills = [
  { id: 'skill-01', no: '01', name: '応募が来たら、面接まで進む', status: 'OUTCOME SKILL', image: `${import.meta.env.BASE_URL}outcome-skill-01.webp`, imageAlt: '応募者情報と面接カレンダーを確認しながら採用を進めるHRモンスター', description: 'HRモンスターが応募後のやり取りを進め、会うべき人を面接までつなぎます。', journeyScenes: ['応募が来る', '条件がそろう', '面接が決まる'], availableCapabilities: ['すぐ連絡する', '必要なことを聞く', '会う人を見極める', '返事がなければ追いかける', '面接を調整する', 'リマインドする'], evolution: 'つながりやすい時間を覚える', humanDecision: '採用可否や例外対応など、候補者を理解して決める仕事は人に残します。' },
  { id: 'skill-02', no: '02', name: '面接したら、採用まで進む', status: 'OUTCOME SKILL', image: `${import.meta.env.BASE_URL}outcome-skill-02.webp`, imageAlt: '面接評価を整理して採用の合意まで進めるHRモンスター', description: '面接でわかったことを残し、次の選考と結果連絡を止めずに進めます。', journeyScenes: ['面接が終わる', '評価がそろう', '結果が届く'], availableCapabilities: ['面接でわかったことを残す', '次に進める人を整理する', '結果をすぐ伝える', '次の選考を案内する', '連絡が止まった人への一通を用意する'], configurableCapabilities: ['決めたタイミングでフォローする'], configurationNote: '採用フローの連絡内容・間隔・停止条件を設定して利用します。面接完了からの自動開始は個別確認が必要です。', futureCapabilities: ['面接官の評価を一か所にまとめる', '採用判断に必要な情報をそろえる'], humanDecision: '面接評価と採否の決定は人が行います。HRモンスターは、記録・連絡・次の行動を支えます。' },
  { id: 'skill-03', no: '03', name: '内定したら、入社まで進む', status: 'OUTCOME SKILL', image: `${import.meta.env.BASE_URL}outcome-skill-03.webp`, imageAlt: '内定通知を届けて候補者の入社まで案内するHRモンスター', description: '内定後の意思確認、ファイル受領、定期連絡を進め、入社準備を止めません。', journeyScenes: ['内定を伝える', '必要なものがそろう', '入社日を迎える'], availableCapabilities: ['入社に必要なファイルを受け取る', '返事がなければ定期的に連絡する'], configurableCapabilities: ['内定の意思を確認する', '入社に必要なことを聞く', '入社日の確定まで進み具合を分ける'], configurationNote: '確認内容、必要ファイル、連絡間隔、採用フローの区分を会社ごとに設定して利用します。', futureCapabilities: ['入社予定日と承諾状態を一か所で確認する', '不足している入社書類を見つける', '入社確認の日時と方法を残す'], humanDecision: '条件の最終調整、例外対応、入社可否に関わる判断は人が行います。' },
  { id: 'skill-04', no: '04', name: '一度出会ったら、次の採用につながる', status: 'OUTCOME SKILL', image: `${import.meta.env.BASE_URL}outcome-skill-04.webp`, imageAlt: '過去に出会った候補者とのつながりを次の採用機会へ結ぶHRモンスター', description: '一度出会った人を忘れず、条件に合う次の採用機会へつなぎます。', journeyScenes: ['出会いを残す', '条件で見つける', '次の機会を届ける'], availableCapabilities: ['候補者を条件でまとめる', '次の機会に連絡する', '同じ人への重複連絡を防ぐ', '連絡前に対象人数を確認する', '過去のやり取りを振り返る'], futureCapabilities: ['再応募を過去の出会いにつなぐ', '新しい求人に合う人を見つける', '長い関係を一つの画面で確認する'], humanDecision: '誰に、どの求人を、どのタイミングで提案するかという最終判断は人に残します。' },
]

const concepts = [
  {
    id: 'shift',
    tab: '01 採用OS',
    eyebrow: 'RECRUITING OPERATING SYSTEM / ONLINE',
    title: <>採用を、<em>再起動する。</em></>,
    lead: 'バラバラだった応募、会話、予定を、一つの採用OSへ。HRモンスターが画面の裏側で仕事をつなぎ、採用を止めません。',
    badge: '採用OS 稼働中',
    stat: ['24 / 365', 'SYSTEM ONLINE'],
    note: 'ガラケーからスマホへの非連続な進化を、採用OSの起動として表現する案。',
  },
  {
    id: 'skills',
    tab: '02 スキルツリー',
    eyebrow: 'THE WORKING ATS THAT GROWS WITH YOU',
    title: <>一緒にいた時間の分だけ、<em>あなたの採用に詳しくなる。</em></>,
    lead: '応募者と話したこと、反応があった時間、面接まで進んだ流れ。一緒に働いた時間の分だけ、HRモンスターはあなたの採用に詳しくなる。',
    badge: '採用を進めるSKILL',
    note: '推奨案。「はたらくATS」を主語に、実画面の仕事とスキル獲得を一つの体験として見せる。',
  },
  {
    id: 'inside',
    tab: '03 生きている画面',
    eyebrow: 'THE LIVING RECRUITING WORKSPACE',
    title: <>画面の中で、<em>採用が動き出す。</em></>,
    lead: '応募者カードを開かなくても、初回連絡、回答回収、日程調整が進む。使い慣れた応募者管理画面に、働く力を与える案です。',
    badge: '3名の採用が進行中',
    stat: ['0 TASKS', '手作業待ち'],
    note: '実製品への近さを保ちながら、管理画面が自ら動く驚きを表現する案。',
  },
]

const people = [
  ['田中 美咲', '介護職 / 横浜', '面接確定', '8/12 16:00'],
  ['佐藤 健太', '看護師 / 川崎', '回答を整理中', '資格確認済'],
  ['鈴木 アンナ', '生活相談員 / 東京', '日程を照合中', '候補 3件'],
]

const customerCases = [
  { company: '木下グループ', category: '介護事業の採用', image: KINOSHITA_CASE_IMAGE, imageAlt: '木下グループの導入事例インタビュー参加者', title: <>面接調整を、<br/>応募者主導の体験へ。</>, body: '候補日の往復や予定の重複が起きていた面接調整を自動化。採用担当者が、人にしかできない仕事へ集中できる運用に変わりました。', before: '候補日の往復と、面接担当者の予定重複が起きていた。', after: '面接調整を自動化し、採用担当者が人にしかできない仕事へ集中。', quote: 'ロボットに任せられる仕事は任せ、人は人にしかできないことへ。' },
  { company: 'メディカル・ケア・サービス', category: '外国人採用', image: MEDICAL_CARE_CASE_IMAGE, imageAlt: 'メディカル・ケア・サービスの採用サイトで稼働するHRモンスター', title: <>最初の対応を止めず、<br/>出会える人を増やす。</>, body: '多数の問い合わせが届く外国人採用で、HRモンスターを受付窓口として活用。初回対応とスクリーニングを支え、接点を持てる応募者を広げました。', before: '多数の問い合わせ対応に時間がかかり、最初の接点を広げにくかった。', after: '受付と初回対応、スクリーニングを支え、接点を持てる応募者を拡大。', quote: '使いやすい運用と、継続的な機能改善にも期待。' },
]

function CustomerCaseModal({ index, onClose }) {
  const item = customerCases[index]
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  return <div className="case-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="case-modal" role="dialog" aria-modal="true" aria-labelledby="case-modal-title"><button className="case-modal-close" type="button" onClick={onClose} aria-label="導入事例を閉じる">×</button><header><small>WORKING WITH HR MONSTER / CASE {String(index + 1).padStart(2, '0')}</small><span>{item.category}</span><strong>{item.company}</strong></header><figure className="case-modal-image"><img src={item.image} alt={item.imageAlt}/><figcaption>導入当時の公開事例より</figcaption></figure><div className="case-modal-title"><p>CASE {String(index + 1).padStart(2, '0')}</p><h2 id="case-modal-title">{item.title}</h2><span>{item.body}</span></div><div className="case-modal-change"><article><small>BEFORE</small><strong>導入前</strong><p>{item.before}</p></article><i>→</i><article><small>AFTER</small><strong>変わったこと</strong><p>{item.after}</p></article></div><blockquote>{item.quote}</blockquote><nav aria-label="導入事例の移動"><button type="button" disabled={index === 0} onClick={() => onClose(index - 1)}>← CASE 01</button><span>{index + 1} / 2</span><button type="button" disabled={index === 1} onClick={() => onClose(index + 1)}>CASE 02 →</button></nav></section></div>
}

function OutcomeSkillJourney({ skill, scrollRoot }) {
  const journeyRef = useRef(null)
  const visibleScenesRef = useRef(new Map())
  const [activeScene, setActiveScene] = useState(0)
  const [replaySignal, setReplaySignal] = useState(0)
  const sceneCapabilities = skill.journeyScenes.map((_, index) => {
    const capabilityIndex = Math.round(index * (skill.availableCapabilities.length - 1) / Math.max(1, skill.journeyScenes.length - 1))
    return skill.availableCapabilities[capabilityIndex]
  })

  useEffect(() => {
    const scenes = [...(journeyRef.current?.querySelectorAll('[data-outcome-journey-scene]') || [])]
    if (!scenes.length || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleScenesRef.current.set(entry.target, entry.intersectionRatio)
        else visibleScenesRef.current.delete(entry.target)
      })
      const visible = [...visibleScenesRef.current.entries()].sort((a, b) => b[1] - a[1])[0]
      if (visible) setActiveScene(Number(visible[0].dataset.outcomeJourneyScene))
    }, { root: scrollRoot.current, rootMargin: '-24% 0px -24% 0px', threshold: [0.15, 0.55] })
    scenes.forEach((scene) => observer.observe(scene))
    return () => {
      visibleScenesRef.current.clear()
      observer.disconnect()
    }
  }, [scrollRoot])

  return <section ref={journeyRef} className="outcome-modal-journey" aria-label={`${skill.name}の短い体験`}><header><small>LEARN BY WORKING / SHORT JOURNEY</small><strong>仕事を進めながら、能力を覚える。</strong></header>{skill.journeyScenes.map((step, index) => <article className={activeScene === index ? 'is-active' : ''} data-outcome-journey-scene={index} key={step}><div className="outcome-journey-copy"><b>0{index + 1}</b><small>CAPABILITY ACQUIRED</small><h3>{step}</h3><p>{index === skill.journeyScenes.length - 1 ? '次の成果へつなぎながら、この仕事に必要な能力を身につけます。' : 'この間も、HRモンスターが確認・連絡・次の行動を進めます。'}</p></div><div className="outcome-journey-stage"><button type="button" onClick={() => { setActiveScene(index); setReplaySignal((signal) => signal + 1) }} aria-label={`${sceneCapabilities[index]}をもう一度覚えさせる`}><EvolvingCharacter stage={index + 1} active={activeScene === index} reactionSignal={activeScene === index ? replaySignal : 0} alt=""/></button><div className="outcome-capability-arrival" key={`${activeScene}-${index}-${replaySignal}`}><img src={skill.image} alt=""/><span><b>+1</b><em>CAPABILITY UP!</em><i>✦</i></span></div><strong>POWER 0{index + 1}</strong><small>SKILL {skill.no}</small></div></article>)}<footer><small>NEXT EVOLUTION</small><strong>{skill.evolution || skill.futureCapabilities?.[0]}</strong></footer></section>
}

function OutcomeSkillModal({ skill, onClose, onConsult, returnFocusTo }) {
  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const restoreFocusOnClose = useRef(true)

  useEffect(() => {
    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !modalRef.current) return
      const focusable = [...modalRef.current.querySelectorAll('button:not([disabled]), a[href]')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (restoreFocusOnClose.current) returnFocusTo?.focus()
    }
  }, [onClose, returnFocusTo])

  const leaveFor = (callback) => {
    restoreFocusOnClose.current = false
    callback()
  }

  return (
    <div className="skill-detail-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={modalRef} className="skill-detail-modal outcome-skill-modal is-installing" role="dialog" aria-modal="true" aria-labelledby="outcome-skill-modal-title">
        <button ref={closeButtonRef} className="skill-detail-close" type="button" onClick={onClose} aria-label="SKILL詳細を閉じる">×</button>
        <div className="outcome-modal-intro"><img src={skill.image} alt=""/><div><small>SELECTED SKILL / {skill.no}</small><h2 id="outcome-skill-modal-title">{skill.name}</h2><p>{skill.description}</p></div></div>
        <div className="selected-capabilities"><small>CAPABILITIES</small><ul>{skill.availableCapabilities.map((capability) => <li key={capability}>✓ <span>{capability}</span></li>)}</ul>{skill.configurableCapabilities && <p>設定して利用: {skill.configurableCapabilities.join('、')}</p>}{skill.configurationNote && <p>{skill.configurationNote}</p>}</div>
        <OutcomeSkillJourney skill={skill} scrollRoot={modalRef}/>
        <div className="work-split"><article><small>HR MONSTER</small><strong>連絡する。聞く。追う。調整する。</strong></article><article><small>HUMAN</small><strong>会う。理解する。決める。</strong></article></div>
        <button className="outcome-consult" type="button" onClick={() => leaveFor(() => onConsult(skill))}>このSKILLについて相談する <span>→</span></button>
      </section>
    </div>
  )
}

function EvolutionConceptModal({ onClose, onRequestDocuments, returnFocusTo }) {
  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !modalRef.current) return
      const focusable = [...modalRef.current.querySelectorAll('button:not([disabled]), a[href]')]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    closeButtonRef.current?.focus()
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      returnFocusTo?.focus()
    }
  }, [onClose, returnFocusTo])

  return (
    <div className="skill-detail-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={modalRef} className="skill-detail-modal evolution-concept-modal" role="dialog" aria-modal="true" aria-labelledby="evolution-concept-title">
        <button ref={closeButtonRef} className="skill-detail-close" type="button" onClick={onClose} aria-label="進化コンセプトを閉じる">×</button>
        <div className="skill-detail-level"><small>HR MONSTER / EVOLUTION CONCEPT</small><strong>LEVEL X</strong></div>
        <div className="evolution-concept-main"><img src={EVOLUTION_LEVEL_X_IMAGE} alt=""/><div><p>EVOLUTION CONTINUES</p><h2 id="evolution-concept-title">御社だけの採用スキルへ</h2><span>HRモンスターは、御社の採用で得た反応や進め方をもとに、次に必要な仕事を学んでいきます。</span></div></div>
        <div className="evolution-concept-directions"><article><b>01</b><strong>反応を覚える</strong><p>応募者が動きやすい連絡方法や時間を捉える。</p></article><article><b>02</b><strong>進め方を覚える</strong><p>求人や職種ごとに異なる採用の流れへ合わせる。</p></article><article><b>03</b><strong>改善点を見つける</strong><p>選考が止まりやすい場所から、次の一手を考える。</p></article></div>
        <section className="evolution-concept-roadmap" aria-label="HRモンスターの進化方向"><header><small>EVOLUTION ROADMAP / CONCEPT</small><strong>採用スキルに、完成はない。</strong><span>学習する対象も、増え方も、会社ごとに変わっていきます。</span></header><div><article><small>NEXT EVOLUTION</small><strong>未回答フォロー</strong><p>止まった応募者に、状況に合わせた次の一手を提案する。</p></article><article><small>LEARNING</small><strong>求人ごとの反応学習</strong><p>求人ごとに異なる反応の傾向を捉え、連絡へ活かす。</p></article><article><small>EVOLVING</small><strong>採用ボトルネック発見</strong><p>どこで選考が止まっているかを見つけ、改善点を示す。</p></article><article><small>FUTURE</small><strong>媒体別の改善提案</strong><p>応募後の動きから、媒体や求人ごとの違いを整理する。</p></article><article><small>FUTURE</small><strong>入社後データとの連携</strong><p>採用後の結果を、次の採用活動を考える材料にする。</p></article></div></section>
        <p className="evolution-concept-note">※ 上記ロードマップは今後の進化方向を表現したコンセプトです。現在提供中の機能とは区別して表示しています。</p>
        <button className="evolution-concept-cta" type="button" onClick={onRequestDocuments}>資料・価格表を受け取る <span>→</span></button>
      </section>
    </div>
  )
}

function StageVisual({ concept, heroStage, finalStageClicks, isContained, containmentShake, onHeroEvolve, heroTriggerRef }) {
  if (concept.id === 'shift') {
    return (
      <div className="os-stage" aria-label="採用OS起動画面">
        <div className="os-core"><img src={MONSTER_IMAGE} alt="HRモンスター" /><span>HRM.OS</span></div>
        <div className="os-ring ring-a"><b>APPLICATION</b></div>
        <div className="os-ring ring-b"><b>CONVERSATION</b></div>
        <div className="os-ring ring-c"><b>INTERVIEW</b></div>
        <div className="boot-log"><i>01</i>媒体から応募を検知<br/><i>02</i>応募者へSMSを送信<br/><i>03</i>面接候補を照合</div>
        <strong className="os-online">RECRUITING SYSTEM<br/>IS NOW ONLINE</strong>
      </div>
    )
  }
  if (concept.id === 'skills') {
    return (
      <div className="skill-world" aria-label="採用スキルを身につけるHRモンスター">
        <button ref={heroTriggerRef} className="hero-evolution-trigger" type="button" onClick={onHeroEvolve} aria-label={isContained ? '氷に閉じ込められたHRモンスター' : heroStage === 5 ? `白い最終進化後の追加クリック ${finalStageClicks}回` : `HRモンスターを進化させる。現在レベル${heroStage}`}>
          {isContained
            ? <span className={`hero-contained-form${containmentShake > 0 ? ' is-shaking' : ''}`} key={containmentShake}><img src={CONTAINED_MONSTER_IMAGE} alt="氷に閉じ込められたHRモンスター"/></span>
            : heroStage === 5
              ? <span className="hero-unknown-form"><img src={NEXT_SILHOUETTE_IMAGE} alt="白い最終進化系のHRモンスター"/><b>LEVEL X</b></span>
              : <EvolvingCharacter stage={heroStage} reactionSignal={heroStage} alt={`レベル${heroStage}へ進化したHRモンスター`} />}
          <span className="hero-evolution-hint"><b>{isContained ? 'FROZEN' : heroStage === 5 ? `${finalStageClicks} / 5` : 'CLICK TO EVOLVE'}</b><i>{[1, 2, 3, 4, 5].map((level) => <em className={(heroStage < 5 ? level <= heroStage : level <= finalStageClicks) ? 'is-active' : ''} key={level}/>)}</i></span>
        </button>
      </div>
    )
  }
  return (
    <div className="live-product" aria-label="動いている応募者管理画面">
      <div className="product-window-bar"><i/><i/><i/><span>HR MONSTER — 応募者管理</span><b>ROBOT ACTIVE</b></div>
      <div className="product-sidebar"><strong>HR</strong>{['ホーム','応募者','メッセージ','面接予定','ロボ','レポート'].map(x=><span key={x}>{x}</span>)}</div>
      <div className="product-main">
        <div className="product-title"><div><small>APPLICANTS</small><h3>応募者管理</h3></div><button>＋ 応募者を登録</button></div>
        {people.map((person,index)=><div className="live-row" key={person[0]}><i>{person[0][0]}</i><strong>{person[0]}<small>{person[1]}</small></strong><span>{person[2]}</span><time>{person[3]}</time><em className={`robot-cursor cursor-${index}`}>✦</em></div>)}
        <div className="live-activity"><b>HRモンスターが作業中</b><span>応募者へ案内を送信</span><span>回答を応募者情報へ反映</span><span>面接枠を仮押さえ</span></div>
      </div>
    </div>
  )
}

const installableSkills = [
  { id: 'remind', name: '面接リマインド', detail: '面接前に自動でご案内', availability: 'AVAILABLE', current: 100 },
  { id: 'timing', name: '反応時間を覚える', detail: '反応しやすい時間帯に送信', availability: 'AVAILABLE', current: 74 },
  { id: 'followup', name: '未回答フォロー', detail: '止まった応募者へ次の一手を提案', availability: 'BETA', current: 24 },
  { id: 'pattern', name: '勝ちパターン発見', detail: '採用結果から改善点を見つける', availability: 'COMING NEXT', current: 0 },
]

function SkillConsole() {
  const [installed, setInstalled] = useState(['remind'])
  const [installing, setInstalling] = useState(null)

  const installSkill = (skill) => {
    if (skill.availability === 'COMING NEXT' || installed.includes(skill.id) || installing) return
    setInstalling(skill.id)
    window.setTimeout(() => {
      setInstalled((items) => [...items, skill.id])
      setInstalling(null)
    }, 1100)
  }

  return (
    <div className="skill-console">
        <div className="console-head"><span>HR MONSTER / 採用ワークスペース</span><b>● WORKING</b></div>
        <div className="working-now">
          <div><small>いま働いている仕事</small><strong>鈴木 アンナさんの面接候補を照合中</strong></div>
          <span>候補 3件</span>
        </div>
        <div className="living-workspace">
          <div className="candidate-context">
            <div className="candidate-head"><i>鈴</i><div><strong>鈴木 アンナ</strong><small>生活相談員 / 東京</small></div><span>選考中</span></div>
            <div className="work-timeline">
              <div className="is-done"><b>00:01</b><span>応募受付</span><em>応募者を登録</em></div>
              <div className="is-done"><b>00:02</b><span>初回連絡</span><em>案内SMSを送信</em></div>
              <div className="is-done"><b>00:07</b><span>情報整理</span><em>回答4件を反映</em></div>
              <div className="is-working"><b>NOW</b><span>面接調整</span><em>候補日を照合中</em></div>
            </div>
          </div>
          <div className="recruiting-memory">
            <span>RECRUITING MEMORY</span>
            <img src={RESPONSE_TIMING_SKILL_IMAGE} alt="つながりやすい時間を覚える能力"/>
            <small>この求人で覚えたこと</small>
            <strong>夜20時台の返信が<br/>多いようです</strong>
            <em>次回の連絡に活かします →</em>
          </div>
        </div>
        <div className="skill-store">
          <div className="store-title"><div><small>CAPABILITY LAB</small><strong>できる仕事を、増やす。</strong></div><span>{installed.length} CAPABILITIES READY</span></div>
          <div className="store-grid">
            {installableSkills.map((skill) => {
              const done = installed.includes(skill.id)
              const busy = installing === skill.id
              return <button className={`store-skill ${done ? 'is-installed' : ''} ${busy ? 'is-installing' : ''}`} type="button" key={skill.id} onClick={() => installSkill(skill)} disabled={skill.availability === 'COMING NEXT'}>
                <i>✦</i><span><b>{skill.name}</b><small>{skill.detail}</small></span>
                <em>{busy ? 'INSTALLING…' : done ? 'INSTALLED' : skill.availability === 'COMING NEXT' ? 'COMING NEXT' : '+ 追加する'}</em>
                {busy && <u/>}
              </button>
            })}
          </div>
        </div>
      </div>
  )
}

function ProductPanel({ concept }) {
  return (
    <div className="ats-console">
      <div className="console-head"><span>応募者管理</span><b>● LIVE</b></div>
      <div className="flow-strip"><span>応募</span><i /> <span>会話</span><i /> <span>面接</span><i /> <span>人へ</span></div>
      {people.map((person, index) => (
        <div className="applicant-row" key={person[0]}>
          <div className="avatar">{person[0][0]}</div>
          <div><strong>{person[0]}</strong><small>{person[1]}</small></div>
          <span className={`status status-${index}`}>{person[2]}</span>
          <time>{person[3]}</time>
        </div>
      ))}
      <div className="robot-log"><b>ROBOT WORK LOG</b><span>初回SMSを送信</span><span>希望条件を4項目に整理</span><span>Googleカレンダーを照合</span></div>
    </div>
  )
}

function SkillInquiryGuide({ skill, step, onSelect, onBack }) {
  if (step === 'capabilities') return <div className="skill-guide-answer"><small>AVAILABLE CAPABILITIES</small><h3>現在、このSKILLで利用できること</h3><ul>{skill.availableCapabilities.map((capability) => <li key={capability}>✓ <span>{capability}</span></li>)}</ul>{skill.configurationNote && <p>{skill.configurationNote}</p>}<div className="skill-guide-actions"><button type="button" onClick={onBack}>← 最初の選択へ戻る</button><button type="button" onClick={() => onSelect('documents')}>資料・料金を受け取る →</button></div></div>
  if (step === 'comparison') return <div className="skill-guide-answer"><small>OUTCOME SKILL COMPARISON</small><h3>採用が止まりやすい場所から選べます</h3><ul className="skill-guide-comparison">{outcomeSkills.map((item) => <li className={item.id === skill.id ? 'is-current' : ''} key={item.id}><b>SKILL {item.no}</b><span>{item.name}</span>{item.id === skill.id && <em>選択中</em>}</li>)}</ul><div className="skill-guide-actions"><button type="button" onClick={onBack}>← 最初の選択へ戻る</button><button type="button" onClick={() => onSelect('documents')}>選択中のSKILLの資料を見る →</button></div></div>
  return <div className="skill-guide"><div className="skill-guide-monster" aria-hidden="true"><img src={MONSTER_IMAGE} alt=""/></div><div className="skill-guide-message"><small>HR MONSTER</small><h3>このSKILLについて、何を確認したいですか？</h3><p>資料だけ受け取ることも、必要な場合だけ30分相談を予約することもできます。</p></div><div className="skill-guide-options"><button type="button" onClick={() => onSelect('documents')}><b>資料・料金を受け取る</b><span>資料請求後、希望者だけ相談できます</span></button><button type="button" onClick={() => onSelect('consultation')}><b>資料を受け取り、30分相談へ</b><span>フォーム送信後に相談の日程を選びます</span></button><button type="button" onClick={() => onSelect('capabilities')}><b>提供中の機能を確認する</b><span>連絡先を入力せず、その場で確認します</span></button><button type="button" onClick={() => onSelect('comparison')}><b>ほかのSKILLと比較する</b><span>採用が止まりやすい場所から選びます</span></button></div></div>
}

export default function ConceptLab({ skillGuideEnabled = import.meta.env.VITE_SKILL_GUIDE_ENABLED !== 'false' }) {
  const [journeyIndex, setJourneyIndex] = useState(-1)
  const [journeyNavVisible, setJourneyNavVisible] = useState(false)
  const [journeyNavInteracting, setJourneyNavInteracting] = useState(false)
  const [selectedStoreSkill, setSelectedStoreSkill] = useState(outcomeSkills[0])
  const [revealedSkillIds, setRevealedSkillIds] = useState(() => new Set())
  const [selectedOutcomeSkill, setSelectedOutcomeSkill] = useState(null)
  const [consultSkill, setConsultSkill] = useState(null)
  const outcomeSkillTrigger = useRef(null)
  const heroEvolutionTrigger = useRef(null)
  const evolutionReturnFocus = useRef(null)
  const documentModal = useRef(null)
  const documentModalClose = useRef(null)
  const documentModalReturnFocus = useRef(null)
  const [selectedCaseIndex, setSelectedCaseIndex] = useState(null)
  const [evolutionConceptOpen, setEvolutionConceptOpen] = useState(false)
  const [replayedSkill, setReplayedSkill] = useState(null)
  const [heroStage, setHeroStage] = useState(1)
  const [finalStageClicks, setFinalStageClicks] = useState(0)
  const [isHeroContained, setIsHeroContained] = useState(false)
  const [containmentShake, setContainmentShake] = useState(0)
  const [documentFormOpen, setDocumentFormOpen] = useState(false)
  const [skillGuideStep, setSkillGuideStep] = useState('menu')
  const reportedStage = useRef(0)
  const visibleJourneyScenes = useRef(new Map())
  const concept = concepts[1]
  const journeyNavExpanded = journeyNavVisible || journeyNavInteracting

  useEffect(() => {
    const cards = [...document.querySelectorAll('[data-outcome-skill-id]')]
    if (!cards.length || typeof IntersectionObserver === 'undefined') return undefined
    const grid = document.querySelector('.outcome-skill-grid')
    grid?.classList.add('has-reveal-control')
    const reported = new Set()
    const observer = new IntersectionObserver((entries) => {
      const revealedIds = entries
        .filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.15)
        .map((entry) => entry.target.dataset.outcomeSkillId)
        .filter(Boolean)
      if (revealedIds.length) {
        setRevealedSkillIds((current) => {
          const next = new Set(current)
          revealedIds.forEach((skillId) => next.add(skillId))
          return next.size === current.size ? current : next
        })
      }
      entries.filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5).forEach((entry) => {
        const skillId = entry.target.dataset.outcomeSkillId
        const visibleSkill = outcomeSkills.find((skill) => skill.id === skillId)
        if (visibleSkill) setSelectedStoreSkill(visibleSkill)
        if (!skillId || reported.has(skillId)) return
        reported.add(skillId)
        trackLpEvent('skill_card_viewed', { skill_id: skillId, placement: 'product-shelf' })
      })
    }, { threshold: [0.15, 0.5] })
    cards.forEach((card) => observer.observe(card))
    return () => {
      observer.disconnect()
      grid?.classList.remove('has-reveal-control')
    }
  }, [])

  const handleHeroEvolve = () => {
    if (isHeroContained) {
      setContainmentShake((signal) => signal + 1)
      return
    }
    if (heroStage < 5) {
      setHeroStage((stage) => stage + 1)
      return
    }
    setFinalStageClicks((clicks) => {
      const nextClicks = clicks + 1
      if (nextClicks === 1) {
        evolutionReturnFocus.current = heroEvolutionTrigger.current
        setEvolutionConceptOpen(true)
        trackLpEvent('evolution_concept_opened', { placement: 'hero-evolution' })
      }
      if (nextClicks >= 5) setIsHeroContained(true)
      return nextClicks
    })
  }

  useEffect(() => {
    if (!documentFormOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDocumentFormOpen(false)
        return
      }
      if (event.key !== 'Tab' || !documentModal.current) return
      const focusable = [...documentModal.current.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled])')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.body.classList.add('has-document-modal')
    documentModalClose.current?.focus()
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.classList.remove('has-document-modal')
      window.removeEventListener('keydown', handleKeyDown)
      documentModalReturnFocus.current?.focus()
    }
  }, [documentFormOpen])

  useEffect(() => {
    const scrollToCurrentHash = () => {
      const hash = window.location.hash.slice(1)
      if (!hash) return
      document.getElementById(decodeURIComponent(hash))?.scrollIntoView({ block: 'start' })
    }
    scrollToCurrentHash()
    window.addEventListener('hashchange', scrollToCurrentHash)
    return () => window.removeEventListener('hashchange', scrollToCurrentHash)
  }, [])

  // 上部ファネルの計測。到達（lp_view / lp_scene_reached）と離脱地点（lp_exit）を取る。
  useEffect(() => {
    trackLpView({ concept_id: concept.id })
    return startLpExitTracking()
  }, [concept.id])

  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-lp-scene]')]
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry) => {
            trackSceneReached(entry.target.dataset.lpScene, Number(entry.target.dataset.lpSceneIndex))
          })
      },
      // 画面中央の帯（高さの50%）を横切ったら到達とみなす。
      // 面積比（threshold）で判定すると、画面より遥かに背の高いセクション
      // （.growth-journey は配下に章を丸ごと抱える）が一度も到達扱いにならない。
      // 帯を細くしすぎると、速いスクロールで帯を跨いだセクションを取りこぼす。
      { rootMargin: '-25% 0px -25% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  // 進化段階はスクロール率ではなくシーン到達で決める（R-3 対策）。
  // 隣接シーンの境界では監視対象が行き来するため、段階が上がった時だけ1回送る。
  // 進化は巻き戻さない（下がる方向は送らない）。
  useEffect(() => {
    if (journeyIndex < 0) return
    const stage = stageForJourneyIndex(journeyIndex)
    if (stage <= reportedStage.current) return
    reportedStage.current = stage
    trackStageChanged(stage, { journey_index: journeyIndex })
  }, [journeyIndex])

  useEffect(() => {
    const scenes = [...document.querySelectorAll('.journey-scene')]
    if (!scenes.length || typeof IntersectionObserver === 'undefined') return undefined

    // このオブザーバは演出だけでなく、シーンの可視性・進化段階・背景光の
    // 唯一の駆動源になっている。したがって面積比（threshold）では判定しない。
    // .journey-scene は 100svh 以上あり、狭幅では画面の数倍の高さになるため、
    // 面積比では小さい値に張り付いて閾値に届かない（LL #0573 と同型）。
    // 画面中央の細い帯を横切ったシーンをアクティブとする。高さに依存しない。
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleJourneyScenes.current.set(entry.target, entry.intersectionRatio)
          else visibleJourneyScenes.current.delete(entry.target)
        })
        const visible = [...visibleJourneyScenes.current.entries()]
        if (!visible.length) return
        // 帯を跨いだ瞬間に複数該当したら、より深く入っている方を採る。
        const [active] = visible.sort((a, b) => b[1] - a[1])[0]
        const activeIndex = Number(active.dataset.journeyIndex)
        setJourneyIndex(activeIndex)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )
    scenes.forEach((scene) => observer.observe(scene))

    // JS がシーン制御を握ったことを DOM に記録する。
    // CSS 側は既定を「全シーン可視」にしてあり、この印が付いて初めて
    // 非アクティブを退かせる。IO が動かない環境で本文が読めなくなるのを防ぐ。
    const journey = document.querySelector('.growth-journey')
    if (journey) journey.classList.add('has-scene-control')

    return () => {
      observer.disconnect()
      visibleJourneyScenes.current.clear()
      if (journey) journey.classList.remove('has-scene-control')
    }
  }, [])

  // 成果SKILLの縦シーン区間ではナビを自動展開し、区間外では文字レールを残す。
  // 個々のシーン選択とは別の監視にして、境界で開閉が振動しないようにする。
  useEffect(() => {
    const range = document.querySelector('.outcome-shelf')
    if (!range || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setJourneyNavVisible(entry.isIntersecting),
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 },
    )
    observer.observe(range)
    return () => observer.disconnect()
  }, [])

  return (
    <main className={`concept-lab concept-${concept.id}`}>
      <Suspense fallback={null}><GrowthCanvas mode={concept.id} journeyIndex={journeyIndex} /></Suspense>
      <header className="lab-header">
        <a className="lab-brand" href="/"><span>HR</span> MONSTER</a>
        <a className="lab-cta" href="#documents" onClick={() => trackCtaClick('header')}>資料・価格表を受け取る</a>
      </header>
      <nav className={`outcome-skill-nav ${journeyNavExpanded ? 'is-visible' : ''}`} aria-label="成果SKILLを選ぶ" data-collapsed-label="SKILL MAP 01—04" onMouseEnter={() => setJourneyNavInteracting(true)} onMouseLeave={() => setJourneyNavInteracting(false)} onFocus={() => setJourneyNavInteracting(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setJourneyNavInteracting(false) }}>
        <span className="outcome-nav-collapsed" aria-hidden="true">SKILL MAP 01—04</span>
        {outcomeSkills.map((skill) => <button type="button" key={skill.id} className={selectedStoreSkill.id === skill.id ? 'is-current' : ''} aria-label={`SKILL ${skill.no} ${skill.name}`} aria-current={selectedStoreSkill.id === skill.id ? 'step' : undefined} onClick={(event) => { outcomeSkillTrigger.current = event.currentTarget; setSelectedStoreSkill(skill); setSelectedOutcomeSkill(skill); trackLpEvent('skill_selected', { skill_id: skill.id, placement: 'side-navigation' }); trackLpEvent('skill_detail_opened', { skill_id: skill.id, placement: 'side-navigation' }) }}><img src={skill.image} alt=""/><span><b>{skill.no}</b><strong>{skill.name}</strong></span></button>)}
      </nav>

      <section className="concept-hero" data-lp-scene="hero" data-lp-scene-index="0">
        <div className="hero-copy">
          <p className="lab-eyebrow">{concept.eyebrow}</p>
          <h1>{concept.title}</h1>
          <p className="concept-lead">{concept.lead}</p>
          <p className="hero-brand-cycle">仕事をする。覚える。次は、もっと上手に働く。</p>
          <div className="concept-actions"><a href="#documents" onClick={() => trackCtaClick('hero-primary')}>資料・価格表を受け取る <span>→</span></a><button onClick={() => { trackCtaClick('hero-secondary'); document.querySelector('#skill-shelf')?.scrollIntoView({ behavior: 'smooth' }) }}>仕事を見にいく</button></div>
        </div>
        <div className="hero-stage">
          <StageVisual concept={concept} heroStage={heroStage} finalStageClicks={finalStageClicks} isContained={isHeroContained} containmentShake={containmentShake} onHeroEvolve={handleHeroEvolve} heroTriggerRef={heroEvolutionTrigger} />
          <div className="live-badge"><i />{concept.badge}</div>
        </div>
      </section>

      <section className="outcome-shelf" id="skill-shelf" aria-label="成果SKILL">
        <div className="outcome-skill-grid">{outcomeSkills.map((skill) => <button type="button" key={skill.id} className={[selectedStoreSkill.id === skill.id ? 'is-selected' : '', revealedSkillIds.has(skill.id) ? 'is-revealed' : ''].filter(Boolean).join(' ')} data-outcome-skill-id={skill.id} aria-pressed={selectedStoreSkill.id === skill.id} onClick={(event) => { outcomeSkillTrigger.current = event.currentTarget; setSelectedStoreSkill(skill); setSelectedOutcomeSkill(skill); trackLpEvent('skill_selected', { skill_id: skill.id, placement: 'product-shelf' }); trackLpEvent('skill_detail_opened', { skill_id: skill.id, placement: 'product-shelf' }) }}><span className="outcome-scene-copy"><small>SKILL {skill.no} / OUTCOME</small><strong>{skill.name}</strong><span>{skill.description}</span><span className="outcome-card-cta">詳細を見る <i aria-hidden="true">→</i></span></span><span className="outcome-scene-screen"><span className="outcome-scene-screen-head"><b>HR MONSTER / WORK LOG</b><em>● WORKING</em></span><span className="outcome-scene-stage"><img className="outcome-skill-art" src={skill.image} alt={skill.imageAlt}/><i>POWER {skill.no}</i></span><span className="outcome-scene-acquired"><img src={skill.image} alt=""/><span><small>SKILL ACQUIRED / LEVEL {skill.no}</small><strong>{skill.name}</strong></span><b>DETAIL →</b></span><span className="outcome-scene-log"><time>00:{skill.no}</time><strong>{skill.journeyScenes[0]}。次の仕事を進めます</strong><em>READY</em></span></span></button>)}</div>
      </section>

      <section className="compact-proof" id="proof" data-lp-scene="demo" data-lp-scene-index="1" aria-labelledby="proof-title">
        <div className="compact-proof-core"><header><p>NOT JUST ANOTHER ATS</p><h2 id="proof-title">仕事をする。覚える。<br/><em>次は、もっと上手に働く。</em></h2><span>HRモンスターは、応募者管理の横で、連絡、会話、日程調整を実行します。応募直後の対応を速くし、採用担当者の手作業を減らす。そこで得た反応を、次の採用に活かしていく。管理画面と学習画面を分けない、新しいATSです。</span></header><ProductPanel concept={concept} /></div>
        <div className="proof-operational-results" aria-label="スピードと手作業削減の参考事例"><article><small>SPEED</small><b>応募後の対応を、止めない。</b><strong>約7割が1時間以内に<br/>日程調整完了</strong><span>24時間以内の調整完了率 92%</span><em>他社参考事例</em></article><article><small>WORKLOAD</small><b>連絡と調整を、任せる。</b><strong>月間1,040時間削減</strong><span>人件費換算 約200万円相当</span><em>他社参考事例</em></article><p>出典：ユーザー提供「HRモンスター_事例集20260323」。同資料では他社事例として紹介されています。企業名・対象件数・集計期間・人件費の算定条件は資料内で確認できていません。</p></div>
        <div className="proof-metrics" aria-label="既存資料で示された成果"><article><strong>25% <i>→</i> 47%</strong><span>面接設定率</span><em>1.9倍</em></article><article><strong>7% <i>→</i> 12%</strong><span>採用率</span><em>1.7倍</em></article><article><strong>23名 <i>→</i> 40名</strong><span>面接設定数</span><em>ロボ使用なし / あり</em></article></div>
        <p className="proof-source">画面内の人物・時刻・状態は表示例です。成果値の出典はユーザー提供の既存資料であり、比較条件・集計期間は未確認です。</p>
      </section>

      <section className="shared-evolution" aria-labelledby="shared-evolution-title">
        <div className="shared-evolution-inner"><div><small>LEARN BY WORKING / EVOLUTION CONTINUES</small><h2 id="shared-evolution-title">一緒に働いた時間が、<br/>採用のスキルになる。</h2><strong className="shared-evolution-destination">できる仕事を、増やす。御社だけの採用スキルへ。</strong><p>採用スキルに、完成はありません。HRモンスターは、御社の採用で得た反応や進め方をもとに、次に必要な仕事を学び、御社の採用と共に進化します。</p><ul aria-label="HRモンスターが覚えること"><li>反応を覚える</li><li>進め方を覚える</li><li>改善点を見つける</li></ul></div><button type="button" onClick={(event) => { evolutionReturnFocus.current = event.currentTarget; setEvolutionConceptOpen(true); trackLpEvent('evolution_concept_opened', { placement: 'after-proof' }) }}>進化の考え方を見る <span>→</span></button></div>
      </section>

      {concept.id === 'skills' && (
        <section className="condensed-lp-flow">
          <section className="customer-stories" id="customer-stories" aria-labelledby="customer-stories-title" data-lp-scene="stories" data-lp-scene-index="4">
            <header>
              <p>WORKING WITH HR MONSTER</p>
              <h2 id="customer-stories-title">もう、採用の現場で<br/><em>働いています。</em><br/><small>【お客様の声】</small></h2>
              <span>導入企業が変えたのは、管理画面ではなく、採用担当者の仕事の時間です。</span>
            </header>
            <div className="story-cards">
              {customerCases.map((item, index) => <article key={item.company}><div className="story-image"><img src={item.image} alt={item.imageAlt}/><span>CASE {String(index + 1).padStart(2, '0')}</span></div><div className="story-company"><strong>{item.company}</strong><small>{item.category}</small></div><h3>{item.title}</h3><p>{item.body}</p><blockquote>{item.quote}</blockquote><button className="story-open" type="button" onClick={() => setSelectedCaseIndex(index)}>この事例を詳しく見る <span>→</span></button></article>)}
            </div>
          </section>
          <section className="document-request" id="documents" aria-labelledby="documents-title" data-lp-scene="documents" data-lp-scene-index="5">
            <div className="document-chapter">
              <span className="document-chapter-number">08</span>
              <header><p>GUIDE &amp; PRICING</p><h2 id="documents-title">サービス案内と価格表を、<em>お届けします。</em></h2><span>資料を受け取ったあと、そのままサクセスサポート部との30分相談も予約できます。</span></header>
              <ol className="document-steps" aria-label="資料請求から相談までの流れ">
                <li><b>01</b><span><small>約1分</small><strong>フォームに入力</strong><em>必要事項を送信</em></span></li>
                <li><b>02</b><span><small>資料請求完了</small><strong>資料を受け取る</strong><em>準備ができ次第お届け</em></span></li>
                <li><b>03</b><span><small>OPTION</small><strong>30分相談を予約</strong><em>相談したい場合だけ</em></span></li>
              </ol>
              <button className="document-modal-open" type="button" onClick={(event) => { documentModalReturnFocus.current = event.currentTarget; setConsultSkill(null); setDocumentFormOpen(true) }}>資料請求フォームを開く <span>→</span>
              </button>
            </div>
          </section>
          <section className="related-services" aria-labelledby="related-services-title">
            <header><p>ROBOTTTE / OTHER SOLUTIONS</p><h2 id="related-services-title">採用の、その先へ。</h2><span>課題が変われば、必要な力も変わる。定着と採用自走化を支える、robottteのサービスです。</span></header>
            <div className="related-service-grid">
              <a data-route="01" href="https://www.talentkeeper.jp/" target="_blank" rel="noreferrer" onClick={() => trackLpEvent('related_service_clicked', { service_id: 'talentkeeper', placement: 'after-primary-cta' })}><small>NEXT FIELD / RETENTION</small><h3>採用した人の、<br/>早期離職を防ぐ。</h3><strong>TALENT KEEPER</strong><p>入社後の定着を、継続的に支える。</p><span>公式サイトを見る <i aria-hidden="true">↗</i><em className="related-service-new-tab">外部サイト / 新しいタブで開く</em></span></a>
              <a data-route="02" href="https://hrpartner.robottte.com/" target="_blank" rel="noreferrer" onClick={() => trackLpEvent('related_service_clicked', { service_id: 'hr-partner', placement: 'after-primary-cta' })}><small>NEXT FIELD / ENABLEMENT</small><h3>採用を、<br/>自社で回せる組織へ。</h3><strong>HR PARTNER</strong><p>外部依存の高い拠点に、採用の自走力を。</p><span>公式サイトを見る <i aria-hidden="true">↗</i><em className="related-service-new-tab">外部サイト / 新しいタブで開く</em></span></a>
            </div>
          </section>
          <footer className="site-footer" data-lp-scene="company" data-lp-scene-index="6"><div className="footer-brand"><a href="/"><span>HR</span> MONSTER</a><p>THE ATS THAT GROWS WITH YOU</p></div><div className="footer-company-summary" id="company"><div><small>COMPANY / ROBOTTTE</small><strong>株式会社robottte</strong><p>「ハビタブルゾーンを拡げる」をミッションに、人口減少が進む社会において、「人が働き、生き続けられる空間」を増やすことを目指しています。HRモンスターを通じて、応募前から選考、入社後までの採用業務を支えています。ツールは手段、自走が目的。人とシステムの役割分担を丁寧に設計します。</p><a href="https://www.robottte.com/" target="_blank" rel="noreferrer">robottte公式サイトを見る →</a></div><dl><div><dt>設立</dt><dd>2021年8月</dd></div><div><dt>代表取締役</dt><dd>高橋 健一</dd></div><div><dt>事業内容</dt><dd>HRテクノロジープロダクトの開発・提供</dd></div><div><dt>所在地</dt><dd>東京都港区南青山二丁目2番15号 ウィン青山942</dd></div></dl></div><nav aria-label="フッターナビゲーション"><div><strong>PRODUCT</strong><a href="#skill-shelf">できること</a><a href="#customer-stories">お客様の声</a></div><div><strong>GET STARTED</strong><a href="#documents" onClick={() => trackCtaClick('footer')}>資料請求・30分相談</a><a className="system-link" href="/login" target="_blank" rel="noreferrer">管理画面ログイン <span aria-hidden="true">↗</span></a></div><div><strong>COMPANY</strong><a href="#company">会社概要</a><a className="system-link" href="https://www.robottte.com/" target="_blank" rel="noreferrer">運営会社サイト <span aria-hidden="true">↗</span></a></div><div><strong>POLICY</strong><a href="/privacy/">プライバシーポリシー</a><a href="/terms">利用規約</a></div></nav><p className="footer-demo-note"><b>デモ画面</b>画面内の氏名・時刻・数値は、機能を説明するための表示例です。</p><div className="footer-bottom"><span>© 2026 robottte Inc.</span><span>採用が、人にしかできない仕事へ戻るために。</span></div></footer>
        </section>
      )}
      {selectedCaseIndex !== null && <CustomerCaseModal index={selectedCaseIndex} onClose={(nextIndex) => setSelectedCaseIndex(Number.isInteger(nextIndex) ? nextIndex : null)} />}
      {selectedOutcomeSkill && <OutcomeSkillModal skill={selectedOutcomeSkill} returnFocusTo={outcomeSkillTrigger.current} onClose={() => setSelectedOutcomeSkill(null)} onConsult={(skill) => { documentModalReturnFocus.current = outcomeSkillTrigger.current; setConsultSkill(skill); setSkillGuideStep('menu'); setSelectedOutcomeSkill(null); setDocumentFormOpen(true); trackLpEvent('skill_selected', { skill_id: skill.id, placement: 'skill-detail' }) }} />}
      {evolutionConceptOpen && <EvolutionConceptModal returnFocusTo={evolutionReturnFocus.current} onClose={() => setEvolutionConceptOpen(false)} onRequestDocuments={() => { documentModalReturnFocus.current = evolutionReturnFocus.current; setEvolutionConceptOpen(false); setConsultSkill(null); setDocumentFormOpen(true) }} />}
      {documentFormOpen && <div className="document-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setDocumentFormOpen(false)}><section ref={documentModal} className="document-modal" role="dialog" aria-modal="true" aria-labelledby="document-modal-title"><button ref={documentModalClose} className="document-modal-close" type="button" onClick={() => setDocumentFormOpen(false)} aria-label={consultSkill ? 'SKILL相談フォームを閉じる' : '資料請求フォームを閉じる'}>×</button><header><small>{consultSkill ? 'SKILL GUIDE' : 'GUIDE & PRICING'}</small><h2 id="document-modal-title">{consultSkill && skillGuideEnabled ? 'このSKILLについて詳しく知る' : consultSkill ? 'このSKILLについて相談する' : '資料・価格表を受け取る'}</h2><p>{consultSkill && skillGuideEnabled ? `${consultSkill.name}について、ご希望の確認方法を選べます。` : consultSkill ? '選択したSKILLの導入方法や提供範囲について相談できます。' : '必要事項を入力してください。約1分で完了します。'}</p></header>{consultSkill && skillGuideEnabled && ['menu', 'capabilities', 'comparison'].includes(skillGuideStep) ? <SkillInquiryGuide skill={consultSkill} step={skillGuideStep} onBack={() => setSkillGuideStep('menu')} onSelect={(choice) => { trackLpEvent('skill_guide_choice_selected', { skill_id: consultSkill.id, choice }); setSkillGuideStep(choice) }}/>: <DocumentRequestForm selectedSkill={consultSkill} intent={consultSkill && (!skillGuideEnabled || skillGuideStep === 'consultation') ? 'consultation' : 'documents'} />}</section></div>}
      <div className="cinematic-vignette" aria-hidden="true" />
    </main>
  )
}

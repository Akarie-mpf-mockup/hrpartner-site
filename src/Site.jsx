import { fee, support, questions } from './offer'
export const pages = {
  '': [
    '採用マーケティング支援のHRパートナー｜株式会社robottte',
    '求人媒体、人材紹介、自社サイト。応募から入社までを経路ごとに比べ、採用費の配分から求人原稿の制作、入社後の振り返りまで支援します。',
  ],
  'recruitment-marketing': [
    '採用マーケティングの進め方',
    '求職者が仕事を探し始めてから入社するまで、どこで迷い、何を知りたいのか。その答えを求人や採用活動に反映するのが採用マーケティングです。',
  ],
  price: ['月額費用と支援の範囲', fee],
  cases: [
    '応募から採用までの数字の読み方',
    '自社サイトからの応募を例に、面接予約と採用の人数から、次に調べることを考えます。',
  ],
  column: [
    '採用担当者のための読みもの',
    '採用費の見方や求人原稿の書き方を、身近な募集の例でご紹介します。',
  ],
  download: [
    'HRパートナーのサービス紹介資料',
    '支援の進め方や費用の考え方を、社内でのご検討にお使いください。',
  ],
  contact: [
    '無料診断と採用のご相談',
    '募集している職種や勤務地と、今気になっていることをお聞かせください。',
  ],
}
const root = 'https://hrpartner.robottte.com/'
const request =
  'https://robottte-documents-18173134733.asia-northeast1.run.app/request/?services=hr-partner'
const chatLive = import.meta.env.VITE_HRCHAT_LIVE === 'true'
const chat = chatLive
  ? 'https://hrchat.robottte.com/'
  : request.replace('hr-partner', 'hr-chat')
const mail = (topic) =>
  'mailto:support@robottte.com?subject=' +
  encodeURIComponent('HRパートナー｜' + topic) +
  '&body=' +
  encodeURIComponent(
    '会社名：\nお名前：\n職種・勤務地：\n求人や採用ページのURL：\nご相談内容：',
  )
const nav = [
  ['recruitment-marketing', '支援内容'],
  ['cases', '分析例'],
  ['price', '費用'],
  ['column', '読みもの'],
  ['download', '資料請求'],
  ['contact', '無料診断・相談'],
]
const Link = ({ href, children }) => (
  <a className="next" href={href}>
    {children}
    <span aria-hidden="true"> →</span>
  </a>
)
function MapFigure() {
  return (
    <figure>
      <svg
        viewBox="0 0 420 286"
        role="img"
        aria-label="求人媒体、人材紹介、自社サイトから、応募、面接、入社までの経路をたどる図"
      >
        {[
          ['求人媒体', 52, '#00699c'],
          ['人材紹介', 143, '#247662'],
          ['自社サイト', 234, '#ad592b'],
        ].map(([name, y, color], i) => (
          <g key={name}>
            <text x="8" y={y + 6}>
              {name}
            </text>
            <path
              d={`M112 ${y} H149 C197 ${y} 195 ${124 + i * 19} 247 ${124 + i * 19} H394`}
              stroke={color}
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
            {[112, 255, 324, 394].map((x, j) => (
              <circle
                key={x}
                cx={x}
                cy={j ? 124 + i * 19 : y}
                r="6"
                fill="white"
                stroke={color}
                strokeWidth="4"
              />
            ))}
          </g>
        ))}
        {['応募', '面接', '入社'].map((s, i) => (
          <text key={s} x={255 + 69 * i} y="95" textAnchor="middle">
            {s}
          </text>
        ))}
      </svg>
    </figure>
  )
}
function Scope() {
  return (
    <div className="rows">
      {support.map(([h, p], i) => (
        <article key={h}>
          <small>0{i + 1}</small>
          <h3>{h}</h3>
          <p>{p}</p>
        </article>
      ))}
    </div>
  )
}
function FAQs() {
  return questions.map(([q, a]) => (
    <details key={q}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ))
}
function Site({ page }) {
  const path = (key) => (page ? '../' : './') + (key ? key + '/' : '')
  const [title, desc] = pages[page]
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.robottte.com/#organization',
        name: '株式会社robottte',
        url: 'https://www.robottte.com/',
      },
      ...(page
        ? [
            {
              '@type': 'BreadcrumbList',
              itemListElement: ['', page].map((k, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: k ? title : 'HRパートナー',
                item: root + (k ? k + '/' : ''),
              })),
            },
          ]
        : [
            {
              '@type': 'Service',
              name: 'HRパートナー',
              serviceType: '採用マーケティング支援',
              url: root,
              provider: { '@id': 'https://www.robottte.com/#organization' },
            },
            {
              '@type': 'FAQPage',
              mainEntity: questions.map(([name, text]) => ({
                '@type': 'Question',
                name,
                acceptedAnswer: { '@type': 'Answer', text },
              })),
            },
          ]),
    ],
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <header id="top">
        <div>
          <a className="brand" href={path('')}>
            HRパートナー
          </a>
          <nav>
            {nav.map(([k, label]) => (
              <a
                key={k}
                href={path(k)}
                aria-current={k === page ? 'page' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main>
        {!page ? (
          <>
            <section className="intro">
              <div className="wrap">
                <div>
                  <strong>採用マーケティング支援</strong>
                  <h1>
                    入社した人は、
                    <br />
                    どの求人を見て
                    <br />
                    応募したのか。
                  </h1>
                  <p>{desc}</p>
                  <div className="actions">
                    <a className="button" href={path('contact')}>
                      無料診断を申し込む
                    </a>
                    <Link href={path('download')}>資料を請求する</Link>
                  </div>
                </div>
                <MapFigure />
              </div>
            </section>
            <section className="wrap" id="partner">
              <h2>HRパートナーに任せられること</h2>
              <div id="flow">
                <Scope />
              </div>
              <Link href={path('recruitment-marketing')}>
                採用マーケティングの進め方
              </Link>
            </section>
            <section className="tint" id="method">
              <div className="wrap pair">
                <h2 id="forms">
                  応募が減ったとき、
                  <br />
                  最初に見る数字は？
                </h2>
                <div>
                  <p>
                    ある求人媒体の応募が減っていても、自社サイトからの応募が増えているかもしれません。まずは同じ期間で、経路ごとの応募数と採用数を並べてみます。
                  </p>
                  <Link href={path('cases')}>面接予約まで追った例を見る</Link>
                </div>
              </div>
            </section>
            <section className="wrap pair" id="pricing">
              <h2>月額費用の決まり方</h2>
              <div>
                <p>{fee}</p>
                <Link href={path('price')}>費用と依頼先ごとの分担を見る</Link>
              </div>
            </section>
            <section className="wrap pair" id="chat">
              <h2>
                応募前の質問には
                <br />
                HRチャット
              </h2>
              <div>
                <p>
                  「日勤だけでも働けますか？」など、求人を読んだ方が採用ページから質問できます。よくある質問やAIによる回答のほか、採用担当者にも直接相談できます。
                </p>
                <Link href={chat}>
                  {!chatLive
                    ? 'HRチャットの資料を請求する'
                    : 'HRチャットのサイトを見る'}
                </Link>
              </div>
            </section>
            <section className="wrap" id="diagnosis">
              <h2 id="faq">支援範囲と診断についてのご質問</h2>
              <FAQs />
            </section>
          </>
        ) : (
          <div className="wrap inner">
            <a href={path('')}>← HRパートナー</a>
            <h1>
              {page === 'recruitment-marketing' ? (
                <>
                  採用マーケティング<span>の進め方</span>
                </>
              ) : (
                title
              )}
            </h1>
            <p>{desc}</p>
            {page === 'price' && (
              <>
                <h2>見積もりに含める仕事の例</h2>
                <h3>一つの職種で募集を始める場合</h3>
                <p>
                  地域の求人を調べ、採用ページを作ります。応募から入社までの人数をどのくらいの頻度でご報告するかも、事前にご相談します。
                </p>
                <h3>複数の拠点で採用費を見直す場合</h3>
                <p>
                  拠点ごとに応募経路と採用単価を比べます。次の募集でどこに予算を配分するか、定例の打ち合わせでご提案するところまで含めてお見積もりします。
                </p>
                <h2>どこまで任せたいかで変わる依頼先</h2>
                <p>
                  一般的な分担の例です。実際の業務範囲は契約によって異なります。
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>依頼先</th>
                      <th>主に依頼する仕事</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['求人媒体', '求人の掲載や掲載原稿の修正'],
                      ['人材紹介会社', '求人に合う候補者の紹介'],
                      ['採用代行会社', '応募者への連絡や面接日程の調整'],
                      ['採用コンサルティング', '採用計画や選考方法の設計'],
                      [
                        'HRパートナー',
                        '経路ごとの費用の分析、募集ページの制作、応募後の振り返り',
                      ],
                    ].map(([k, v]) => (
                      <tr key={k}>
                        <th scope="row">{k}</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Link href={mail('支援範囲と費用の相談')}>
                  支援範囲と費用をメールで相談する
                </Link>
              </>
            )}
            {page === 'recruitment-marketing' && (
              <>
                <h2>たとえば、夜勤のある職場なら</h2>
                <p>
                  「夜勤は月に何回ですか？」という質問が続いたら、現場の方に実際の回数やシフトの決め方を伺います。求人に勤務例を載せた後も、面接でどんな質問があったかを振り返ります。
                </p>
                <h2>採用担当者と進める仕事</h2>
                <Scope />
                <Link href={path('price')}>支援範囲と費用を見る</Link>
              </>
            )}
            {page === 'cases' && (
              <>
                <h2>自社サイトからの応募を追う例</h2>
                <p>以下は読み方を説明するための架空の人数です。</p>
                <ol>
                  {[
                    '応募した方　50人',
                    '面接を予約した方　30人',
                    '採用が決まった方　5人',
                  ].map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
                <h2>面接を予約しなかった20人への連絡</h2>
                <p>
                  応募の時間帯と最初に連絡した時刻を照らし合わせます。夜間の応募が多い場合は、翌朝の連絡までに面接候補日を案内できるか検討します。
                </p>
                <h2>予約した30人のうち、何人と会えたか</h2>
                <p>
                  予約数だけでは、実際に面接を受けた人数は分かりません。面接前の辞退と面接後の辞退を分けると、日程の案内と面接での説明のどちらを見直すか考えやすくなります。
                </p>
              </>
            )}
            {page === 'column' && (
              <>
                <h2>求人媒体ごとの採用単価の出し方</h2>
                <p>
                  一つの媒体にかけた掲載費を、その媒体から採用した人数で割ります。たとえば掲載費が60万円で3人を採用した場合、掲載費だけで見ると1人あたり20万円です。
                </p>
                <p>
                  応募から入社まで時間がかかるため、同じ期間に応募した方を追って比べます。採用がまだ決まっていない媒体は、面接まで進んだ人数も見ておきます。
                </p>
                <Link href={path('cases')}>面接予約と採用の人数の読み方</Link>
                <h2>勤務条件を求人にどう書くか</h2>
                <p>
                  「シフト制」とだけ書かれていると、求職者は自分の生活に合うか判断しにくいものです。早番と遅番の時刻や、希望休を出す時期まで書くと、働く一日を想像できます。
                </p>
                <Link href={path('recruitment-marketing')}>
                  夜勤についての質問を求人に生かす例
                </Link>
              </>
            )}
            {page === 'download' && (
              <>
                <h2>資料をメールで受け取る</h2>
                <p>
                  資料請求フォームで「HRパートナー」が選択されます。お名前や送付先のメールアドレスを入力してお申し込みください。
                </p>
                <a className="button" href={request}>
                  資料請求フォームへ進む
                </a>
              </>
            )}
            {page === 'contact' && (
              <>
                {[...questions.slice(2), ['支援範囲や費用のご相談', fee]].map(
                  ([q, a], i) => (
                    <section key={q}>
                      <h2>{q}</h2>
                      <p>{a}</p>
                      <Link
                        href={mail(
                          [
                            '無料診断の申し込み',
                            '有料診断の見積もり',
                            '支援範囲と費用の相談',
                          ][i],
                        )}
                      >
                        {
                          [
                            '無料診断を申し込む',
                            '有料診断の見積もりを依頼する',
                            '支援内容を相談する',
                          ][i]
                        }
                        （メール）
                      </Link>
                    </section>
                  ),
                )}
                <p>
                  メールが開かない場合は、support@robottte.com
                  へご連絡ください。
                </p>
              </>
            )}
          </div>
        )}
      </main>
      {page !== 'contact' && (
        <aside id="contact">
          <div className="wrap pair">
            <h2>
              まずは、募集中の求人を
              <br />
              一つお知らせください。
            </h2>
            <div>
              <p>
                無料診断では、公開中の求人や採用サイトを拝見し、最初に見直したい箇所を1枚にまとめます。
              </p>
              <a className="button" href={path('contact')}>
                無料診断・費用のご相談
              </a>
            </div>
          </div>
        </aside>
      )}
      <footer className="wrap">
        <div>
          <b>HRパートナー</b>
          <p>
            運営　<a href="https://www.robottte.com/">株式会社robottte</a>
            <br />
            東京都港区南青山　2021年8月設立
          </p>
        </div>
        <div>
          <a href={chatLive ? chat : path('') + '#chat'}>HRチャット</a>
          <a href="https://hr-monster.io/">HRモンスター</a>
          <a href="https://www.talentkeeper.jp/">タレントキーパー</a>
          <a href="https://hr-monster.io/privacy/">プライバシーポリシー</a>
        </div>
      </footer>
    </>
  )
}
export default Site

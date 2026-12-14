import flow from './flow.html?raw'
import { fee, questions } from './offer'
import { loadArticles } from './articles.mjs'
export const articles = loadArticles()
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
for (const article of articles) pages[`column/${article.slug}`] = [article.title, article.description]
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
function HiringExample() {
  const { applicants, booked, hired, total, period } = results
  return (
    <>
      <h2>自社の採用サイトから応募した方の選考状況</h2>
      <p>
        {period}に介護事業者1社に応募した{total.toLocaleString('ja-JP')}
        人のうち、自社の採用サイトから応募した{applicants}人の選考状況です。
      </p>
      <table className="results">
        <caption>
          応募した{applicants}人のうち、面接を予約した方と採用が決まった方の割合
        </caption>
        <thead>
          <tr>
            <th scope="col">選考の段階</th>
            <th scope="col">人数</th>
            <th scope="col">応募者に占める割合</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['応募', applicants],
            ['面接予約', booked],
            ['採用', hired],
          ].map(([label, count]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{count}人</td>
              <td>
                <div
                  className="ratio"
                  style={{ '--share': (count / applicants) * 100 + '%' }}
                >
                  {((count / applicants) * 100).toFixed(1)}%
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {
        <p className="source">
          出典　「HRパートナーのご紹介」改修版
          9ページ。応募から採用まで同じ方を追った集計です。施策の前後で比較した数字ではありません。
        </p>
      }
      <h2>面接を予約しなかった{applicants - booked}人への連絡</h2>
      <p>
        応募が届いた時刻と、最初に連絡した時刻を比べます。夜間の応募が多い場合は、翌朝の連絡を待たずに面接候補日を案内できるか検討します。
      </p>
      <h2>予約した{booked}人のうち、実際に面接を受けたのは何人か</h2>
      <p>
        面接を予約した人数だけでは、当日何人と会えたかは分かりません。面接前の辞退が多ければ、応募から面接までの日数を調べます。面接後の辞退が多ければ、求人と面接で伝えた勤務条件に違いがなかったかを振り返ります。
      </p>
    </>
  )
}
const results = {
  applicants: 63,
  booked: 29,
  hired: 6,
  total: 1115,
  period: '2025年12月〜2026年11月',
}
const template = flow
  .replace('MONTHLY_FEE', fee)
  .replace('CHAT_LINK', chat.replaceAll('&', '&amp;'))
  .replace(
    'HRチャットの資料</a>',
    chatLive ? 'HRチャット</a>' : 'HRチャットの資料</a>',
  )
  .replace('APPLICANTS', results.applicants)
  .replace('BOOKED', results.booked)
  .replace('HIRED', results.hired)
  .replace('TOTAL_APPS', results.total.toLocaleString('ja-JP'))
  .replace('APP_PERIOD', results.period)

function Site({ page }) {
  const prefix = page ? '../'.repeat(page.split('/').length) : './'
  const path = (key) => prefix + (key ? key + '/' : '')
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
              mainEntity: [
                ...template.matchAll(
                  /<summary>([^<]+)<\/summary><p>([^<]+)<\/p>/g,
                ),
              ].map(([, name, text]) => ({
                '@type': 'Question',
                name,
                acceptedAnswer: { '@type': 'Answer', text },
              })),
            },
          ]),
    ],
  }
  if (!page)
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <div dangerouslySetInnerHTML={{ __html: template }} />
      </>
    )
  const article = articles.find((item) => page === `column/${item.slug}`)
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
          {article ? (
            <article className="article-body" dangerouslySetInnerHTML={{ __html: article.body }} />
          ) : null}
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
              <h2>採用担当者とHRパートナーの分担</h2>
              <table>
                <thead>
                  <tr>
                    <th scope="col">採用担当者から伺うこと</th>
                    <th scope="col">HRパートナーが行うこと</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>いつまでに、どの職種で何人採用したいか</td>
                    <td>
                      地域の求人と現在の応募経路を調べ、優先して募集する職種をご提案します。
                    </td>
                  </tr>
                  <tr>
                    <td>勤務の実例や、面接でよく聞かれること</td>
                    <td>
                      仕事の様子や勤務条件が伝わる求人原稿と採用ページを作ります。
                    </td>
                  </tr>
                  <tr>
                    <td>媒体ごとの費用、応募数、採用数</td>
                    <td>
                      採用経路ごとの費用を比較し、次の募集に向けた予算の配分案をまとめます。
                    </td>
                  </tr>
                </tbody>
              </table>
              <h2>応募前の質問と、入社後の声を求人に生かすには</h2>
              <p>
                たとえば、夜勤を始める時期が気になる方が多いときは、入社した方にも「初めて夜勤に入るまで、どんな研修がありましたか」と伺います。その経験をもとに、研修から独り立ちまでの流れを求人に書き加えます。
              </p>
              <ul className="services">
                <li>
                  <a href={chatLive ? chat : path('') + '#chat'}>HRチャット</a>
                  で、応募前に寄せられた質問を読みます。
                </li>
                <li>
                  <a href="https://hr-monster.io/">HRモンスター</a>
                  で、応募経路ごとに面接予約や採用の人数を比べます。
                </li>
                <li>
                  <a href="https://www.talentkeeper.jp/">タレントキーパー</a>
                  で、入社後のアンケートに寄せられた声を読みます。
                </li>
              </ul>
              <Link href={path('price')}>支援範囲と費用を見る</Link>
            </>
          )}
          {page === 'cases' && <HiringExample />}
          {page === 'column' && (
            <>
              {articles.map((item) => (
                <section key={item.slug}>
                  <h2><a href={`./${item.slug}/`}>{item.title}</a></h2>
                  <p>{item.description}</p>
                </section>
              ))}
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
              <a className="button" href="../#apply">
                試算と診断申込みフォームへ
              </a>
              <h2>初回の打ち合わせで伺うこと</h2>
              <ul>
                <li>募集する職種、採用人数と時期</li>
                <li>
                  求人媒体や人材紹介、自社サイトからどのくらい応募があるか
                </li>
                <li>社内で進める仕事と、外部に任せたい仕事</li>
              </ul>
              <p>
                応募数は、お手元で分かる範囲で結構です。まず一つの求人からでもご相談いただけます。
              </p>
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
                メールが開かない場合は、support@robottte.com へご連絡ください。
              </p>
            </>
          )}
        </div>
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

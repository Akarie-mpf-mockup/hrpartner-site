/* Existing /api/diagnoses contract. No inquiry is sent until the visitor submits. */
(() => {
  const form = document.querySelector('#req');
  const send = form.querySelector('[type=submit]');
  const error = document.querySelector('#f-err');
  let pending = null;
  send.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    error.textContent = '';
    const fail = (message, id) => {
      error.textContent = message;
      document.querySelector(id).focus();
      error.scrollIntoView({block:'nearest'});
    };
    const value = id => document.querySelector(id).value.trim();
    const f = {
      kind:form.querySelector('[name=kind]:checked').value,
      company:value('#f-co'),name:value('#f-nm'),email:value('#f-ml'),
      job:value('#f-jb'),area:value('#f-ar'),bases:value('#f-bs'),
      routes:[...form.querySelectorAll('[name=route]:checked')].map(x=>x.value),
      msg:value('#f-msg'),consent:document.querySelector('#consent').checked
    };
    if (!f.company || !f.name || !f.email) return fail('会社名・ご担当者名・メールアドレスを入力してください。', !f.company?'#f-co':!f.name?'#f-nm':'#f-ml');
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(f.email) || !form.querySelector('#f-ml').validity.valid) return fail('メールアドレスの形式を確認してください。','#f-ml');
    if (f.bases && !/^[1-9]\d{0,5}$/.test(f.bases)) return fail('拠点数は1以上、6桁以内の整数で入力してください。','#f-bs');
    if (!f.consent) return fail('プライバシーポリシーへの同意が必要です。','#consent');
    if (!form.reportValidity()) return;
    const attachment = window.partnerConsultation?.();
    if (attachment) f.msg += (f.msg?'\n\n':'')+'【シミュレーション結果】\n'+attachment.text;
    f.simulation = attachment?.inputs || null;
    if (f.msg.length > 2000) return fail('試算の添付を含めて、ご相談内容を2,000文字以内にしてください。','#f-msg');
    if (!['hrpartner.robottte.com','localhost','127.0.0.1'].includes(location.hostname)) return fail('この画面からは送信できません。本番サイトからご相談ください。','#f-msg');
    const body = JSON.stringify(f);
    if (pending?.body !== body) pending = {body,key:crypto.randomUUID()};
    send.disabled = true; send.textContent = '送信中…';
    form.setAttribute('aria-busy','true');
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),30000);
    try {
      const response = await fetch(location.hostname==='hrpartner.robottte.com'
        ? 'https://robottte-documents-18173134733.asia-northeast1.run.app/api/diagnoses'
        : '/api/diagnoses', {
        method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':pending.key},body,signal:controller.signal
      });
      const receipt = await response.json();
      if (!response.ok || receipt.saved !== true || receipt.id !== pending.key) {
        error.textContent = [400,429].includes(response.status) && typeof receipt.error==='string'
          ? receipt.error : '受付を確認できませんでした。入力内容を変えずに再度お試しください。';
        return;
      }
      const label = f.kind==='有料診断'?'採用戦略プランニング':'採用の現在地レビュー';
      document.querySelector('#done-t').textContent = label+'のご相談を受け付けました。担当者からメールでご連絡します。';
      form.hidden = true;
      const done = document.querySelector('#done'); done.hidden = false; done.tabIndex=-1;
      done.focus(); done.scrollIntoView({block:'center'}); pending = null;
      window.gtag?.('event','diagnosis_complete',{service:'hr-partner'});
    } catch {
      error.textContent='受付を確認できませんでした。もう一度お試しいただくか、support@robottte.com へご連絡ください。';
    } finally {
      clearTimeout(timer); send.disabled=false; send.textContent='入力内容を送信して相談する'; form.removeAttribute('aria-busy');
    }
  });
})();

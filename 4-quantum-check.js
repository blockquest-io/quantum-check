/* BlockQuest quantum exposure check. Public addresses only. Format and checksum checks run in your browser. The on-chain lookup goes through our own API (not logged, not stored), or, if you tick "Check in my browser only", straight from your browser to the public data services. */
(function () {
  'use strict';
  var d = document, lang = d.documentElement.lang === 'he' ? 'he' : 'en';
  var T = {
    en: {
      scan: 'Check address', scanning: 'Checking…', placeholder: 'Paste a public address (Bitcoin or Ethereum)',
      ex: 'Try an example: Bitcoin\u2019s first address',
      e_unrecognized: 'That does not look like a Bitcoin or Ethereum address. Check it for typos. Only public addresses work. Never paste a seed phrase or private key.',
      e_checksum: 'This address has a typo (its checksum fails). Copy it again from your wallet.',
      e_testnet: 'This is a test-network address. This tool checks Bitcoin and Ethereum mainnet only.',
      e_unsupported: 'This address format is not supported yet. We support Bitcoin (starting with 1, 3, bc1q, bc1p) and Ethereum (0x…).',
      e_busy: 'The public data sources are busy right now. Try again in a minute.',
      e_upstream: 'Could not reach the public blockchain data sources. Try again in a minute.',
      e_net: 'Network error. Try again.', e_seed: 'That looks like a seed phrase. Do not paste it anywhere. Stop and keep it private. This tool only needs a public address.',
      lvl_high: 'Exposure: higher', lvl_low: 'Exposure: lower', lvl_empty: 'No coins here', lvl_na: 'Not assessed',
      h_high: 'Public key is visible on-chain', h_low: 'Public key is not visible on-chain', h_empty: 'No coins at this address right now', h_na: 'Smart contract, not assessed',
      f_chain: 'Network', f_type: 'Address type', f_key: 'Public key on-chain', f_yes: 'Yes', f_no: 'No (only a hash)', f_bal: 'Balance', f_tx: 'Transactions seen',
      f_sent: 'Sent a transaction on', f_checked: 'Chains checked', f_na: 'Not applicable',
      bitcoin: 'Bitcoin', evm: 'Ethereum / EVM',
      ty_p2pkh: 'Legacy (P2PKH, starts with 1)', ty_p2sh: 'Script hash (P2SH, starts with 3)', ty_p2wpkh: 'Native SegWit (P2WPKH, bc1q)', ty_p2wsh: 'Native SegWit script (P2WSH, bc1q, long)', ty_p2tr: 'Taproot (P2TR, bc1p)', ty_eoa: 'Ethereum account (key-controlled)', ty_contract: 'Smart contract',
      r_design: 'Taproot addresses contain the public key itself, so the key is visible from the moment coins arrive. This is by design.',
      r_spent: 'This address has spent coins before. Spending reveals the public key on-chain, and it stays visible. A future quantum computer could, in theory, derive the private key from a public key. Coins still here are therefore more exposed than coins on an address that never spent.',
      r_pending: 'A spend from this address is waiting to be confirmed. Spending reveals the public key.',
      r_hidden_btc: 'Only a hash of the key is on-chain, and nothing has been spent from this address. A quantum attacker would first have to break the hash, which is much harder. The key becomes visible when you spend.',
      r_sent: 'This account has sent at least one transaction. Every signed transaction lets anyone recover the public key, and it stays visible. A future quantum computer could, in theory, derive the private key from it.',
      r_hidden_evm: 'None of the chains we checked shows a transaction sent from this address, so only the address (a hash of the key) is public. The key becomes visible with the first transaction you send.',
      r_contract: 'This is a smart contract, not an account controlled by one key. Its safety depends on its code and on the keys of whoever controls it. We cannot assess that here.',
      r_empty: 'There is nothing stored here right now, so nothing is exposed at this address today. If the key is already visible, avoid sending new funds to it.',
      w_label: 'Wallet type (optional)', w_o0: 'Not sure, skip', w_o1: 'Software wallet (app on phone or computer)', w_o2: 'Hardware wallet (dedicated device)', w_o3: 'Exchange or custodial account', w_o4: 'Multisig, smart wallet or business',
      w_t: 'For the wallet type you selected', w_n: 'This is only what you told us. An address does not show what kind of wallet made it, and it stays in your browser: we do not send or store it.',
      w_1: ['Most software wallets can create a fresh receiving address for each payment. If yours has that setting, keep it on, and avoid giving out the same address twice.', 'Keep the app updated and watch its release notes for post-quantum changes.'],
      w_2: ['A hardware wallet protects the private key from malware. It does not change what is public on-chain: reusing an address on a hardware wallet exposes the key in the same way.', 'Use fresh addresses from the device, and watch the vendor for firmware or app updates that add post-quantum support.'],
      w_3: ['On an exchange, the exchange holds the keys, and a deposit address may be shared or reused by the platform. Exposure depends on how it manages its wallets.', 'You can ask the exchange what its post-quantum plan is. There is no need to move funds in a hurry.'],
      w_4: ['A multisig or smart wallet is only as strong as the keys of its signers. Check each signer\u2019s address and key type, not only the shared address.', 'For a business, write down where the keys live, who holds them and which vendors are involved, so a later migration is planned and not rushed.'],
      todo: 'What you can do',
      a_common_high: 'No need to panic. No quantum computer can do this today, and nobody knows when one will.',
      a_btc_spent: ['If the amount matters to you, move it to a new address from a wallet you control, and do not reuse that address.', 'When you move funds, send the whole balance in one transaction and send any change to a new address, so nothing stays on the exposed one.', 'A new native SegWit (bc1q) address keeps its key hidden until the first time you spend from it.', 'Follow Bitcoin\u2019s post-quantum proposals (for example BIP-360, still a draft) and your wallet\u2019s announcements.'],
      a_btc_tr: ['Taproot always puts the key on-chain, so another Taproot address will not change this.', 'If this matters to you, a native SegWit (bc1q) address keeps its key hidden until the first spend.', 'Follow Bitcoin\u2019s post-quantum proposals (for example BIP-360, still a draft) and your wallet\u2019s announcements.'],
      a_btc_low: ['Keep it that way: do not reuse the address. A spend reveals the key, so send the whole balance in one transaction and send change to a new address.', 'Follow Bitcoin\u2019s post-quantum proposals (for example BIP-360, still a draft) and your wallet\u2019s announcements.'],
      a_evm_high: ['Moving funds to a new address that has never sent a transaction hides the key again, but only until its first send. It buys time. It does not fix the problem.', 'The lasting fix has to come from Ethereum and wallets (post-quantum signatures). The Ethereum Foundation tracks this at pq.ethereum.org.', 'Keep large long-term holdings on addresses you rarely send from.'],
      a_evm_low: ['This is the better state: only the hash is public. Remember that your first outgoing transaction exposes the key.', 'The same key works on other EVM chains. A transaction on any of them exposes it everywhere.', 'The Ethereum Foundation tracks post-quantum plans at pq.ethereum.org.'],
      a_none: ['Nothing to do for this address right now. If you reuse it later, check it again.'],
      a_contract: ['Check who controls the contract and how it signs. For a multisig or smart wallet, review its signers\u2019 addresses too.'],
      unc_t: 'How sure is this?',
      unc: 'This shows exposure, not a prediction. Nobody knows when, or whether, a quantum computer able to break these keys will exist. Research estimates keep falling and standards bodies plan for the 2030s. This is not financial advice. Data comes from public blockchain sources and can be up to 10 minutes old.',
      evm_scope: 'Balance is ETH on Ethereum only. Tokens are not included. We also checked Base, Arbitrum, Optimism and Polygon for sent transactions, because the same key is used there.',
      more: 'Read the explainer', share_t: 'Share this result', share_d: 'The image shows only the address type and exposure level, never the address.', dl: 'Download image', cp: 'Copy text', copied: 'Copied',
      share_text: 'I checked my wallet for quantum exposure on BlockQuest. It takes 10 seconds and only needs a public address:',
      mail_t: 'Optional: get updates', mail_d: 'We email you when something important changes about quantum risk for Bitcoin and Ethereum wallets, such as new standards or wallet support. No per-address report is sent, because we never keep your address.',
      mail_chk: 'I agree to receive these emails. We store only my email address, the date, my language, and the network and exposure level of this result, never the address. I can unsubscribe at any time.',
      mail_btn: 'Subscribe', mail_ok: 'Thanks. You are on the list.', mail_err: 'Please enter a valid email and tick the box.',
      biz_t: 'Do you accept crypto payments in a business?', biz_d: 'We review stablecoin payment setups: keys, signing, vendors and a plan for post-quantum migration.', biz_b: 'Talk to us',
      card_title: 'Quantum exposure check', card_url: 'blockquest.io'
    },
    he: {
      scan: 'בדיקת כתובת', scanning: 'בודק…', placeholder: 'הדביקו כתובת ציבורית (ביטקוין או אתריום)',
      ex: 'לדוגמה: הכתובת הראשונה של ביטקוין',
      e_unrecognized: 'זה לא נראה כמו כתובת ביטקוין או אתריום. בדקו שאין טעות הקלדה. עובדים רק עם כתובות ציבוריות. לעולם אל תדביקו ביטוי סיסמה (seed) או מפתח פרטי.',
      e_checksum: 'יש טעות בכתובת הזו (סכום הביקורת נכשל). העתיקו אותה שוב מהארנק.',
      e_testnet: 'זו כתובת ברשת בדיקה. הכלי בודק רק את הרשתות הראשיות של ביטקוין ואתריום.',
      e_unsupported: 'פורמט הכתובת הזה עדיין לא נתמך. אנחנו תומכים בביטקוין (שמתחילות ב-1, 3, ‏bc1q, ‏bc1p) ובאתריום (‏0x…).',
      e_busy: 'מקורות המידע הציבוריים עמוסים כרגע. נסו שוב בעוד דקה.',
      e_upstream: 'לא הצלחנו להגיע למקורות המידע הציבוריים של הבלוקצ׳יין. נסו שוב בעוד דקה.',
      e_net: 'שגיאת רשת. נסו שוב.', e_seed: 'זה נראה כמו ביטוי סיסמה (seed). אל תדביקו אותו בשום מקום ושמרו עליו בסוד. הכלי צריך רק כתובת ציבורית.',
      lvl_high: 'חשיפה: גבוהה יותר', lvl_low: 'חשיפה: נמוכה יותר', lvl_empty: 'אין כאן מטבעות', lvl_na: 'לא נבדק',
      h_high: 'המפתח הציבורי גלוי בבלוקצ׳יין', h_low: 'המפתח הציבורי לא גלוי בבלוקצ׳יין', h_empty: 'אין כרגע מטבעות בכתובת הזו', h_na: 'חוזה חכם, לא נבדק',
      f_chain: 'רשת', f_type: 'סוג כתובת', f_key: 'מפתח ציבורי בבלוקצ׳יין', f_yes: 'כן', f_no: 'לא (רק האש)', f_bal: 'יתרה', f_tx: 'עסקאות שנראו',
      f_sent: 'נשלחה עסקה ב', f_checked: 'רשתות שנבדקו', f_na: 'לא רלוונטי',
      bitcoin: 'ביטקוין', evm: 'אתריום / EVM',
      ty_p2pkh: 'ישנה (P2PKH, מתחילה ב-1)', ty_p2sh: 'האש של סקריפט (P2SH, מתחילה ב-3)', ty_p2wpkh: 'Native SegWit‏ (P2WPKH, ‏bc1q)', ty_p2wsh: 'סקריפט Native SegWit‏ (P2WSH, ‏bc1q, ארוכה)', ty_p2tr: 'Taproot‏ (P2TR, ‏bc1p)', ty_eoa: 'חשבון אתריום (בשליטת מפתח)', ty_contract: 'חוזה חכם',
      r_design: 'כתובות Taproot מכילות את המפתח הציבורי עצמו, ולכן המפתח גלוי מרגע שמטבעות מגיעים אליה. זה חלק מהעיצוב.',
      r_spent: 'מהכתובת הזו כבר הוצאו מטבעות. הוצאה חושפת את המפתח הציבורי בבלוקצ׳יין, והוא נשאר גלוי. מחשב קוונטי עתידי יוכל, בתיאוריה, לחשב את המפתח הפרטי מתוך מפתח ציבורי. לכן מטבעות שעדיין נמצאים כאן חשופים יותר ממטבעות בכתובת שמעולם לא הוציאה.',
      r_pending: 'הוצאה מהכתובת הזו ממתינה לאישור. הוצאה חושפת את המפתח הציבורי.',
      r_hidden_btc: 'בבלוקצ׳יין מופיע רק האש של המפתח, ומהכתובת הזו לא הוצא דבר. תוקף קוונטי יצטרך קודם לשבור את ההאש, וזה קשה בהרבה. המפתח נחשף כשמוציאים כסף.',
      r_sent: 'החשבון הזה שלח לפחות עסקה אחת. כל עסקה חתומה מאפשרת לכל אחד לשחזר את המפתח הציבורי, והוא נשאר גלוי. מחשב קוונטי עתידי יוכל, בתיאוריה, לחשב ממנו את המפתח הפרטי.',
      r_hidden_evm: 'באף אחת מהרשתות שבדקנו לא נשלחה עסקה מהכתובת הזו, ולכן רק הכתובת (האש של המפתח) ציבורית. המפתח ייחשף עם העסקה הראשונה שתשלחו.',
      r_contract: 'זה חוזה חכם, ולא חשבון שנשלט במפתח אחד. הביטחון שלו תלוי בקוד ובמפתחות של מי ששולט בו. אי אפשר להעריך זאת כאן.',
      r_empty: 'אין כרגע כלום בכתובת הזו, ולכן היום שום דבר לא חשוף בה. אם המפתח כבר גלוי, כדאי לא לשלוח אליה כספים חדשים.',
      w_label: 'סוג ארנק (אופציונלי)', w_o0: 'לא בטוח/ה, לדלג', w_o1: 'ארנק תוכנה (אפליקציה בנייד או במחשב)', w_o2: 'ארנק חומרה (מכשיר ייעודי)', w_o3: 'בורסה או חשבון משמורת', w_o4: 'ארנק מרובה חתימות, ארנק חכם או עסק',
      w_t: 'לסוג הארנק שבחרתם', w_n: 'זה רק מה שאמרתם לנו. כתובת לא מראה איזה סוג ארנק יצר אותה, והבחירה נשארת בדפדפן שלכם: אנחנו לא שולחים ולא שומרים אותה.',
      w_1: ['ברוב ארנקי התוכנה אפשר ליצור כתובת קבלה חדשה לכל תשלום. אם יש לארנק שלכם הגדרה כזו, השאירו אותה פעילה, ואל תמסרו את אותה כתובת פעמיים.', 'שמרו על האפליקציה מעודכנת ועקבו אחרי הערות הגרסה לשינויים פוסט-קוונטיים.'],
      w_2: ['ארנק חומרה מגן על המפתח הפרטי מפני נוזקות. הוא לא משנה מה ציבורי בבלוקצ׳יין: שימוש חוזר בכתובת בארנק חומרה חושף את המפתח באותו אופן.', 'השתמשו בכתובות חדשות מהמכשיר, ועקבו אחרי היצרן לעדכוני קושחה או אפליקציה שמוסיפים תמיכה פוסט-קוונטית.'],
      w_3: ['בבורסה, הבורסה מחזיקה את המפתחות, וכתובת הפקדה יכולה להיות משותפת או בשימוש חוזר אצל הפלטפורמה. החשיפה תלויה באופן שבו היא מנהלת את הארנקים שלה.', 'אפשר לשאול את הבורסה מה התוכנית הפוסט-קוונטית שלה. אין צורך להעביר כספים בחופזה.'],
      w_4: ['ארנק מרובה חתימות או ארנק חכם חזק רק כמו המפתחות של החותמים שלו. בדקו את הכתובת וסוג המפתח של כל חותם, ולא רק את הכתובת המשותפת.', 'בעסק, רשמו איפה המפתחות נמצאים, מי מחזיק בהם ואילו ספקים מעורבים, כדי שמעבר עתידי יהיה מתוכנן ולא נמהר.'],
      todo: 'מה אפשר לעשות',
      a_common_high: 'אין סיבה לפאניקה. אף מחשב קוונטי לא יכול לעשות זאת היום, ואף אחד לא יודע מתי יהיה כזה.',
      a_btc_spent: ['אם הסכום חשוב לכם, העבירו אותו לכתובת חדשה מארנק שאתם שולטים בו, ואל תשתמשו שוב באותה כתובת.', 'כשמעבירים, שלחו את כל היתרה בעסקה אחת ואת העודף לכתובת חדשה, כדי שלא יישאר דבר בכתובת החשופה.', 'כתובת Native SegWit חדשה (‏bc1q) שומרת על המפתח מוסתר עד ההוצאה הראשונה ממנה.', 'עקבו אחרי ההצעות הפוסט-קוונטיות של ביטקוין (למשל BIP-360, שעדיין טיוטה) ואחרי הודעות הארנק שלכם.'],
      a_btc_tr: ['Taproot תמיד מציבה את המפתח בבלוקצ׳יין, ולכן כתובת Taproot אחרת לא תשנה זאת.', 'אם זה חשוב לכם, כתובת Native SegWit‏ (bc1q) שומרת על המפתח מוסתר עד ההוצאה הראשונה.', 'עקבו אחרי ההצעות הפוסט-קוונטיות של ביטקוין (למשל BIP-360, שעדיין טיוטה) ואחרי הודעות הארנק שלכם.'],
      a_btc_low: ['כדאי לשמור על המצב הזה: לא להשתמש שוב באותה כתובת. הוצאה חושפת את המפתח, ולכן שלחו את כל היתרה בעסקה אחת ואת העודף לכתובת חדשה.', 'עקבו אחרי ההצעות הפוסט-קוונטיות של ביטקוין (למשל BIP-360, שעדיין טיוטה) ואחרי הודעות הארנק שלכם.'],
      a_evm_high: ['העברת כספים לכתובת חדשה שמעולם לא שלחה עסקה מסתירה שוב את המפתח, אבל רק עד השליחה הראשונה. זה קונה זמן ולא פותר את הבעיה.', 'הפתרון לטווח ארוך צריך לבוא מאתריום ומהארנקים (חתימות פוסט-קוונטיות). קרן אתריום עוקבת אחרי זה ב-pq.ethereum.org.', 'כדאי להחזיק החזקות גדולות לטווח ארוך בכתובות ששולחים מהן לעיתים רחוקות.'],
      a_evm_low: ['זה המצב הטוב יותר: רק ההאש ציבורי. זכרו שהעסקה היוצאת הראשונה חושפת את המפתח.', 'אותו מפתח עובד גם ברשתות EVM אחרות. עסקה באחת מהן חושפת אותו בכולן.', 'קרן אתריום עוקבת אחרי תוכניות פוסט-קוונטיות ב-pq.ethereum.org.'],
      a_none: ['אין מה לעשות בכתובת הזו כרגע. אם תשתמשו בה שוב בהמשך, בדקו אותה מחדש.'],
      a_contract: ['בדקו מי שולט בחוזה ואיך הוא חותם. בחוזה מרובה חותמים או בארנק חכם, בדקו גם את כתובות החותמים.'],
      unc_t: 'עד כמה זה בטוח?',
      unc: 'זו הערכת חשיפה ולא תחזית. אף אחד לא יודע מתי, ואם בכלל, יהיה מחשב קוונטי שיוכל לשבור את המפתחות האלה. אומדני המחקר ממשיכים לרדת וגופי התקינה מתכננים לשנות ה-2030. זה לא ייעוץ פיננסי. הנתונים באים ממקורות בלוקצ׳יין ציבוריים ויכולים להיות מבוגרים עד 10 דקות.',
      evm_scope: 'היתרה היא ETH באתריום בלבד. טוקנים לא נכללים. בדקנו גם ב-Base, ‏Arbitrum, ‏Optimism ו-Polygon אם נשלחו עסקאות, כי שם משתמשים באותו מפתח.',
      more: 'לקריאת ההסבר', share_t: 'שיתוף התוצאה', share_d: 'התמונה מציגה רק את סוג הכתובת ורמת החשיפה, אף פעם לא את הכתובת.', dl: 'הורדת תמונה', cp: 'העתקת טקסט', copied: 'הועתק',
      share_text: 'בדקתי את הארנק שלי לחשיפה קוונטית ב-BlockQuest. לוקח 10 שניות וצריך רק כתובת ציבורית:',
      mail_t: 'אופציונלי: עדכונים במייל', mail_d: 'נשלח מייל כשמשהו חשוב משתנה בסיכון הקוונטי לארנקי ביטקוין ואתריום, למשל תקנים חדשים או תמיכה בארנקים. לא נשלח דוח לכל כתובת, כי אנחנו לא שומרים את הכתובת שלכם.',
      mail_chk: 'אני מסכים/ה לקבל מיילים כאלה. נשמרים רק כתובת המייל שלי, התאריך, השפה, והרשת ורמת החשיפה של התוצאה הזו, אף פעם לא הכתובת. אפשר להסיר את עצמי בכל רגע.',
      mail_btn: 'הרשמה', mail_ok: 'תודה. נרשמתם.', mail_err: 'הזינו כתובת מייל תקינה וסמנו את התיבה.',
      biz_t: 'מקבלים תשלומי קריפטו בעסק?', biz_d: 'אנחנו בודקים הקמות של תשלומי סטייבלקוין: מפתחות, חתימה, ספקים ותוכנית למעבר פוסט-קוונטי.', biz_b: 'דברו איתנו',
      card_title: 'בדיקת חשיפה קוונטית', card_url: 'blockquest.io'
    }
  };
  Object.assign(T.en, {
    mail_d: 'We email you when something important changes about quantum risk for Bitcoin, Ethereum and USDT wallets, such as new standards or wallet support. No per-address report is sent, because we never keep your address.',
    placeholder: 'Paste a public address (Bitcoin, Ethereum or Tron)',
    e_unrecognized: 'That does not look like a Bitcoin, Ethereum or Tron address. Check it for typos. Only public addresses work. Never paste a seed phrase or private key.',
    e_unsupported: 'This address format is not supported yet. We support Bitcoin (starting with 1, 3, bc1q, bc1p), Ethereum (0x…) and Tron (T…).',
    e_testnet: 'This is a test-network address. This tool checks mainnet only.',
    lvl_high: 'Exposed on-chain today', lvl_low: 'Not exposed today',
    h_high: 'The public key is visible on-chain today', h_low: 'The public key is not visible on-chain today',
    tron: 'Tron', ty_tron: 'Tron account (T…)',
    f_trx: 'TRX balance', f_usdt: 'USDT balance',
    r_hidden_tron: 'No transaction sent from this account was found on Tron, so only the address (a hash of the key) is public. The key becomes visible with the first transaction you send.',
    change_note: 'This can change. Any spend from this address, or reusing it, can reveal the key. A result of "not exposed today" is a snapshot, not a guarantee.',
    evm_scope: 'Balance is ETH on Ethereum, and USDT on Ethereum is shown separately. Other tokens are not included. We also checked Base, Arbitrum, Optimism and Polygon for sent transactions, because the same key is used there.',
    tron_scope: 'Tron: an account that has sent any transaction has its public key exposed, because every signature reveals it. A receive-only account shows only the address. Balances are TRX and USDT (TRC-20). Other tokens are not included.',
    a_tron_high: ['This account has sent a transaction, so its public key is visible and stays visible. Moving funds to a new account that has never sent a transaction hides the key again, but only until that account\u2019s first send.', 'If you take payments or hold USDT for a business, use a separate fresh receive-only address for each customer or invoice, and sweep funds to your main address in planned batches.', 'The lasting fix has to come from the chain and from wallets (post-quantum signatures). Ask your wallet or payment provider what their plan is.'],
    a_tron_low: ['Only the address (a hash of the key) is public. The first transaction you send from it reveals the key.', 'If this address receives customer payments, avoid sending from it. Sweep funds with a process you control, to addresses you have not used before.', 'Ask your wallet or payment provider about their post-quantum plan.'],
    w_o1: 'Software wallet (for example Exodus, MetaMask, Trust Wallet)', w_o2: 'Hardware wallet (for example Ledger, Trezor)', w_o3: 'Exchange or custodial account (for example Binance, Coinbase, Kraken)', w_o5: 'Payment processor or merchant setup (for example BTCPay Server)',
    w_1: ['Where your wallet has a "new address" or "new account" option, use it for each payment. Bitcoin wallets usually do. On Ethereum and Tron the account has one address, so its key is exposed after the first send.', 'Keep the app updated and read its release notes for post-quantum changes.', 'Keep your recovery phrase offline. Never type it into a website, including this one.'],
    w_2: ['A hardware wallet protects the private key from malware. It does not change what is public on-chain: reusing an address on a hardware wallet exposes the key in the same way.', 'Create fresh addresses in the wallet app that pairs with the device, and check each new address on the device screen before you receive or send.', 'Watch the vendor for firmware or app updates that add post-quantum support.'],
    w_3: ['On an exchange, the exchange holds the keys, and a deposit address may be shared or reused by the platform. Exposure depends on how it manages its wallets.', 'The address you pasted is only useful here if it is one you control, such as a withdrawal address. Check that one.', 'You can ask the exchange what its post-quantum plan is. There is no need to move funds in a hurry.'],
    w_5: ['If your payment server creates a fresh address for each invoice (BTCPay Server does this for Bitcoin), receive-only addresses stay "not exposed" until you spend from them. Sweep in planned batches, not address by address.', 'On Ethereum and Tron, an account that has sent once is exposed. Keep the accounts you receive on apart from the accounts you pay out from.', 'Write down who holds the keys, which vendors can sign, and how you would migrate. The list check on this page covers a full set of your addresses at once.'],
    src_t: 'Data and sources', src_asof: 'as of', src_btc: 'mempool.space (blockstream.info as backup)', src_evm: 'public Ethereum and L2 nodes (publicnode.com)', src_tron: 'TronGrid (api.trongrid.io)',
    src_server: 'We looked this up for you through our server. The address is not logged or stored.', src_browser: 'Looked up directly from your browser. The address went to those public services, not to us.',
    unc: 'This shows exposure, not a prediction. Nobody knows when, or whether, a quantum computer able to break these keys will exist. NIST\u2019s final transition report (IR 8547, 27 October 2026) sets out how to move off quantum-vulnerable algorithms, and U.S. Executive Order 14412 requires federal high-value systems to migrate by 2030 for key establishment and 2031 for digital signatures (source: nist.gov news, 27 October 2026). This is not financial advice. Blockchain data comes from public sources and can be a few minutes old.',
    mode_l: 'Check in my browser only', mode_d: 'Off: we look the address up for you through our server, with no logging and no storage. On: your browser calls the public data services directly, so the address never reaches us. Those services will see it and your IP address.',
    warn_seed: 'Never paste a seed phrase or private key. This tool needs a public address only.',
    batch_t: 'Check a whole list of addresses', batch_d: 'For treasuries, merchants and payment teams. Paste or upload your public addresses, one per line or comma-separated. The list is read in your browser, and the results table stays there. Up to 100 addresses per run.',
    batch_ph: 'bc1q…\n0x…\nT…', batch_btn: 'Check the list', batch_file: 'Or upload a CSV or text file',
    batch_prog: 'Checked {n} of {m}', batch_dl: 'Download results (CSV)', batch_limit: 'Only the first 100 addresses were checked.', batch_skipped: '{n} entries were skipped because they are too short to be addresses.',
    batch_none: 'No addresses found in the text.', batch_h_addr: 'Address', batch_h_net: 'Network', batch_h_type: 'Type', batch_h_status: 'Status', batch_h_bal: 'Balance',
    batch_bad: 'Not recognized', batch_fail: 'Lookup failed', batch_sum: '{x} exposed on-chain today, {y} not exposed today, {z} empty, other or failed.',
    st_high: 'Exposed on-chain today', st_low: 'Not exposed today', st_empty: 'No coins here', st_na: 'Not assessed (smart contract)',
    batch_cta_t: 'Holding customer funds or a treasury on-chain?', batch_cta_d: 'Exposure is one input. We design and run blockchain payment infrastructure for businesses: key custody and signing, address policy, reconciliation and a post-quantum migration plan.', batch_cta_b: 'Talk to us about your setup',
    biz_t: 'Running payments on-chain for a business?', biz_d: 'Exposure is one question. The bigger one is how your business receives, holds and pays out USDT and BTC: keys, signing, address policy, reconciliation, vendors and a post-quantum plan. We design and run blockchain payment infrastructure for businesses.', biz_b: 'Talk to us about payment infrastructure'
  });
  Object.assign(T.he, {
    mail_d: 'נשלח מייל כשמשהו חשוב משתנה בסיכון הקוונטי לארנקי ביטקוין, אתריום ו-USDT, למשל תקנים חדשים או תמיכה בארנקים. לא נשלח דוח לכל כתובת, כי אנחנו לא שומרים את הכתובת.',
    placeholder: 'הדביקו כתובת ציבורית (ביטקוין, אתריום או טרון)',
    e_unrecognized: 'זה לא נראה כמו כתובת ביטקוין, אתריום או טרון. בדקו שאין טעות הקלדה. עובדים רק עם כתובות ציבוריות. לעולם אל תדביקו ביטוי סיסמה (seed) או מפתח פרטי.',
    e_unsupported: 'פורמט הכתובת הזה עדיין לא נתמך. אנחנו תומכים בביטקוין (שמתחילות ב-1, 3, ‏bc1q, ‏bc1p), באתריום (‏0x…) ובטרון (‏T…).',
    e_testnet: 'זו כתובת ברשת בדיקה. הכלי בודק רק רשתות ראשיות.',
    lvl_high: 'חשוף בבלוקצ׳יין היום', lvl_low: 'לא חשוף היום',
    h_high: 'המפתח הציבורי גלוי בבלוקצ׳יין היום', h_low: 'המפתח הציבורי לא גלוי בבלוקצ׳יין היום',
    tron: 'טרון', ty_tron: 'חשבון טרון (‏T…)',
    f_trx: 'יתרת TRX', f_usdt: 'יתרת USDT',
    r_hidden_tron: 'לא נמצאה בטרון עסקה ששלח החשבון הזה, ולכן רק הכתובת (האש של המפתח) ציבורית. המפתח ייחשף עם העסקה הראשונה שתשלחו.',
    change_note: 'זה יכול להשתנות. כל הוצאה מהכתובת, או שימוש חוזר בה, עלולים לחשוף את המפתח. התוצאה ״לא חשוף היום״ היא תמונת מצב ולא הבטחה.',
    evm_scope: 'היתרה היא ETH באתריום, ו-USDT באתריום מוצג בנפרד. טוקנים אחרים לא נכללים. בדקנו גם ב-Base, ‏Arbitrum, ‏Optimism ו-Polygon אם נשלחו עסקאות, כי שם משתמשים באותו מפתח.',
    tron_scope: 'טרון: חשבון ששלח עסקה כלשהי חשוף, כי כל חתימה חושפת את המפתח הציבורי. חשבון שרק מקבל מציג רק את הכתובת. היתרות הן TRX ו-USDT (‏TRC-20). טוקנים אחרים לא נכללים.',
    a_tron_high: ['החשבון הזה שלח עסקה, ולכן המפתח הציבורי שלו גלוי ויישאר גלוי. העברת כספים לחשבון חדש שמעולם לא שלח עסקה מסתירה שוב את המפתח, אבל רק עד השליחה הראשונה שלו.', 'אם אתם מקבלים תשלומים או מחזיקים USDT עבור עסק, השתמשו בכתובת קבלה חדשה נפרדת לכל לקוח או חשבונית, ואספו את הכספים לכתובת הראשית שלכם במנות מתוכננות.', 'הפתרון לטווח ארוך צריך לבוא מהרשת ומהארנקים (חתימות פוסט-קוונטיות). שאלו את הארנק או ספק התשלומים מה התוכנית שלהם.'],
    a_tron_low: ['רק הכתובת (האש של המפתח) ציבורית. העסקה הראשונה שתשלחו ממנה תחשוף את המפתח.', 'אם הכתובת הזו מקבלת תשלומי לקוחות, הימנעו משליחה ממנה. אספו את הכספים בתהליך שאתם שולטים בו, לכתובות שלא השתמשתם בהן קודם.', 'שאלו את הארנק או ספק התשלומים לגבי התוכנית הפוסט-קוונטית שלהם.'],
    w_o1: 'ארנק תוכנה (למשל Exodus, ‏MetaMask, ‏Trust Wallet)', w_o2: 'ארנק חומרה (למשל Ledger, ‏Trezor)', w_o3: 'בורסה או חשבון משמורת (למשל Binance, ‏Coinbase, ‏Kraken)', w_o5: 'מערכת סליקה או הקמת סוחר (למשל BTCPay Server)',
    w_1: ['אם בארנק שלכם יש אפשרות ״כתובת חדשה״ או ״חשבון חדש״, השתמשו בה לכל תשלום. בארנקי ביטקוין זה בדרך כלל קיים. באתריום ובטרון לחשבון יש כתובת אחת, ולכן המפתח נחשף אחרי השליחה הראשונה.', 'שמרו על האפליקציה מעודכנת ועקבו אחרי הערות הגרסה שלה לשינויים פוסט-קוונטיים.', 'שמרו את ביטוי השחזור מחוץ למחשב. לעולם אל תקלידו אותו באתר, כולל האתר הזה.'],
    w_2: ['ארנק חומרה מגן על המפתח הפרטי מפני נוזקות. הוא לא משנה מה ציבורי בבלוקצ׳יין: שימוש חוזר בכתובת בארנק חומרה חושף את המפתח באותו אופן.', 'צרו כתובות חדשות באפליקציית הארנק שמחוברת למכשיר, ובדקו כל כתובת חדשה על מסך המכשיר לפני שמקבלים או שולחים.', 'עקבו אחרי היצרן לעדכוני קושחה או אפליקציה שמוסיפים תמיכה פוסט-קוונטית.'],
    w_3: ['בבורסה, הבורסה מחזיקה את המפתחות, וכתובת הפקדה יכולה להיות משותפת או בשימוש חוזר אצל הפלטפורמה. החשיפה תלויה באופן שבו היא מנהלת את הארנקים שלה.', 'הכתובת שהדבקתם שימושית כאן רק אם היא כתובת שאתם שולטים בה, למשל כתובת משיכה. בדקו אותה.', 'אפשר לשאול את הבורסה מה התוכנית הפוסט-קוונטית שלה. אין צורך להעביר כספים בחופזה.'],
    w_5: ['אם שרת התשלומים שלכם יוצר כתובת חדשה לכל חשבונית (BTCPay Server עושה זאת בביטקוין), כתובות שרק מקבלות נשארות ״לא חשופות״ עד שמוציאים מהן כסף. אספו כספים במנות מתוכננות, ולא כתובת אחר כתובת.', 'באתריום ובטרון חשבון ששלח פעם אחת חשוף. הפרידו בין החשבונות שמקבלים אליהם לחשבונות שמשלמים מהם.', 'רשמו מי מחזיק במפתחות, אילו ספקים יכולים לחתום ואיך תעברו בהמשך. בדיקת הרשימה בעמוד הזה בודקת קבוצה שלמה של כתובות בבת אחת.'],
    src_t: 'נתונים ומקורות', src_asof: 'נכון ל', src_btc: 'mempool.space (ו-blockstream.info כגיבוי)', src_evm: 'צמתים ציבוריים של אתריום ורשתות L2 (‏publicnode.com)', src_tron: 'TronGrid (‏api.trongrid.io)',
    src_server: 'חיפשנו את זה עבורכם דרך השרת שלנו. הכתובת לא נרשמת ולא נשמרת.', src_browser: 'החיפוש בוצע ישירות מהדפדפן שלכם. הכתובת נשלחה לשירותים הציבוריים האלה ולא אלינו.',
    unc: 'זו הערכת חשיפה ולא תחזית. אף אחד לא יודע מתי, ואם בכלל, יהיה מחשב קוונטי שיוכל לשבור את המפתחות האלה. דוח המעבר הסופי של NIST (‏IR 8547, ‏27 באוקטובר 2026) מתאר איך עוברים מאלגוריתמים פגיעים לקוונטי, וצו נשיאותי 14412 בארה״ב מחייב מערכות פדרליות בעלות ערך גבוה לעבור עד 2030 בהסכמת מפתחות ועד 2031 בחתימות דיגיטליות (מקור: nist.gov, ‏27 באוקטובר 2026). זה לא ייעוץ פיננסי. נתוני הבלוקצ׳יין מגיעים ממקורות ציבוריים ויכולים להיות מאחרים בכמה דקות.',
    mode_l: 'בדיקה בדפדפן שלי בלבד', mode_d: 'כבוי: אנחנו מחפשים את הכתובת עבורכם דרך השרת שלנו, בלי רישום ובלי שמירה. פעיל: הדפדפן שלכם פונה ישירות לשירותי הנתונים הציבוריים, והכתובת לא מגיעה אלינו. השירותים האלה יראו אותה ואת כתובת ה-IP שלכם.',
    warn_seed: 'לעולם אל תדביקו ביטוי סיסמה (seed) או מפתח פרטי. הכלי צריך רק כתובת ציבורית.',
    batch_t: 'בדיקת רשימה שלמה של כתובות', batch_d: 'לגזברויות, לסוחרים ולצוותי תשלומים. הדביקו או העלו את הכתובות הציבוריות שלכם, כתובת בכל שורה או מופרדות בפסיקים. הרשימה נקראת בדפדפן שלכם וטבלת התוצאות נשארת בו. עד 100 כתובות בכל הרצה.',
    batch_ph: 'bc1q…\n0x…\nT…', batch_btn: 'בדיקת הרשימה', batch_file: 'או העלו קובץ CSV או טקסט',
    batch_prog: 'נבדקו {n} מתוך {m}', batch_dl: 'הורדת התוצאות (CSV)', batch_limit: 'נבדקו רק 100 הכתובות הראשונות.', batch_skipped: '{n} פריטים דולגו כי הם קצרים מדי מכדי להיות כתובות.',
    batch_none: 'לא נמצאו כתובות בטקסט.', batch_h_addr: 'כתובת', batch_h_net: 'רשת', batch_h_type: 'סוג', batch_h_status: 'מצב', batch_h_bal: 'יתרה',
    batch_bad: 'לא זוהתה', batch_fail: 'החיפוש נכשל', batch_sum: '{x} חשופות בבלוקצ׳יין היום, {y} לא חשופות היום, {z} ריקות, אחרות או שנכשלו.',
    st_high: 'חשוף בבלוקצ׳יין היום', st_low: 'לא חשוף היום', st_empty: 'אין כאן מטבעות', st_na: 'לא נבדק (חוזה חכם)',
    batch_cta_t: 'מחזיקים כספי לקוחות או קופה בבלוקצ׳יין?', batch_cta_d: 'החשיפה היא נתון אחד. אנחנו מתכננים ומפעילים תשתית תשלומים בבלוקצ׳יין לעסקים: שמירת מפתחות וחתימה, מדיניות כתובות, התאמות ותוכנית מעבר פוסט-קוונטי.', batch_cta_b: 'דברו איתנו על ההקמה שלכם',
    biz_t: 'מפעילים תשלומים בבלוקצ׳יין בעסק?', biz_d: 'החשיפה היא שאלה אחת. השאלה הגדולה יותר היא איך העסק מקבל, מחזיק ומשלם USDT וביטקוין: מפתחות, חתימה, מדיניות כתובות, התאמות, ספקים ותוכנית פוסט-קוונטית. אנחנו מתכננים ומפעילים תשתית תשלומים בבלוקצ׳יין לעסקים.', biz_b: 'דברו איתנו על תשתית תשלומים'
  });
  var t = function (k) { return T[lang][k] || T.en[k] || k; };
  var form = d.getElementById('qc-form'); if (!form) return;
  var input = d.getElementById('qc-input'), btn = d.getElementById('qc-btn'), status = d.getElementById('qc-status'), out = d.getElementById('qc-out');
  var last = null;

  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmtBtc(sats) { var v = sats / 1e8; return (v >= 1 ? v.toFixed(4) : v.toFixed(8)).replace(/\.?0+$/, '') + ' BTC'; }
  function fmtEth(wei) { var v = Number(BigInt(wei) / 10n ** 12n) / 1e6; return (v >= 1 ? v.toFixed(4) : v.toFixed(6)).replace(/\.?0+$/, '') + ' ETH'; }
  var NAMES = { ethereum: 'Ethereum', base: 'Base', arbitrum: 'Arbitrum', optimism: 'Optimism', polygon: 'Polygon' };

  function setStatus(msg, err) { status.textContent = msg || ''; status.className = 'qc-status' + (err ? ' err' : ''); }

  function mkMail(r) {
    var m = el('form', 'qc-box qc-mail'); m.setAttribute('novalidate', '');
    m.appendChild(el('h3', '', t('mail_t'))); m.appendChild(el('p', 'qc-note', t('mail_d')));
    var em = d.createElement('input'); em.type = 'email'; em.required = true; em.autocomplete = 'email'; em.placeholder = 'name@example.com'; em.setAttribute('aria-label', 'email');
    var hp = d.createElement('input'); hp.type = 'text'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.className = 'qc-hp'; hp.setAttribute('aria-hidden', 'true');
    var lab = el('label', 'chk'), cb = d.createElement('input'); cb.type = 'checkbox'; lab.appendChild(cb); lab.appendChild(el('span', '', t('mail_chk')));
    var sb = el('button', 'btn btn-primary btn-sm', t('mail_btn')); sb.type = 'submit'; var ms = el('p', 'qc-note');
    m.appendChild(em); m.appendChild(hp); m.appendChild(lab); m.appendChild(sb); m.appendChild(ms);
    m.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!em.value || !cb.checked) { ms.textContent = t('mail_err'); return; }
      sb.disabled = true;
      fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em.value, consent: true, lang: lang, chain: r.chain, level: r.level, hp: hp.value }) })
        .then(function (x) { return x.json(); }).then(function (j) { ms.textContent = j.ok ? t('mail_ok') : t('mail_err'); if (!j.ok) sb.disabled = false; })
        .catch(function () { ms.textContent = t('e_net'); sb.disabled = false; });
    });
    return m;
  }

  // ---- client-side classification: format and checksum checks run in the browser, nothing is sent
  var B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', B32 = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  var USDT_ETH = '0xdac17f958d2ee523a2206206994597c13d831ec7';
  function b58dec(s) {
    var n = 0n, z = 0, i, c;
    for (i = 0; i < s.length; i++) { c = B58.indexOf(s[i]); if (c < 0) return null; n = n * 58n + BigInt(c); }
    var hex = n.toString(16); if (hex.length % 2) hex = '0' + hex; if (n === 0n) hex = '';
    for (i = 0; i < s.length && s[i] === '1'; i++) z++;
    var out = new Uint8Array(z + hex.length / 2);
    for (i = 0; i < hex.length / 2; i++) out[z + i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }
  function sha256(b) { return crypto.subtle.digest('SHA-256', b).then(function (h) { return new Uint8Array(h); }); }
  function b58check(s) {
    var b = b58dec(s); if (!b || b.length < 5) return Promise.resolve(null);
    var body = b.slice(0, b.length - 4), chk = b.slice(b.length - 4);
    return sha256(body).then(sha256).then(function (h) { for (var i = 0; i < 4; i++) if (h[i] !== chk[i]) return null; return body; });
  }
  function polymod(v) {
    var G = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3], chk = 1, i, j, top;
    for (i = 0; i < v.length; i++) { top = chk >>> 25; chk = ((chk & 0x1ffffff) << 5) ^ v[i]; for (j = 0; j < 5; j++) if ((top >>> j) & 1) chk ^= G[j]; }
    return chk >>> 0;
  }
  function bech32dec(a) {
    if (a !== a.toLowerCase() && a !== a.toUpperCase()) return null;
    a = a.toLowerCase(); var pos = a.lastIndexOf('1'); if (pos < 1 || a.length < 8 || a.length > 90) return null;
    var hrp = a.slice(0, pos), data = [], i, c;
    for (i = pos + 1; i < a.length; i++) { c = B32.indexOf(a[i]); if (c < 0) return null; data.push(c); }
    var v = [], p = polymod(v.concat(hrp.split('').map(function (x) { return x.charCodeAt(0) >> 5; }), [0], hrp.split('').map(function (x) { return x.charCodeAt(0) & 31; }), data));
    var spec = p === 1 ? 'bech32' : (p === 0x2bc830a3 ? 'bech32m' : null); if (!spec) return null;
    return { hrp: hrp, ver: data[0], prog: data.slice(1, data.length - 6), spec: spec };
  }
  function convbits(data, from, to) {
    var acc = 0, bits = 0, out = [], max = (1 << to) - 1, maxacc = (1 << (from + to - 1)) - 1, i;
    for (i = 0; i < data.length; i++) { acc = ((acc << from) | data[i]) & maxacc; bits += from; while (bits >= to) { bits -= to; out.push((acc >> bits) & max); } }
    if (bits >= from || ((acc << (to - bits)) & max)) return null;
    return out;
  }
  function classify(a) {
    var low = a.toLowerCase();
    if (/^0x[0-9a-fA-F]{40}$/.test(a)) return Promise.resolve({ chain: 'evm', type: 'evm' });
    if (low.indexOf('tb1') === 0 || low.indexOf('bcrt1') === 0) return Promise.resolve({ error: 'testnet' });
    if ((a[0] === '1' || a[0] === '3') && a.length >= 26 && a.length <= 35) {
      return b58check(a).then(function (b) {
        if (!b || b.length !== 21) return { error: 'checksum' };
        if (b[0] === 0x00) return { chain: 'bitcoin', type: 'p2pkh' };
        if (b[0] === 0x05) return { chain: 'bitcoin', type: 'p2sh' };
        return { error: 'unsupported' };
      });
    }
    if (low.indexOf('bc1') === 0) {
      var dd = bech32dec(a); if (!dd) return Promise.resolve({ error: 'checksum' });
      if (dd.hrp !== 'bc') return Promise.resolve({ error: 'unsupported' });
      var pb = convbits(dd.prog, 5, 8); if (!pb) return Promise.resolve({ error: 'checksum' });
      if (dd.ver === 0 && dd.spec === 'bech32' && pb.length === 20) return Promise.resolve({ chain: 'bitcoin', type: 'p2wpkh' });
      if (dd.ver === 0 && dd.spec === 'bech32' && pb.length === 32) return Promise.resolve({ chain: 'bitcoin', type: 'p2wsh' });
      if (dd.ver === 1 && dd.spec === 'bech32m' && pb.length === 32) return Promise.resolve({ chain: 'bitcoin', type: 'p2tr' });
      return Promise.resolve({ error: 'unsupported' });
    }
    if (a[0] === 'T' && a.length === 34) {
      return b58check(a).then(function (b) { return (b && b.length === 21 && b[0] === 0x41) ? { chain: 'tron', type: 'tron' } : { error: 'checksum' }; });
    }
    return Promise.resolve({ error: 'unrecognized' });
  }

  // ---- lookups: through our server by default, or straight from the browser to the public data services
  var EVM_RPC = [['ethereum', 'https://ethereum-rpc.publicnode.com'], ['base', 'https://base-rpc.publicnode.com'], ['arbitrum', 'https://arbitrum-one-rpc.publicnode.com'], ['optimism', 'https://optimism-rpc.publicnode.com'], ['polygon', 'https://polygon-bor-rpc.publicnode.com']];
  var USDT_TRON = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', TRON_API = 'https://api.trongrid.io';
  function jget(url, opt) {
    return fetch(url, opt).then(function (x) {
      if (x.status === 429) throw { code: 'busy' };
      if (!x.ok) throw { code: 'upstream' };
      return x.json();
    }, function () { throw { code: 'net' }; });
  }
  function rpcCall(url, method, params) {
    return jget(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params }) })
      .then(function (j) { if (j.result === undefined) throw { code: 'upstream' }; return j.result; });
  }
  var tronChain = Promise.resolve();
  function tronGet(path, opt) {
    var p = tronChain.then(function () { return new Promise(function (r) { setTimeout(r, 800); }); }).then(function () { return jget(TRON_API + path, opt); });
    tronChain = p.catch(function () { });
    return p;
  }
  function localBtc(a, typ) {
    return jget('https://mempool.space/api/address/' + a).catch(function () { return jget('https://blockstream.info/api/address/' + a); }).then(function (j) {
      var c = j.chain_stats, m = j.mempool_stats, bal = c.funded_txo_sum - c.spent_txo_sum + m.funded_txo_sum - m.spent_txo_sum;
      var design = typ === 'p2tr', spentC = c.spent_txo_count > 0, spentP = m.spent_txo_count > 0, exposed = design || spentC || spentP;
      return { chain: 'bitcoin', type: typ, exposed: exposed, reason: design ? 'design' : (spentC ? 'spent' : (spentP ? 'pending' : 'hidden')), level: bal <= 0 ? 'empty' : (exposed ? 'high' : 'low'), balance_sats: Math.max(bal, 0), tx_count: c.tx_count + m.tx_count };
    });
  }
  function localEvm(a) {
    var eth = EVM_RPC[0][1];
    var nonces = EVM_RPC.map(function (p) { return rpcCall(p[1], 'eth_getTransactionCount', [a, 'latest']).then(function (h) { return [p[0], parseInt(h, 16)]; }, function () { return [p[0], null]; }); });
    var usdt = rpcCall(eth, 'eth_call', [{ to: USDT_ETH, data: '0x70a08231' + a.slice(2).toLowerCase().padStart(64, '0') }, 'latest']).then(function (h) { return Number(BigInt(h)); }, function () { return null; });
    return Promise.all([rpcCall(eth, 'eth_getCode', [a, 'latest']), rpcCall(eth, 'eth_getBalance', [a, 'latest']), usdt, Promise.all(nonces)]).then(function (v) {
      var code = v[0], res = {}, sent = [], checked = [];
      v[3].forEach(function (p) { if (p[1] !== null) { checked.push(p[0]); res[p[0]] = p[1]; if (p[1] > 0) sent.push(p[0]); } });
      if (res.ethereum === undefined) throw { code: 'upstream' };
      var deleg = code.toLowerCase().indexOf('0xef0100') === 0, isC = code !== '0x' && code !== '0x0' && !deleg, exposed = sent.length > 0;
      return { chain: 'evm', type: isC ? 'contract' : 'eoa', exposed: exposed && !isC, reason: exposed ? 'sent' : 'hidden', level: isC ? 'na' : (exposed ? 'high' : 'low'), balance_wei: Number(BigInt(v[1])), usdt_micro: v[2], sent_on: sent.sort(), checked: checked };
    });
  }
  function localTron(a) {
    return tronGet('/v1/accounts/' + a).then(function (j) {
      var data = j.data || [], trx = 0, usdt = 0, i;
      if (data.length) { trx = Number(data[0].balance || 0); (data[0].trc20 || []).forEach(function (e) { if (e[USDT_TRON] !== undefined) usdt = Number(e[USDT_TRON]); }); }
      if (!data.length) return { chain: 'tron', type: 'tron', exposed: false, reason: 'hidden', level: 'empty', balance_trx_sun: 0, usdt_micro: 0 };
      return tronGet('/v1/accounts/' + a + '/transactions?only_from=true&limit=1&only_confirmed=true').then(function (k) {
        var sent = (k.data || []).length > 0;
        if (sent) return { chain: 'tron', type: 'tron', exposed: true, reason: 'sent', level: (trx === 0 && usdt === 0) ? 'empty' : 'high', balance_trx_sun: trx, usdt_micro: usdt };
        return tronGet('/wallet/getcontract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: a, visible: true }) }).catch(function () { return {}; }).then(function (c) {
          if (c && (c.contract_address || c.bytecode)) return { chain: 'tron', type: 'contract', exposed: false, reason: 'hidden', level: 'na', balance_trx_sun: trx, usdt_micro: usdt };
          return { chain: 'tron', type: 'tron', exposed: false, reason: 'hidden', level: (trx === 0 && usdt === 0) ? 'empty' : 'low', balance_trx_sun: trx, usdt_micro: usdt };
        });
      });
    });
  }
  function localOnly() { var c = d.getElementById('qc-local'); return !!(c && c.checked); }
  function lookup(c, a) {
    if (localOnly()) {
      var p = c.chain === 'bitcoin' ? localBtc(a, c.type) : (c.chain === 'tron' ? localTron(a) : localEvm(a));
      return p.then(function (r) { r.mode = 'browser'; r.checked_at = Math.floor(Date.now() / 1000); return r; });
    }
    return fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: a }) })
      .then(function (x) { return x.json().catch(function () { return { error: x.status === 429 ? 'busy' : 'upstream' }; }).then(function (j) { return { ok: x.ok, j: j }; }); }, function () { throw { code: 'net' }; })
      .then(function (res) { if (!res.ok || res.j.error) throw { code: res.j.error || 'upstream' }; res.j.mode = 'server'; return res.j; });
  }
  function fmtTrx(sun) { return (Number(sun) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' TRX'; }
  function fmtUsdt(m) { return (Number(m) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' USDT'; }
  function when(ts) { try { return new Date(ts * 1000).toLocaleString(lang === 'he' ? 'he-IL' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return new Date(ts * 1000).toISOString(); } }

  // ---- batch mode: parsing, lookups and the results table all stay in the browser
  var BATCH_MAX = 100;
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function lookupRetry(c, a, tries) {
    return lookup(c, a).catch(function (e) {
      if (e && e.code === 'busy' && tries > 0) return sleep(6000).then(function () { return lookupRetry(c, a, tries - 1); });
      throw e;
    });
  }
  function statusOf(r) { return t('st_' + r.level); }
  function shortAddr(a) { return a.length > 22 ? a.slice(0, 10) + '\u2026' + a.slice(-8) : a; }
  function csvCell(v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function initBatch() {
    var host = d.getElementById('qc-batch'); if (!host) return;
    var box = el('div', 'qc-card qc-batch');
    box.appendChild(el('h2', '', t('batch_t'))); box.appendChild(el('p', 'qc-note', t('batch_d')));
    var ta = d.createElement('textarea'); ta.className = 'qc-input qc-ta'; ta.rows = 6; ta.placeholder = t('batch_ph'); ta.spellcheck = false; ta.autocomplete = 'off'; ta.setAttribute('aria-label', t('batch_t')); ta.dir = 'ltr';
    var fi = d.createElement('input'); fi.type = 'file'; fi.accept = '.csv,.txt,text/csv,text/plain'; fi.setAttribute('aria-label', t('batch_file'));
    var fl = el('label', 'qc-note qc-file', t('batch_file') + ' '); fl.appendChild(fi);
    var go = el('button', 'btn btn-primary', t('batch_btn')); go.type = 'button';
    var row = el('div', 'qc-row'); row.appendChild(go);
    var prog = el('p', 'qc-status'); prog.setAttribute('role', 'status');
    var res = el('div', 'qc-batch-res');
    box.appendChild(ta); box.appendChild(fl); box.appendChild(row); box.appendChild(prog); box.appendChild(res); host.appendChild(box);
    fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      if (f.size > 1000000) { prog.textContent = t('batch_none'); return; }
      var fr = new FileReader(); fr.onload = function () { ta.value = String(fr.result || ''); }; fr.readAsText(f);
    });
    var running = false;
    go.addEventListener('click', function () {
      if (running) return;
      var toks = ta.value.split(/[\s,;]+/).map(function (x) { return x.replace(/^["']+|["']+$/g, ''); }).filter(Boolean), seen = {}, list = [], skipped = 0;
      toks.forEach(function (x) { if (x.length < 25) { skipped++; return; } if (!seen[x]) { seen[x] = 1; list.push(x); } });
      res.textContent = ''; prog.textContent = '';
      if (!list.length) { prog.textContent = t('batch_none'); return; }
      var cut = list.length > BATCH_MAX; list = list.slice(0, BATCH_MAX);
      running = true; go.disabled = true;
      var rows = [], tbl = d.createElement('table'), tb = d.createElement('tbody'), th = d.createElement('thead'), hr = d.createElement('tr'), counts = { high: 0, low: 0, other: 0 };
      ['batch_h_addr', 'batch_h_net', 'batch_h_type', 'batch_h_status', 'batch_h_bal'].forEach(function (k) { hr.appendChild(el('th', '', t(k))); });
      th.appendChild(hr); tbl.appendChild(th); tbl.appendChild(tb); tbl.className = 'qc-bt';
      var wrapT = el('div', 'qc-bt-wrap'); wrapT.appendChild(tbl); res.appendChild(wrapT);
      var i = 0;
      function addRow(a, net, typ, st, bal, level, usdt) {
        var tr = d.createElement('tr'), c1 = el('td', 'qc-bt-addr', shortAddr(a)); c1.title = a; c1.dir = 'ltr'; tr.appendChild(c1);
        tr.appendChild(el('td', '', net)); tr.appendChild(el('td', '', typ)); var cs = el('td', 'qc-bt-' + level, st); tr.appendChild(cs); var cb = el('td', '', bal); cb.dir = 'auto'; tr.appendChild(cb); tb.appendChild(tr);
        rows.push([a, net, typ, st, bal, usdt || '']);
      }
      function next() {
        if (i >= list.length) return finish();
        var a = list[i++]; prog.textContent = fill(t('batch_prog'), { n: i - 1, m: list.length });
        return classify(a).then(function (c) {
          if (c.error) { counts.other++; addRow(a, '', '', c.error === 'unrecognized' ? t('batch_bad') : t('e_' + c.error).split('.')[0], '', 'na'); return sleep(0); }
          return lookupRetry(c, a, 3).then(function (r) {
            if (r.level === 'high') counts.high++; else if (r.level === 'low') counts.low++; else counts.other++;
            var bal = r.chain === 'bitcoin' ? fmtBtc(r.balance_sats) : (r.chain === 'tron' ? fmtTrx(r.balance_trx_sun) : fmtEth(r.balance_wei));
            addRow(a, t(r.chain), t('ty_' + r.type), statusOf(r), bal, r.level, r.usdt_micro != null ? fmtUsdt(r.usdt_micro) : '');
            return sleep(r.mode === 'browser' ? 300 : 1200);
          }, function () { counts.other++; addRow(a, t(c.chain), t('ty_' + c.type), t('batch_fail'), '', 'na'); return sleep(1500); });
        }).then(next);
      }
      function finish() {
        prog.textContent = fill(t('batch_sum'), { x: counts.high, y: counts.low, z: counts.other });
        if (cut) res.appendChild(el('p', 'qc-note', t('batch_limit')));
        if (skipped) res.appendChild(el('p', 'qc-note', fill(t('batch_skipped'), { n: skipped })));
        res.appendChild(el('p', 'qc-note', t('change_note')));
        var dl = el('button', 'btn btn-ghost btn-sm', t('batch_dl')); dl.type = 'button';
        dl.addEventListener('click', function () {
          var head = ['address', 'network', 'type', 'status', 'balance', 'usdt_balance'], lines = [head.join(',')].concat(rows.map(function (r) { return r.map(csvCell).join(','); }));
          var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a2 = d.createElement('a');
          a2.href = URL.createObjectURL(blob); a2.download = 'quantum-exposure-batch.csv'; d.body.appendChild(a2); a2.click(); a2.remove();
        });
        res.appendChild(dl);
        var cta = el('div', 'qc-box'); cta.appendChild(el('h3', '', t('batch_cta_t'))); cta.appendChild(el('p', 'qc-note', t('batch_cta_d')));
        var ca = el('a', 'btn btn-primary btn-sm', t('batch_cta_b')); ca.href = '/' + lang + '/contact.html?from=checker-batch'; cta.appendChild(ca); res.appendChild(cta);
        running = false; go.disabled = false;
      }
      next().catch(function () { prog.textContent = t('e_net'); running = false; go.disabled = false; });
    });
  }
  function initOpts() {
    var host = d.getElementById('qc-opts'); if (!host) return;
    var lab = el('label', 'chk qc-local'), cb = d.createElement('input'); cb.type = 'checkbox'; cb.id = 'qc-local';
    lab.appendChild(cb); lab.appendChild(el('span', '', t('mode_l'))); host.appendChild(lab); host.appendChild(el('p', 'qc-note', t('mode_d')));
  }
  function srcBox(r) {
    var b = el('div', 'qc-box'); b.appendChild(el('h3', '', t('src_t')));
    var names = r.chain === 'bitcoin' ? t('src_btc') : (r.chain === 'tron' ? t('src_tron') : t('src_evm'));
    b.appendChild(el('p', 'qc-note', names + ', ' + t('src_asof') + ' ' + when(r.checked_at || Math.floor(Date.now() / 1000)) + '.'));
    b.appendChild(el('p', 'qc-note', r.mode === 'browser' ? t('src_browser') : t('src_server')));
    return b;
  }

  function render(r) {
    last = r; out.textContent = '';
    var lvl = r.level, wrap = el('div', 'qc-res qc-box'); wrap.setAttribute('tabindex', '-1');
    var head = el('div', 'qc-head'); head.appendChild(el('span', 'qc-badge ' + lvl, t('lvl_' + lvl)));
    wrap.appendChild(head);
    var meter = el('div', 'qc-meter ' + (lvl === 'high' || lvl === 'low' ? lvl : '')); for (var i = 0; i < 3; i++) meter.appendChild(d.createElement('i'));
    if (lvl === 'high' || lvl === 'low') wrap.appendChild(meter);
    wrap.appendChild(el('h2', '', t('h_' + lvl)));

    var reason = r.chain === 'bitcoin' ? ({ design: 'r_design', spent: 'r_spent', pending: 'r_pending', hidden: 'r_hidden_btc' })[r.reason]
      : (r.type === 'contract' ? 'r_contract' : (r.reason === 'sent' ? 'r_sent' : (r.chain === 'tron' ? 'r_hidden_tron' : 'r_hidden_evm')));
    var text = t(reason);
    if (lvl === 'empty') text = t('r_empty') + ' ' + (r.exposed ? t(reason) : '');
    wrap.appendChild(el('p', '', text));

    var facts = el('ul', 'qc-facts');
    function fact(k, v) { var li = el('li'); li.appendChild(el('b', '', k)); var sp = el('span', '', v); sp.dir = 'auto'; li.appendChild(sp); facts.appendChild(li); }
    fact(t('f_chain'), t(r.chain));
    fact(t('f_type'), t('ty_' + r.type));
    fact(t('f_key'), r.type === 'contract' ? t('f_na') : (r.exposed ? t('f_yes') : t('f_no')));
    if (r.chain === 'bitcoin') { fact(t('f_bal'), fmtBtc(r.balance_sats)); fact(t('f_tx'), String(r.tx_count)); }
    else if (r.chain === 'tron') { fact(t('f_trx'), fmtTrx(r.balance_trx_sun)); fact(t('f_usdt'), fmtUsdt(r.usdt_micro)); }
    else { fact(t('f_bal'), fmtEth(r.balance_wei)); if (r.usdt_micro != null) fact(t('f_usdt'), fmtUsdt(r.usdt_micro)); if (r.sent_on && r.sent_on.length) fact(t('f_sent'), r.sent_on.map(function (k) { return NAMES[k] || k; }).join(', ')); fact(t('f_checked'), (r.checked || []).map(function (k) { return NAMES[k] || k; }).join(', ')); }
    wrap.appendChild(facts);
    if (r.chain === 'evm') wrap.appendChild(el('p', 'qc-note', t('evm_scope')));
    if (r.chain === 'tron') wrap.appendChild(el('p', 'qc-note', t('tron_scope')));
    if (lvl !== 'na') wrap.appendChild(el('p', 'qc-note qc-change', t('change_note')));

    var acts;
    if (lvl === 'empty') acts = T[lang].a_none;
    else if (r.type === 'contract') acts = T[lang].a_contract;
    else if (r.chain === 'bitcoin') acts = r.type === 'p2tr' ? T[lang].a_btc_tr : (lvl === 'high' ? T[lang].a_btc_spent : T[lang].a_btc_low);
    else if (r.chain === 'tron') acts = lvl === 'high' ? T[lang].a_tron_high : T[lang].a_tron_low;
    else acts = lvl === 'high' ? T[lang].a_evm_high : T[lang].a_evm_low;
    var todo = el('div', 'qc-box'); todo.appendChild(el('h3', '', t('todo')));
    var ul = el('ul'); if (lvl === 'high') ul.appendChild(el('li', '', t('a_common_high')));
    acts.forEach(function (s) { ul.appendChild(el('li', '', s)); }); todo.appendChild(ul); wrap.appendChild(todo);
    var wsel = d.getElementById('qc-wallet'), wv = wsel ? wsel.value : '';
    if (/^[1-5]$/.test(wv) && lvl !== 'empty') {
      var wb = el('div', 'qc-box'); wb.appendChild(el('h3', '', t('w_t')));
      var wl = el('ul'); T[lang]['w_' + wv].forEach(function (s) { wl.appendChild(el('li', '', s)); }); wb.appendChild(wl);
      wb.appendChild(el('p', 'qc-note', t('w_n'))); wrap.appendChild(wb);
    }

    var unc = el('div', 'qc-box'); unc.appendChild(el('h3', '', t('unc_t'))); unc.appendChild(el('p', 'qc-note', t('unc')));
    var more = el('a', '', t('more') + ' \u2192'); more.href = '/' + lang + '/guides/quantum-exposure-explained.html'; unc.appendChild(more);
    wrap.appendChild(unc);

    wrap.appendChild(srcBox(r));
    var biz = el('div', 'qc-box'); biz.appendChild(el('h3', '', t('biz_t'))); biz.appendChild(el('p', 'qc-note', t('biz_d')));
    var ba = el('a', 'btn btn-primary btn-sm', t('biz_b')); ba.href = '/' + lang + '/contact.html?from=checker-result'; biz.appendChild(ba); wrap.appendChild(biz);
    var sh = el('div', 'qc-box'); sh.appendChild(el('h3', '', t('share_t'))); sh.appendChild(el('p', 'qc-note', t('share_d')));
    var row = el('div', 'qc-share'), b1 = el('button', 'btn btn-ghost btn-sm', t('dl')), b2 = el('button', 'btn btn-ghost btn-sm', t('cp'));
    b1.type = b2.type = 'button'; b1.addEventListener('click', downloadCard);
    b2.addEventListener('click', function () {
      var txt = t('share_text') + ' ' + location.origin + '/' + lang + '/quantum-check';
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b2.textContent = t('copied'); }, function () { });
    });
    row.appendChild(b1); row.appendChild(b2); sh.appendChild(row); wrap.appendChild(sh);

    var sm = d.getElementById('qc-mail-static'); if (sm) sm.remove(); wrap.appendChild(mkMail(r));

    out.appendChild(wrap); wrap.focus({ preventScroll: true }); wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function downloadCard() {
    if (!last) return;
    var c = d.createElement('canvas'); c.width = 1200; c.height = 630; var x = c.getContext('2d'), rtl = lang === 'he';
    var g = x.createLinearGradient(0, 0, 1200, 630); g.addColorStop(0, '#0a0f24'); g.addColorStop(1, '#16204a'); x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
    x.fillStyle = '#f0c93d'; x.fillRect(0, 0, 1200, 8);
    x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; var X = rtl ? 1100 : 100;
    var F = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,"Noto Sans Hebrew",sans-serif';
    x.fillStyle = '#f0c93d'; x.font = '700 34px ' + F; x.fillText('BlockQuest', X, 110);
    x.fillStyle = '#9aa3c7'; x.font = '500 34px ' + F; x.fillText(t('card_title'), X, 170);
    var col = last.level === 'high' ? '#f5a524' : (last.level === 'low' ? '#7cb0ff' : '#c3c9e2');
    x.fillStyle = col; x.font = '800 78px ' + F; x.fillText(t('lvl_' + last.level), X, 330);
    x.fillStyle = '#e8ebf5'; x.font = '500 40px ' + F; x.fillText(t(last.chain) + ' \u00b7 ' + t('ty_' + last.type), X, 410);
    x.fillStyle = '#9aa3c7'; x.font = '400 30px ' + F; x.fillText(t('h_' + last.level), X, 470);
    x.fillStyle = '#f0c93d'; x.font = '600 34px ' + F; x.fillText(t('card_url') + '/' + lang + '/quantum-check', X, 565);
    var a = d.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'quantum-exposure-check.png'; d.body.appendChild(a); a.click(); a.remove();
  }

  initOpts(); initBatch();
  var sh_ = d.getElementById('qc-mail-static'); if (sh_) sh_.appendChild(mkMail({ chain: '', level: '' }));
  d.getElementById('qc-example').addEventListener('click', function () { input.value = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'; input.focus(); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var a = input.value.trim().replace(/\s+/g, ' ');
    if (!a) return;
    if (a.split(' ').length >= 11 && /^[a-z ]+$/.test(a)) { input.value = ''; setStatus(t('e_seed'), true); return; }
    btn.disabled = true; btn.textContent = t('scanning'); setStatus(''); out.textContent = '';
    classify(a).then(function (c) { if (c.error) throw { code: c.error }; return lookup(c, a); })
      .then(render, function (e) { setStatus(t('e_' + ((e && e.code) || 'net')), true); })
      .then(function () { btn.disabled = false; btn.textContent = t('scan'); });
  });
})();

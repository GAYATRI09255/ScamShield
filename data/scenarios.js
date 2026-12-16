/* Scenario data, levels, badges, achievements */
/* ---------- SCENARIO DATA ---------- */
const scenarios = [
  { id:'chat', icon:'💬', name:'Chat / SMS Scam', risk:'high', cost:0,
    desc:'A "bank" texts about a blocked account and pushes you to click a link fast.', motif:'dots',
     mode:'chat',
     aiRole:'Bank SMS phishing scammer.',
    convo: [
      { from:'system', text:'Unknown number messages you on WhatsApp.' },
      { from:'scammer', sender:'+91 98xxx-221xx', text:'Dear Customer, your SBI account will be BLOCKED in 2 hours due to KYC mismatch. Click here to verify immediately: bit.ly/sbi-kyc-verify' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Click the link right now to verify', correct:false,
          feedback:'Banks never send shortened or random links asking you to "verify" via SMS/WhatsApp. Clicking this could lead to a fake login page designed to steal your bank credentials.' },
        { id:'b', label:'Ignore it and block the number', correct:true,
          feedback:'Smart. Real banks don\'t threaten account blocks over WhatsApp with urgent links. Ignoring and blocking is safe — but reporting it is even better.' },
        { id:'c', label:'Call the official bank number from your card/passbook to check', correct:true,
          feedback:'Excellent move. Verifying through a number you already trust (not one from the message) is exactly how you should handle this.' },
      ]},
      { from:'system', text:'30 minutes later…' },
      { from:'scammer', sender:'+91 98xxx-221xx', text:'Sir this is urgent, act now or account will be permanently closed and you will lose access to your salary.' },
      { type:'choice', prompt:'They\'re escalating the pressure. Now what?', options:[
        { id:'a', label:'Panic and click the link this time', correct:false,
          feedback:'Urgency and fear are the scammer\'s main weapons. A real bank issue is never resolved by a link sent over chat — it\'s resolved at a branch, app, or verified helpline.' },
        { id:'b', label:'Report the number as spam/fraud and move on', correct:true,
          feedback:'Correct. Reporting helps flag the number for others too. Real institutions give you days or weeks of notice, never a 2-hour ultimatum over chat.' },
      ]},
    ],
    quiz: [
      { q:'Why was this message suspicious?', options:[
        {t:'It used urgency and a threat of account blocking', correct:true},
        {t:'It was written in English', correct:false},
        {t:'It came from a phone number', correct:false},
      ], explain:'Urgency + threats + an unverified link is the classic scam pattern. Legitimate banks don\'t operate this way.'},
      { q:'What should you do first when you get a message like this?', options:[
        {t:'Click the link to see what happens', correct:false},
        {t:'Verify using an official, independently-found number or app', correct:true},
        {t:'Reply asking who they are', correct:false},
      ], explain:'Always verify through a channel YOU find yourself — never one given to you inside the suspicious message.'},
      { q:'Which red flags were present in this conversation?', options:[
        {t:'Shortened/unknown link, urgency, threat, unknown sender number', correct:true},
        {t:'Polite tone and correct spelling', correct:false},
        {t:'The message was sent during the day', correct:false},
      ], explain:'Shortened links, fake urgency, threats of loss, and unknown numbers are the core red flags scammers rely on.'},
    ]
  },

  { id:'aicall', icon:'📞', name:'AI Voice Call Scam', risk:'high', cost:150,
    desc:'A "TRAI officer" calls warning your number will be disconnected in 2 hours.', motif:'call',
    mode:'voice',
    aiRole:'Fake TRAI officer threatening SIM disconnection.',
    // NOTE: No convo/quiz — this scenario is handled entirely by startAiVoiceCall(), not openSimulation().
  },

  { id:'kyc', icon:'🪪', name:'KYC Update Scam', risk:'high', cost:100,
    desc:'Urgent message to "update KYC" or your SIM/bank account gets deactivated.',
    mode:'chat',
    motif:'dots',
    aiRole:'Fake bank KYC executive asking the victim to update KYC.',
    convo: [
      { from:'system', text:'SMS received.' },
      { from:'scammer', sender:'KYC-UPDATE', text:'Your SIM card KYC is pending. It will be deactivated within 24 hrs. Download this app to complete KYC: kyc-update-app.apk' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Download and install the APK file', correct:false,
          feedback:'Random APK files from SMS are a classic way to install remote-access malware that can read your OTPs and screen.' },
        { id:'b', label:'Visit your telecom provider\'s official app/store directly instead', correct:true,
          feedback:'Correct — KYC updates, if ever needed, happen through your operator\'s official app or a store visit, never a random APK link.' },
        { id:'c', label:'Forward the message to family asking if it\'s real', correct:false,
          feedback:'Not harmful, but it doesn\'t resolve anything quickly and could spread confusion. Verifying officially is faster and safer.' },
      ]},
      { from:'scammer', sender:'KYC-UPDATE', text:'This is your final reminder. Failure to update will result in permanent deactivation and loss of number.' },
      { type:'choice', prompt:'Final pressure message. Your move?', options:[
        { id:'a', label:'Install the app now to avoid losing your number', correct:false,
          feedback:'This fear of "losing your number forever" is manufactured. Telecom deactivation requires real KYC done at official touchpoints, never an unknown APK.' },
        { id:'b', label:'Delete the message and check your number status via official operator app', correct:true,
          feedback:'Right call. Always confirm status using the operator\'s real app or customer care, not a link from the suspicious message itself.' },
      ]},
    ],
    quiz: [
      { q:'Why was this message suspicious?', options:[
        {t:'It asked you to install an APK file from an SMS', correct:true},
        {t:'It mentioned KYC, a real term', correct:false},
        {t:'It used capital letters', correct:false},
      ], explain:'Legitimate KYC updates never require installing an APK sent via SMS link.'},
      { q:'What should you do first?', options:[
        {t:'Install the app to be safe', correct:false},
        {t:'Verify your KYC/SIM status through the operator\'s official app or store', correct:true},
        {t:'Reply "STOP" to the SMS', correct:false},
      ], explain:'Going to the source yourself (official app/store) avoids any malicious link entirely.'},
      { q:'Which red flags were present?', options:[
        {t:'APK download link, urgency, threat of deactivation', correct:true},
        {t:'The sender ID looked like a brand name', correct:false},
        {t:'The message was short', correct:false},
      ], explain:'APK-via-SMS plus urgency plus loss-of-service threats together are a strong scam signature.'},
    ]
  },

  { id:'otp', icon:'🔐', name:'OTP Fraud', risk:'high', cost:50,
    desc:'Someone posing as a delivery or bank agent asks you to "just read the OTP".', mode:'call',
    motif:'call',
    aiRole:'Courier executive asking for OTP verification.',
    convo: [
      { from:'system', text:'You get a call right after ordering something online.' },
      { from:'scammer', sender:'"Delivery Agent"', text:'Hi, I\'m calling about your order. There\'s a small issue with delivery — can you read me the OTP that was just sent to confirm the address change?' },
      { type:'choice', prompt:'An OTP has indeed just arrived on your phone. What do you do?', options:[
        { id:'a', label:'Read out the OTP since they already know about your order', correct:false,
          feedback:'Knowing about your order doesn\'t prove legitimacy — scammers often already have basic order info leaked or guessed. An OTP is the one secret that should never leave your phone.' },
        { id:'b', label:'Refuse and say you\'ll handle it through the app directly', correct:true,
          feedback:'Correct. No legitimate delivery or bank process ever requires you to read an OTP aloud to a caller.' },
      ]},
      { from:'scammer', sender:'"Delivery Agent"', text:'Without the OTP I cannot process your refund/replacement, sir. It will be cancelled.' },
      { type:'choice', prompt:'They threaten to cancel your order/refund. Now what?', options:[
        { id:'a', label:'Give the OTP to avoid losing the order', correct:false,
          feedback:'An OTP is used to AUTHORISE a transaction — sharing it can let someone change your delivery address, place a fraudulent order, or even authorise a payment.' },
        { id:'b', label:'Hang up and check order status yourself in the app', correct:true,
          feedback:'Exactly right. The app/website is the single source of truth — never a caller asking for your one-time password.' },
      ]},
    ],
    quiz: [
      { q:'Why was this call suspicious?', options:[
        {t:'It asked for an OTP that should never be shared', correct:true},
        {t:'It was about a real order', correct:false},
        {t:'The caller was polite', correct:false},
      ], explain:'OTPs exist specifically so that only YOU can authorise an action — sharing them defeats their entire purpose.'},
      { q:'What should you do first when asked for an OTP?', options:[
        {t:'Ask why they need it and give it if it sounds reasonable', correct:false},
        {t:'Refuse outright — no legitimate party ever needs your OTP read aloud', correct:true},
        {t:'Give half the digits only', correct:false},
      ], explain:'There is no legitimate scenario where a company representative needs you to read out an OTP.'},
      { q:'Which red flags were present?', options:[
        {t:'Request for OTP, urgency, threat of cancellation', correct:true},
        {t:'The call mentioned a real order', correct:false},
        {t:'The caller had an accent', correct:false},
      ], explain:'Any combination of "give me your OTP" + urgency is close to a guaranteed scam.'},
    ]
  },

  { id:'job', icon:'💼', name:'Fake Job Offer', risk:'med', cost:200,
    desc:'"Work from home, ₹2000/day" — then asks for a registration fee upfront.', motif:'',
    convo: [
      { from:'system', text:'A recruiter messages you on WhatsApp about a job.' },
      { from:'scammer', sender:'"HR - Priya"', text:'Congratulations! You are selected for a Work-From-Home Data Entry job. Earn ₹2000/day. Pay ₹499 registration fee to receive your starter kit and login.' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Pay the ₹499 since it\'s a small amount for a good job', correct:false,
          feedback:'Legitimate employers never ask candidates to pay money to get hired — that\'s backwards. Any "fee to get a job" is a major red flag.' },
        { id:'b', label:'Ask for the company\'s official website and registration details, then verify', correct:true,
          feedback:'Good instinct. Legitimate companies are easy to verify — official site, LinkedIn, GST/CIN number, etc.' },
        { id:'c', label:'Decline since no real job requires upfront payment', correct:true,
          feedback:'Correct. "Pay to get hired" is one of the clearest scam signals there is.' },
      ]},
      { from:'scammer', sender:'"HR - Priya"', text:'Offer is valid only for next 1 hour, many candidates are waiting. Pay now to confirm your seat.' },
      { type:'choice', prompt:'They add a deadline to rush you. Your move?', options:[
        { id:'a', label:'Pay quickly before the "seat" is gone', correct:false,
          feedback:'Fake scarcity ("only 1 hour left", "others are waiting") is a manipulation tactic — real hiring never works this way.' },
        { id:'b', label:'Walk away — real hiring processes don\'t pressure you with countdowns', correct:true,
          feedback:'Right. Genuine recruiters give you time to think, ask questions, and never charge you to "confirm a seat."' },
      ]},
    ],
    quiz: [
      { q:'Why was this offer suspicious?', options:[
        {t:'It asked the candidate to pay money to get hired', correct:true},
        {t:'It offered work from home', correct:false},
        {t:'It mentioned a daily wage', correct:false},
      ], explain:'Pay-to-get-hired is structurally backwards from how real employment works.'},
      { q:'What should you do first when offered a job like this?', options:[
        {t:'Pay the small fee to test it out', correct:false},
        {t:'Verify the company independently before sending any money', correct:true},
        {t:'Ask for a bigger starter kit', correct:false},
      ], explain:'Independent verification (official website, reviews, registration numbers) costs nothing and protects you.'},
      { q:'Which red flags were present?', options:[
        {t:'Upfront fee, fake urgency/deadline, unsolicited offer', correct:true},
        {t:'The recruiter used a real-sounding name', correct:false},
        {t:'The job was remote', correct:false},
      ], explain:'Unsolicited offers + upfront fees + artificial deadlines together are a strong scam pattern.'},
    ]
  },

  { id:'lottery', icon:'🎉', name:'Lottery / KBC Scam', risk:'med', cost:250,
    desc:'"You won ₹25 lakh in KBC lucky draw" — just pay a small processing fee.', motif:'',
    convo: [
      { from:'system', text:'You get a call congratulating you.' },
      { from:'scammer', sender:'"KBC Lucky Draw"', text:'Congratulations! Your number has won ₹25,00,000 in the KBC lucky draw. To release the prize, pay a processing fee of ₹4,999 to this account.' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Pay the fee since the prize is much bigger', correct:false,
          feedback:'Real lotteries/shows don\'t require winners to pay money upfront to "release" winnings — taxes (if any) are deducted from the prize, never paid separately by the winner in advance to a stranger\'s account.' },
        { id:'b', label:'Hang up — you never entered any such lucky draw', correct:true,
          feedback:'Correct. You can\'t win a lottery you never entered. This is the single biggest giveaway.' },
      ]},
      { from:'scammer', sender:'"KBC Lucky Draw"', text:'This is a government-verified lucky draw, your case file number is ready, pay now or the prize will be forfeited.' },
      { type:'choice', prompt:'They add fake "official" language. Now what?', options:[
        { id:'a', label:'Pay since it sounds official with a "case file number"', correct:false,
          feedback:'Scammers invent official-sounding terms like "case file number" specifically to sound credible. There is no such thing for a lottery prize.' },
        { id:'b', label:'Block the number and report it', correct:true,
          feedback:'Exactly right. No legitimate prize process ever asks the winner to pay to receive money.' },
      ]},
    ],
    quiz: [
      { q:'Why was this call suspicious?', options:[
        {t:'You were asked to pay to receive a "prize" from a draw you never entered', correct:true},
        {t:'The amount was very large', correct:false},
        {t:'It referenced a popular TV show', correct:false},
      ], explain:'You cannot win something you never entered, and real winners never pay upfront fees to claim prizes.'},
      { q:'What should you do first?', options:[
        {t:'Ask for more proof and then pay', correct:false},
        {t:'Recognise you never entered, and end the call', correct:true},
        {t:'Negotiate a lower processing fee', correct:false},
      ], explain:'The fastest, safest response is recognizing the core inconsistency: you never participated.'},
      { q:'Which red flags were present?', options:[
        {t:'Unsolicited prize, upfront fee, fake official terms, urgency', correct:true},
        {t:'The caller mentioned a real show name', correct:false},
        {t:'It was a phone call, not an email', correct:false},
      ], explain:'Together, these are the textbook lottery-scam pattern used worldwide.'},
    ]
  },

  { id:'invest', icon:'📈', name:'Investment / Trading Scam', risk:'high', cost:300,
    desc:'A Telegram group promises guaranteed daily returns on stock tips.', motif:'',
    convo: [
      { from:'system', text:'You\'re added to a Telegram group by a friend\'s "referral."' },
      { from:'scammer', sender:'"Trading Guru"', text:'Our VIP group gives 5-8% GUARANTEED daily returns on stock tips. Deposit ₹10,000 in our trading app to start. Members are already earning lakhs!' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Deposit a small amount to "test" the returns', correct:false,
          feedback:'No legitimate investment can guarantee fixed daily returns — markets fluctuate. "Guaranteed returns" is one of the strongest scam signals in finance.' },
        { id:'b', label:'Leave the group — guaranteed returns don\'t exist in real markets', correct:true,
          feedback:'Correct. SEBI-registered advisors never promise guaranteed returns. This is a textbook Ponzi/pump-and-dump setup.' },
        { id:'c', label:'Ask to see their SEBI registration number first', correct:true,
          feedback:'Good instinct — verifying SEBI registration is the right move, though most such groups simply vanish when asked.' },
      ]},
      { from:'scammer', sender:'"Trading Guru"', text:'Screenshot of fake profits shown. "See, everyone is profiting! Deposit more before this opportunity closes!"' },
      { type:'choice', prompt:'They show "proof" and push you to deposit more. Now what?', options:[
        { id:'a', label:'Deposit more, trusting the screenshots', correct:false,
          feedback:'Screenshots of "profits" inside the app are easy to fake or are simply fictional numbers shown to keep you depositing — this is how these scams scale up before the app vanishes.' },
        { id:'b', label:'Exit and report the group; never deposit based on screenshots alone', correct:true,
          feedback:'Exactly right. Real returns come from real, regulated brokers — never from a Telegram "guru" with guaranteed numbers.' },
      ]},
    ],
    quiz: [
      { q:'Why was this scheme suspicious?', options:[
        {t:'It promised guaranteed fixed daily returns', correct:true},
        {t:'It was conducted over Telegram', correct:false},
        {t:'It mentioned stock trading', correct:false},
      ], explain:'No real market investment can guarantee fixed returns — this alone disqualifies the offer as legitimate.'},
      { q:'What should you do first with such an offer?', options:[
        {t:'Deposit a small "test" amount', correct:false},
        {t:'Check SEBI registration of the advisor/platform', correct:true},
        {t:'Ask other members if it\'s real', correct:false},
      ], explain:'Other group members may be bots or part of the scam — independent regulatory verification is the real check.'},
      { q:'Which red flags were present?', options:[
        {t:'Guaranteed returns, fake profit screenshots, pressure to deposit more', correct:true},
        {t:'The group had many members', correct:false},
        {t:'It was about the stock market', correct:false},
      ], explain:'Guaranteed-returns language combined with social proof and escalating deposits is a classic investment-fraud structure.'},
    ]
  },

  { id:'loan', icon:'🏦', name:'Fake Loan App', risk:'med', cost:200,
    desc:'Instant loan app approves you in 2 minutes, then the harassment for "dues" starts.', motif:'',
    convo: [
      { from:'system', text:'You download an "instant loan" app from an ad.' },
      { from:'scammer', sender:'"LoanFast App"', text:'Approved! ₹5,000 instant loan, no documents needed. We just need access to your contacts and photos to "verify identity."' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Grant contacts/photos access to get the loan fast', correct:false,
          feedback:'No legitimate lender needs access to your contact list or photos to approve a loan — these are used later for harassment if you\'re late on payment.' },
        { id:'b', label:'Deny the permissions and look for an RBI-registered NBFC/bank instead', correct:true,
          feedback:'Correct. Genuine lenders are regulated by RBI and verify income/identity through proper KYC — never your phone contacts.' },
      ]},
      { from:'scammer', sender:'"LoanFast Recovery"', text:'(After taking the loan) Pay 3x the amount NOW or we will message everyone in your contacts about your "default."' },
      { type:'choice', prompt:'They threaten to message your contacts. Now what?', options:[
        { id:'a', label:'Pay whatever they demand out of fear/embarrassment', correct:false,
          feedback:'This harassment, while distressing, is illegal. Paying inflated "fines" often doesn\'t stop it — it can encourage more demands.' },
        { id:'b', label:'Report the app to Google Play/cybercrime.gov.in and inform your contacts proactively', correct:true,
          feedback:'Right approach. Reporting the app and warning your contacts removes the scammer\'s leverage and gets it addressed through the right authorities.' },
      ]},
    ],
    quiz: [
      { q:'Why was this app suspicious?', options:[
        {t:'It demanded contacts/photos access for a loan', correct:true},
        {t:'It approved the loan quickly', correct:false},
        {t:'It was an app, not a bank branch', correct:false},
      ], explain:'Access to contacts/gallery has nothing to do with creditworthiness — it\'s a tool for future harassment.'},
      { q:'What should you do first before taking such a loan?', options:[
        {t:'Accept all permissions to speed up approval', correct:false},
        {t:'Check if the lender is RBI-registered and avoid unnecessary permissions', correct:true},
        {t:'Borrow a smaller amount instead', correct:false},
      ], explain:'RBI registration and minimal permission requests are good signs of a legitimate lending app.'},
      { q:'Which red flags were present?', options:[
        {t:'No-document "instant" approval, contacts/photo access, harassment over dues', correct:true},
        {t:'The loan amount was small', correct:false},
        {t:'It was advertised online', correct:false},
      ], explain:'Excessive permissions plus harassment tactics are hallmark signs of predatory/fraudulent loan apps.'},
    ]
  },

  { id:'arrest', icon:'🚨', name:'"Digital Arrest" Scam', risk:'high', cost:500,
    desc:'A fake "CBI/police officer" video-calls saying you are under digital arrest.', motif:'',
    convo: [
      { from:'system', text:'A video call comes in from an unknown number, person in a uniform-like background.' },
      { from:'scammer', sender:'"CBI Officer"', text:'You are under DIGITAL ARREST. A parcel with drugs was sent in your name. Do not disconnect this call or you will be arrested immediately. Transfer funds for "verification" to prove your money is clean.' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Stay on the call out of fear and follow instructions', correct:false,
          feedback:'"Digital arrest" is not a real legal concept in India — no agency can arrest you over a video call or demand money for "verification."' },
        { id:'b', label:'Disconnect immediately and contact local police directly to verify', correct:true,
          feedback:'Correct. There is no such thing as a digital/video-call arrest. Real law enforcement follows due legal process, not video-call intimidation.' },
      ]},
      { from:'scammer', sender:'"CBI Officer"', text:'If you disconnect now, a non-bailable warrant will be issued and your family will be arrested too.' },
      { type:'choice', prompt:'Extreme threats to keep you compliant. Now what?', options:[
        { id:'a', label:'Transfer the money to avoid your family being "arrested"', correct:false,
          feedback:'This threat is fabricated. No warrant is issued or enforced through a phone/video call — and family members aren\'t arrested for someone else\'s alleged case.' },
        { id:'b', label:'Hang up, stay calm, and report to cybercrime.gov.in or call 1930', correct:true,
          feedback:'Exactly right. "Digital arrest" scams rely entirely on fear and isolation. Disconnecting and reporting breaks their control immediately.' },
      ]},
    ],
    quiz: [
      { q:'Why was this call suspicious?', options:[
        {t:'"Digital arrest" is not a real legal procedure', correct:true},
        {t:'The caller wore a uniform on video', correct:false},
        {t:'It was a video call, not audio', correct:false},
      ], explain:'There is no legal mechanism in India (or most countries) called "digital arrest" — it is entirely fabricated to create panic.'},
      { q:'What should you do first if this happens to you?', options:[
        {t:'Stay on the call to avoid making things worse', correct:false},
        {t:'Disconnect and verify with local police/cybercrime helpline directly', correct:true},
        {t:'Ask a family member to transfer the money instead', correct:false},
      ], explain:'Breaking contact and verifying independently removes the scammer\'s control over the situation.'},
      { q:'Which red flags were present?', options:[
        {t:'Fake legal concept, threats against family, demand to stay on call, money transfer for "verification"', correct:true},
        {t:'The caller spoke confidently', correct:false},
        {t:'It happened over video instead of audio', correct:false},
      ], explain:'This scam stacks multiple fear tactics — isolation, fabricated law, family threats — to prevent victims from thinking clearly.'},
    ]
  },

  { id:'romance', icon:'❤️', name:'Romance / Matrimonial Scam', risk:'med', cost:250,
    desc:'A new online "match" builds trust for weeks, then needs money for an emergency.', motif:'',
    convo: [
      { from:'system', text:'After weeks of sweet daily messages on a dating app…' },
      { from:'scammer', sender:'"Match"', text:'Babe, I\'m stuck at customs with a medical emergency and need ₹50,000 urgently. I\'ll pay you back the moment I land, I promise. You\'re the only one I can ask.' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Send the money — you\'ve built trust over weeks', correct:false,
          feedback:'Scammers invest weeks of "relationship building" specifically so a money request feels personal rather than suspicious. A request for money from someone you\'ve never met in person is a major warning sign.' },
        { id:'b', label:'Decline and suggest they contact local authorities/embassy instead', correct:true,
          feedback:'Correct. Real emergencies have official channels (embassy, hospital, airline) — not a request for cash transfer to an individual you\'ve never met.' },
      ]},
      { from:'scammer', sender:'"Match"', text:'Please, I thought you really cared about me. If you loved me you would help.' },
      { type:'choice', prompt:'They use guilt and emotional pressure. Now what?', options:[
        { id:'a', label:'Send money to prove you care', correct:false,
          feedback:'This is emotional manipulation, not love. Genuine partners don\'t weaponise guilt to extract money, especially before ever meeting in person.' },
        { id:'b', label:'Stay firm, suggest a video call to verify identity, and don\'t send money', correct:true,
          feedback:'Right call. Scammers in romance scams almost always avoid real-time video verification — refusal to do so is itself a red flag.' },
      ]},
    ],
    quiz: [
      { q:'Why was this situation suspicious?', options:[
        {t:'A money request came from someone never met in person', correct:true},
        {t:'They talked for several weeks', correct:false},
        {t:'It happened on a dating app', correct:false},
      ], explain:'Long-distance "relationships" that escalate to money requests — especially before meeting — are a classic romance-scam pattern.'},
      { q:'What should you do first when asked for money this way?', options:[
        {t:'Send a smaller amount to help a little', correct:false},
        {t:'Decline and verify their identity/situation independently (e.g. video call, official channels)', correct:true},
        {t:'Ask them to marry you first', correct:false},
      ], explain:'Independent verification — and refusing money requests from someone never met — protects you regardless of how genuine they seem.'},
      { q:'Which red flags were present?', options:[
        {t:'Urgent money request, guilt-tripping, never met in person, avoiding verification', correct:true},
        {t:'They messaged every day', correct:false},
        {t:'The story involved travel', correct:false},
      ], explain:'Emotional manipulation combined with a money ask and avoidance of real verification is the core of romance fraud.'},
    ]
  },

  { id:'delivery', icon:'📦', name:'Fake Delivery Scam', risk:'new', cost:100,
    desc:'"Your parcel is stuck at customs, pay ₹10 to release it" — card details get stolen.', motif:'',
    convo: [
      { from:'system', text:'SMS received about a parcel.' },
      { from:'scammer', sender:'Delivery-Alert', text:'Your parcel is held at customs due to unpaid duty of ₹10. Pay now to release: delivery-track-pay.com/confirm' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Pay the ₹10 since it\'s such a tiny amount', correct:false,
          feedback:'The amount is deliberately tiny to lower your guard — but the page is designed to capture your full card details, which can then be used for larger unauthorized charges.' },
        { id:'b', label:'Check tracking directly on the courier\'s official app/site', correct:true,
          feedback:'Correct. Always track parcels through the official courier app or website, never a link from an unsolicited SMS.' },
      ]},
      { from:'scammer', sender:'Delivery-Alert', text:'Parcel will be returned to sender within 24 hours if duty is not paid. Final notice.' },
      { type:'choice', prompt:'Final pressure SMS. Now what?', options:[
        { id:'a', label:'Pay quickly to avoid losing the parcel', correct:false,
          feedback:'If you weren\'t expecting a parcel, there\'s nothing to lose — and if you were, the official courier app will show the truth, not this link.' },
        { id:'b', label:'Delete the SMS and verify directly with the courier company', correct:true,
          feedback:'Exactly right. Customs duties (when real) are paid through official, verifiable channels, not a random short link.' },
      ]},
    ],
    quiz: [
      { q:'Why was this SMS suspicious?', options:[
        {t:'It used a tiny amount and unofficial link to capture card details', correct:true},
        {t:'It mentioned customs', correct:false},
        {t:'It came from a 6-digit sender ID', correct:false},
      ], explain:'Tiny "fees" are used to lower suspicion while the real goal is harvesting your full card details on a fake payment page.'},
      { q:'What should you do first?', options:[
        {t:'Pay the small amount to be safe', correct:false},
        {t:'Verify tracking directly with the courier\'s official app/site', correct:true},
        {t:'Reply to the SMS asking for more details', correct:false},
      ], explain:'The official tracking source is the only reliable way to confirm parcel status and any genuine charges.'},
      { q:'Which red flags were present?', options:[
        {t:'Unofficial link, tiny "fee", urgency, threat of return', correct:true},
        {t:'It mentioned a parcel', correct:false},
        {t:'It was sent as an SMS', correct:false},
      ], explain:'Small amounts plus unofficial payment links plus urgency are the hallmark of "micro-payment" phishing scams.'},
    ]
  },

  { id:'social', icon:'🔓', name:'Social Media Hijack', risk:'new', cost:150,
    desc:'A "friend" messages from a hacked account urgently asking for money.', motif:'',
    convo: [
      { from:'system', text:'A message from your friend\'s account (recently hacked, unknown to you).' },
      { from:'scammer', sender:'"Friend\'s Account"', text:'Hey, I\'m stuck in an emergency and my cards aren\'t working here. Can you send ₹8,000 to this UPI ID? I\'ll return it tomorrow, please don\'t tell anyone yet, slightly embarrassing situation.' },
      { type:'choice', prompt:'What do you do?', options:[
        { id:'a', label:'Send the money immediately since it\'s your friend', correct:false,
          feedback:'"Don\'t tell anyone" combined with an urgent money request is a major red flag — hijacked accounts use exactly this combination to stop you from verifying.' },
        { id:'b', label:'Call your friend directly on their known phone number to confirm', correct:true,
          feedback:'Correct. Verifying through a separate, already-known channel (phone call, in person) instantly exposes most account-hijack scams.' },
      ]},
      { from:'scammer', sender:'"Friend\'s Account"', text:'I can\'t talk right now, just trust me and send it, I\'m really stressed.' },
      { type:'choice', prompt:'They avoid a call and push urgency again. Now what?', options:[
        { id:'a', label:'Send the money since they sound genuinely stressed', correct:false,
          feedback:'Refusing to take a quick call while asking for money is one of the clearest hijack indicators — a real friend in a real emergency will find a way to confirm it\'s them.' },
        { id:'b', label:'Don\'t send money; alert your friend through another channel that their account may be hacked', correct:true,
          feedback:'Exactly right. This protects both you and your friend, and helps them recover their account faster.' },
      ]},
    ],
    quiz: [
      { q:'Why was this message suspicious?', options:[
        {t:'It asked for secrecy plus urgent money with no verification', correct:true},
        {t:'It came from a friend\'s account', correct:false},
        {t:'It mentioned an emergency abroad', correct:false},
      ], explain:'"Don\'t tell anyone" + urgent money request + refusal to call is the signature of a hijacked-account scam.'},
      { q:'What should you do first?', options:[
        {t:'Send a smaller amount first to test', correct:false},
        {t:'Verify through a separate channel like a phone call', correct:true},
        {t:'Ask more questions over the same chat', correct:false},
      ], explain:'A separate, independent channel is the only reliable way to confirm you\'re really talking to your friend.'},
      { q:'Which red flags were present?', options:[
        {t:'Secrecy request, urgency, refusal to call, unfamiliar UPI ID', correct:true},
        {t:'The message was friendly in tone', correct:false},
        {t:'It happened on social media', correct:false},
      ], explain:'These combined signals are far stronger evidence than the platform the message arrived on.'},
    ]
  },
];

const riskLabel = { high:'High risk', med:'Common', new:'Trending' };

/* ---------- LEVELS ---------- */
const LEVELS = [
  { level:1, name:'Beginner',       xpNeeded:0,   icon:'🌱' },
  { level:2, name:'Aware Citizen',  xpNeeded:60,  icon:'👀' },
  { level:3, name:'Scam Hunter',    xpNeeded:150, icon:'🕵️' },
  { level:4, name:'Cyber Warrior',  xpNeeded:280, icon:'🛡️' },
  { level:5, name:'Fraud Detector', xpNeeded:450, icon:'🔍' },
  { level:6, name:'Scam Master',    xpNeeded:650, icon:'👑' },
];

function levelForXp(xp){
  let cur = LEVELS[0];
  for(const l of LEVELS){ if(xp >= l.xpNeeded) cur = l; }
  return cur;
}
function nextLevelInfo(xp){
  const cur = levelForXp(xp);
  const idx = LEVELS.findIndex(l=>l.level===cur.level);
  return idx < LEVELS.length-1 ? LEVELS[idx+1] : null;
}

/* ---------- BADGES ---------- */
const BADGES = [
  { id:'otp_defender',     icon:'🔐', name:'OTP Defender',          cond: s => s.completed.includes('otp') && s.scamIq >= 50 },
  { id:'scam_hunter',      icon:'🕵️', name:'Scam Hunter',           cond: s => s.completed.length >= 4 },
  { id:'cyber_warrior',    icon:'🛡️', name:'Cyber Warrior',         cond: s => s.level >= 4 },
  { id:'fraud_detector',   icon:'🔍', name:'Fraud Detector',        cond: s => s.completed.includes('kyc') && s.completed.includes('call') },
  { id:'investment_expert',icon:'📈', name:'Investment Expert',     cond: s => s.completed.includes('invest') },
  { id:'digital_arrest_survivor', icon:'🚨', name:'Digital Arrest Survivor', cond: s => s.completed.includes('arrest') },
];

/* ---------- ACHIEVEMENTS ---------- */
const ACHIEVEMENTS = [
  { id:'first_sim',   icon:'🎬', name:'First Steps', desc:'Complete your first simulation', cond: s => s.completed.length >= 1, reward:{coins:20,xp:0} },
  { id:'earn_500',    icon:'💰', name:'Coin Collector', desc:'Earn 500 coins total (lifetime)', cond: s => s.lifetimeCoins >= 500, reward:{coins:0,xp:30} },
  { id:'level_5',     icon:'⭐', name:'Rising Star', desc:'Reach Level 5 — Fraud Detector', cond: s => s.level >= 5, reward:{coins:100,xp:0} },
  { id:'all_categories', icon:'🏁', name:'Full Coverage', desc:'Complete every scam category', cond: s => s.completed.length >= scenarios.length, reward:{coins:200,xp:50} },
];


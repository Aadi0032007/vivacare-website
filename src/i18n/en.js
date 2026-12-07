// Every word on the English page that is not a clinic fact (those live in data.js).
// hi.js mirrors this file key for key; render.js reads from whichever language it is building.
// Values may contain simple markup (<em>, <strong>, <br>); functions fill in names and numbers.
export default {
  lang: 'en',
  html: 'en-IN',          // <html lang>
  locale: 'en-IN',        // dates and numbers
  ogLocale: 'en_IN',
  path: '/',
  name: 'English',        // what the language switch calls this language
  glyph: 'A',
  mapLang: 'en',

  meta: {
    title: 'Vivacare by Dr Niraj · Heart, lung, joint and skin care in Bariatu, Ranchi',
    description: 'Vivacare is senior cardiologist Dr Niraj Prasad’s clinic in Bariatu, Ranchi, with specialists in cardiology, pulmonology, orthopaedics and dermatology. Book your appointment on WhatsApp.',
    ogTitle: 'Vivacare by Dr Niraj · It starts with you.',
    ogDescription: 'Healthy hearts. Clear breaths. Strong joints. Radiant skin. Four specialists under one roof in Bariatu, Ranchi.',
    schema: 'Specialist clinic in Bariatu, Ranchi for cardiology, pulmonology, orthopaedics and dermatology, led by senior cardiologist Dr Niraj Prasad.'
  },

  photos: {
    family: 'Four generations of women from one family smiling together in a garden, the youngest a toddler',
    hands: 'Two people holding hands, one comforting the other',
    hundru: 'Hundru Falls near Ranchi, water falling over terraced rock into a green pool',
    consult: 'Dr Niraj Prasad checking a patient’s blood pressure during a consultation',
    walk: 'An older couple walking across a park with rolled yoga mats',
    portrait: name => `Portrait of ${name}`,
    founderPortrait: 'Portrait of Dr Niraj Prasad in a white coat'
  },

  common: {
    book: 'Book',
    bookOnWhatsApp: 'Book on WhatsApp',
    bookWith: short => `Book with ${short}`,
    founder: 'Founder',
    profile: 'Profile',
    close: 'Close',
    getDirections: 'Get directions',
    address: 'Address',
    closed: day => `${day} closed`,
    and: ' and ',
    keepScrolling: 'Keep scrolling',
    keepSwiping: 'Keep swiping',
    keepSwipingUp: 'Keep swiping up'
  },

  header: {
    skip: 'Skip to content',
    logo: 'Vivacare by Dr Niraj: back to top',
    nav: ['Our story', 'Dr Niraj', 'Care', 'Doctors', 'Visit'],
    navLabel: 'Main',
    menuLabel: 'Menu',
    book: 'Book<span class="hb-extra"> on WhatsApp</span>',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    switchTitle: 'Read this page in English'
  },

  chooser: {
    label: 'Choose your language',
    note: 'You can change it any time from the menu.'
  },

  intro: {
    label: 'Welcome to Vivacare',
    cueFine: 'Scroll to begin',
    cueTouch: 'Swipe up to begin'
  },

  hero: {
    eyebrow: 'Bariatu, Ranchi',
    line1: 'It starts with you.',
    line2: 'And everyone you live for.',
    lede: 'Specialist care for your heart, lungs, joints and skin, led by senior cardiologist Dr Niraj Prasad. Four doctors, one roof, and time to listen.',
    meet: 'Meet Dr Niraj'
  },

  manifesto: {
    eyebrow: 'Our story begins with a name',
    text: '<span class="viva">Viva</span> means life. Care is what we bring to it. Vivacare is Dr Niraj Prasad’s clinic in Bariatu: four specialists under one roof, and one simple promise. You leave every visit understanding more, worrying less, and living <em>fuller.</em>'
  },

  anatomy: {
    eyebrow: 'Read our logo',
    title: 'The person in our logo <em>is you.</em>'
  },

  founder: {
    name: 'Dr. Niraj Prasad',
    role: 'Founder · Senior Consultant Cardiologist',
    cursor: 'Meet',
    consult: 'Listening first, always.',
    eyebrow: 'The founder',
    title: 'He could have practised anywhere. <em>He chose home.</em>',
    lede: 'Dr Niraj Prasad trained at JIPMER, Puducherry, and SGPGIMS, Lucknow, two of India’s most respected medical institutions. When opportunities came from overseas, he turned them down and came back to Ranchi, to build heart care for people who once had to travel far for it.',
    stats: ['cases in interventional cardiology', 'the year his life in medicine began, at JIPMER', 'specialties he has brought together at Vivacare'],
    fullProfile: 'Full profile',
    journey: 'A life in medicine'
  },

  promises: {
    eyebrow: 'Four specialties, one roof',
    sub: 'The words under our logo are not a slogan. They are four promises, and each one has a specialist behind it.'
  },

  lens: {
    eyebrow: 'How we see you',
    title: 'Medicine reads the numbers. <em>Care reads the person.</em>',
    hintFine: 'Move your cursor to look closer.',
    hintTouch: 'Behind every reading, there is a life.'
  },

  doctors: {
    eyebrow: 'Your doctors',
    title: 'Four specialists. <em>One way of caring.</em>',
    sub: 'Different fields of medicine, one shared belief: you deserve time, clarity and a plan you understand.'
  },

  pillars: {
    eyebrow: 'The pillars of Vivacare',
    title: 'The hands that <em>hold it all together.</em>',
    sub: 'A good clinic is more than its doctors. Our two managers run Vivacare day to day, so that everything around your care runs smoothly.',
    role: 'Clinic manager',
    family: doctor => `Wife of ${doctor}`
  },

  booking: {
    eyebrow: 'Appointments',
    title: 'Book in one message. <em>Confirmed on WhatsApp.</em>',
    sub: 'No forms to print and no waiting on hold. Choose your doctor and a time that suits you, and WhatsApp opens with your request ready to send.',
    how: ['Choose a doctor and time', 'Send it on WhatsApp', 'The clinic confirms your slot'],
    who: 'Who would you like to see?',
    helpChoose: 'Help me choose',
    notSure: 'Not sure yet',
    when: 'When suits you?',
    dayLabel: 'Preferred day',
    dateLabel: 'Preferred date',
    dateHint: 'Monday to Saturday. The clinic is closed on Sundays.',
    timeLabel: 'Preferred time',
    about: 'A little about you',
    name: 'Patient’s name',
    namePlaceholder: 'Full name',
    visitLabel: 'Type of visit',
    firstVisit: 'First visit',
    followUp: 'Follow-up',
    note: 'Anything the team should know?',
    optional: 'Optional',
    notePlaceholder: 'For example, “Prefer an early slot” or “Hindi preferred”',
    submit: 'Continue on WhatsApp',
    privacy: 'Nothing is saved on this website. Your request goes straight to the clinic’s WhatsApp and the team replies to confirm. <strong>In an emergency, call 108.</strong>',
    chatName: 'Vivacare Clinic',
    chatStatus: 'Replies during clinic hours',
    chatDay: 'Today',
    chatNow: 'now',
    chatReply: 'Thank you! We’ve received your request and will confirm your slot shortly 🙏',
    chatInput: 'Message',
    caption: 'A preview of your message. The reply comes from the clinic team.'
  },

  // Read by booking.js in the browser (rendered into the page as JSON).
  message: {
    hello: 'Hello Vivacare 👋',
    intro: 'I’d like to book an appointment.',
    patient: 'Patient',
    doctor: 'Doctor',
    anyDoctor: 'Not sure yet, please help me choose',
    day: 'Preferred day',
    time: 'Preferred time',
    visit: 'Visit',
    firstVisit: 'First visit',
    followUp: 'Follow-up',
    note: 'Note',
    today: 'Today',
    otherDate: 'Or choose another date',
    sunday: 'The clinic is closed on Sundays. Please choose Monday to Saturday.',
    past: 'Please choose today or a later date.',
    needDoctor: 'choose a doctor',
    needDay: 'pick a day',
    needSlot: 'choose morning or afternoon',
    needName: 'add the patient’s name',
    almost: 'Almost there. Please {list}.',
    and: ' and ',
    sent: 'WhatsApp is opening with your request. Press send, and the clinic will reply to confirm.'
  },

  visit: {
    eyebrow: 'Rooted in Ranchi',
    title: 'Close to home. <em>Close to you.</em>',
    text: 'Vivacare is in Bariatu, just off Lalu Khatal Road, behind the Malabar building. Ranchi has given Dr Niraj his life’s work. This clinic is his way of giving back.',
    seeMap: 'See the map',
    hours: 'Consultation hours',
    call: 'Call the clinic',
    credit: 'Hundru Falls, near Ranchi. Photo: Kingshuk Mondal, CC BY 4.0'
  },

  faq: {
    hello: 'Hello Vivacare, I have a question.',
    eyebrow: 'Good to know',
    title: 'Questions, <em>answered.</em>',
    more: (wa, tel) => `Something else on your mind? <a href="${wa}" target="_blank" rel="noopener">Ask us on WhatsApp</a> or call ${tel}.`
  },

  closing: {
    lines: ['More morning walks.', 'More deep breaths.', 'More life.'],
    cta: 'Book your visit on WhatsApp'
  },

  find: {
    eyebrow: 'Find us',
    title: 'Right here, <em>in Bariatu.</em>',
    lede: 'Tap the map for live directions from wherever you are. The pin marks our door.',
    plusCode: 'Plus Code',
    hours: 'Hours',
    open: 'Open in Google Maps',
    mapTitle: 'Map showing Vivacare by Dr Niraj in Bariatu, Ranchi'
  },

  footer: {
    label: 'Footer',
    place: 'Bariatu, Ranchi',
    emergency: 'Not for emergencies. Call 108 for an ambulance.',
    credits: 'Photo credits',
    privacy: 'Privacy',
    poweredBy: 'Powered by'
  },

  profile: {
    qualifications: 'Qualifications',
    areas: 'Areas of care',
    registration: 'Medical registration no.'
  },

  credits: {
    eyebrow: 'With thanks',
    title: 'Photo credits',
    text: 'Photographs of the doctors are their own. Other photographs are illustrative and do not show the clinic’s patients.'
  },

  privacy: {
    eyebrow: 'Plainly put',
    title: 'Your privacy',
    text: [
      'This website has no cookies, analytics or advertising trackers, and it does not store anything you type. The only thing it remembers, on your own device, is the language you chose.',
      'When you use “Continue on WhatsApp”, your browser opens WhatsApp with a message built from your choices. Nothing is sent until you press send in WhatsApp. From then on the message is a conversation between you and the clinic, and WhatsApp’s own privacy policy applies.',
      'Please don’t share detailed medical information over WhatsApp. Your doctor will go through everything with you in person.'
    ]
  }
};

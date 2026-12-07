// All clinic content lives here. render.js turns it into the page at build time,
// and booking.js reads it in the browser, so edit facts in one place only.

export const clinic = {
  name: 'Vivacare by Dr Niraj',
  // Appointment requests open a WhatsApp chat with this number (country code + number, digits only).
  // It must be a WhatsApp account the front desk watches during clinic hours.
  whatsapp: '919334701626',
  whatsappDisplay: '+91 93347 01626',
  phone: '+919334701626',
  phoneDisplay: '+91 93347 01626',
  alternatePhone: '+916398368721',
  alternateDisplay: '+91 63983 68721',
  addressLines: ['Shreya Enclave Lane, behind Malabar Building', 'Lalu Khatal Road, Bariatu', 'Ranchi, Jharkhand 834009'],
  address: 'Shreya Enclave Lane, behind Malabar Building, Lalu Khatal Road, Bariatu, Ranchi, Jharkhand 834009',
  // The clinic's exact pin (https://maps.app.goo.gl/WPWdyLWbGtik6guR6 resolves to these coordinates).
  maps: 'https://maps.app.goo.gl/WPWdyLWbGtik6guR6',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=23.401322,85.359815',
  mapEmbed: 'https://maps.google.com/maps?q=23.401322,85.359815&z=17&hl=en&output=embed',
  plusCode: 'C925+GWG Ranchi',
  geo: { lat: 23.401322, lng: 85.359815 },
  days: 'Monday to Saturday',
  slots: [
    { id: 'morning', label: 'Morning', time: '10 am – 2 pm' },
    { id: 'afternoon', label: 'Afternoon', time: '3 pm – 5 pm' }
  ],
  closed: 'Sunday'
};

// colour keys map to the four tagline colours in the logo: heart (red), breath (blue), joint (green), skin (purple)
export const doctors = [
  {
    id: 'niraj',
    name: 'Dr. Niraj Prasad',
    short: 'Dr Niraj',
    initials: 'NP',
    specialty: 'Cardiology',
    role: 'Senior Consultant Cardiologist',
    lead: true,
    qualifications: ['MBBS (JIPMER)', 'MD, General Medicine (JIPMER)', 'DM, Cardiology (SGPGIMS)', 'DNB', 'FACC'],
    registration: '43908',
    colour: 'heart',
    photo: { src: '/images/doctors/niraj-prasad', widths: [600, 1080], w: 1080, h: 1494, position: '50% 22%' },
    summary: 'Founder of Vivacare and one of the senior cardiologists of the Bihar–Jharkhand region, with a career spent in interventional, clinical and preventive cardiology.',
    focus: ['Interventional cardiology', 'Coronary and structural heart disease', 'Heart failure management', 'Clinical and preventive cardiology']
  },
  {
    id: 'nishant',
    name: 'Dr. Kumar Nishant',
    short: 'Dr Nishant',
    initials: 'KN',
    specialty: 'Pulmonology',
    role: 'Consultant Interventional Pulmonologist',
    qualifications: ['MBBS', 'MD, Respiratory Medicine'],
    registration: '9500',
    colour: 'breath',
    photo: { src: '/images/doctors/kumar-nishant', widths: [640], w: 640, h: 800, position: '50% 30%' },
    summary: 'A chest specialist who evaluates and treats conditions of the lungs and airways, including interventional pulmonology procedures.',
    focus: ['Asthma and COPD', 'Pneumonia and tuberculosis', 'Interstitial lung disease', 'Sleep-related breathing disorders', 'Breathlessness and chronic cough', 'Interventional pulmonology (EBUS)']
  },
  {
    id: 'naman',
    name: 'Dr. Kumar Naman',
    short: 'Dr Naman',
    initials: 'KN',
    specialty: 'Orthopaedics',
    role: 'Consultant Orthopaedician',
    qualifications: ['MBBS', 'MS, Orthopaedics'],
    registration: '215753',
    colour: 'joint',
    summary: 'An orthopaedic surgeon focused on bones, joints and the everyday movement that keeps life going.',
    focus: ['Bone and joint health', 'Joint pain and stiffness', 'Back and neck concerns', 'Injuries and orthopaedic follow-up']
  },
  {
    id: 'bhavana',
    name: 'Dr. Bhavana N. Agrawal',
    short: 'Dr Bhavana',
    initials: 'BA',
    specialty: 'Dermatology',
    role: 'Consultant Dermatologist',
    qualifications: ['MBBS', 'MD, Dermatology'],
    registration: '175756',
    colour: 'skin',
    summary: 'A dermatologist who gives every skin, hair and nail concern individual attention.',
    focus: ['Skin concerns', 'Rashes and allergies', 'Hair and scalp', 'Nail health']
  }
];

// The two managers who run the clinic day to day: "the pillars of Vivacare". `family` is the id of
// the doctor each is married to; `colour` follows that doctor's specialty. Add an optional `bio`
// (one or two sentences) once each has approved one. Confirm names and spelling with them before launch.
// Without a `photo`, the card shows the initials instead.
export const managers = [
  { id: 'bindu', name: 'Bindu Prasad Ridhima', initials: 'BP', family: 'niraj', colour: 'heart',
    photo: { src: '/images/team/bindu-prasad', widths: [480, 960], w: 960, h: 1200, position: '50% 30%' } },
  { id: 'gayatri', name: 'Gayatri Saini', initials: 'GS', family: 'nishant', colour: 'breath' }
];

// The four promises in the logo's tagline, one per specialty, in the logo's order.
export const promises = [
  {
    colour: 'heart',
    word: 'Healthy Hearts.',
    doctor: 0,
    lede: 'For every morning walk you mean to keep taking.',
    body: 'Cardiology at Vivacare is led by Dr Niraj Prasad himself. Decades of interventional and preventive experience, brought into a calm consultation where you come away understanding your heart, not just your report.',
    image: { src: '/images/photos/heart', widths: [700, 1300], w: 1300, h: 1950, alt: 'An older couple jogging together along a tree-lined path', position: '50% 40%' }
  },
  {
    colour: 'breath',
    word: 'Clear Breaths.',
    doctor: 1,
    lede: 'For the deep breath you should never have to think about.',
    body: 'Dr Kumar Nishant evaluates and treats conditions of the lungs and airways, from asthma, COPD and persistent cough to sleep-related breathing problems, with interventional pulmonology when you need it.',
    image: { src: '/images/photos/breath', widths: [700, 1300], w: 1300, h: 1950, alt: 'A woman by the sea with her eyes closed, breathing in the breeze', position: '50% 30%' }
  },
  {
    colour: 'joint',
    word: 'Strong Joints.',
    doctor: 2,
    lede: 'For stairs, school runs and everything after.',
    body: 'Dr Kumar Naman brings orthopaedic care for bones, joints and mobility. Together you work out what is behind the pain and plan your way back to the movement that matters to you.',
    image: { src: '/images/photos/joints', widths: [900, 1800], w: 1800, h: 1200, alt: 'A person in running shoes climbing outdoor stone steps', position: '50% 60%' }
  },
  {
    colour: 'skin',
    word: 'Radiant Skin.',
    doctor: 3,
    lede: 'For feeling at home in your own skin.',
    body: 'Dr Bhavana N. Agrawal offers dermatology consultations that give your skin, hair and nail concerns the individual attention they deserve, with a plan made for you.',
    image: { src: '/images/photos/skin', widths: [700, 1300], w: 1300, h: 1950, alt: 'A smiling young woman in warm sunlight holding a peacock feather', position: '50% 25%' }
  }
];

// Dr Niraj's journey, from the clinic signboard and a press feature on him. Confirm with him before launch.
export const journey = [
  { mark: '1982', place: 'JIPMER, Puducherry', title: 'MBBS', text: 'As a student he became joint secretary of the Junior Resident Doctors’ Association and led a national movement for fair stipends for young doctors.' },
  { mark: 'MD', place: 'JIPMER, Puducherry', title: 'General Medicine', text: 'Postgraduate training in internal medicine, the foundation for caring for the whole patient.' },
  { mark: 'DM', place: 'SGPGIMS, Lucknow', title: 'Cardiology', text: 'Super-speciality training in cardiology, followed by DNB certification and Fellowship of the American College of Cardiology.' },
  { mark: 'Home', place: 'Ranchi, Jharkhand', title: 'He chose Ranchi', text: 'Offered opportunities overseas, he came home instead, to build cardiac services that had been out of reach for people here.' },
  { mark: 'Now', place: 'Bariatu, Ranchi', title: 'Vivacare', text: 'His own clinic, with specialists for the lungs, joints and skin alongside cardiology, all under one roof.' }
];

export const anatomy = [
  { part: 'head', label: 'The head', title: 'You, at the centre.', text: 'Every visit begins with your story: what you feel, what worries you, what you want to get back to. Everything else follows from that.' },
  { part: 'body', label: 'The open arms', title: 'Lifted, not just treated.', text: 'Good care should leave you lighter. You should leave clear about what is happening and confident about what comes next.' },
  { part: 'leaf', label: 'The leaf', title: 'Healing, at its own pace.', text: 'Recovery has a rhythm of its own. We plan follow-ups around yours and stay with you between visits.' },
  { part: 'path', label: 'The golden path', title: 'Always a way forward.', text: 'From your first WhatsApp message to your follow-up, one team, and a clear next step after every visit.' }
];

export const faqs = [
  { q: 'How do I book an appointment?', a: 'Use any “Book on WhatsApp” button. Choose your doctor, a preferred day and a time of day, and WhatsApp opens with your request already written. Press send and the clinic team will reply to confirm a time. You can also call the clinic.' },
  { q: 'Is my appointment confirmed once I send the message?', a: 'Not yet. Your message is a request. The clinic team replies on WhatsApp with a confirmed time, usually during clinic hours. If a slot is full, they will suggest the nearest one available.' },
  { q: 'Do I need to share medical details on WhatsApp?', a: 'No. Your name, the doctor you’d like to see and a preferred time are enough. Your doctor will go through everything with you in person.' },
  { q: 'Which specialist should I see?', a: 'Cardiology for the heart, pulmonology for the lungs and breathing, orthopaedics for bones and joints, and dermatology for skin, hair and nails. If you are not sure, choose “Help me choose” and the team will guide you.' },
  { q: 'What should I bring to my first visit?', a: 'Previous prescriptions, any recent test reports or scans, a list of the medicines you take, and the questions you would like to ask.' },
  { q: 'What if it is an emergency?', a: 'Vivacare is an outpatient clinic and cannot respond to emergencies over WhatsApp. For chest pain, severe breathlessness or any emergency, call 108 for an ambulance or 112, or go straight to the nearest hospital emergency department.' }
];

// Photo credits. The doctors' photographs come from their own Google Business listings.
export const credits = [
  { what: 'Four generations of a family', who: 'Pexels', url: 'https://www.pexels.com/photo/four-generations-celebrating-family-in-the-outdoors-34572615/', licence: 'Pexels licence' },
  { what: 'Couple jogging', who: 'Pexels', url: 'https://www.pexels.com/photo/elderly-couple-jogging-together-8795582/', licence: 'Pexels licence' },
  { what: 'Breathing by the sea', who: 'Pexels', url: 'https://www.pexels.com/photo/woman-breathing-fresh-air-near-sea-9741068/', licence: 'Pexels licence' },
  { what: 'Climbing steps', who: 'Unsplash', url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8', licence: 'Unsplash licence' },
  { what: 'Portrait in sunlight', who: 'Pexels', url: 'https://www.pexels.com/photo/portrait-of-indian-woman-in-sunlight-15602468/', licence: 'Pexels licence' },
  { what: 'Hands held in care', who: 'Unsplash', url: 'https://images.unsplash.com/photo-1584515933487-779824d29309', licence: 'Unsplash licence' },
  { what: 'Woman with a phone', who: 'Pexels', url: 'https://www.pexels.com/photo/woman-in-traditional-clothing-sitting-with-cellphone-17595469/', licence: 'Pexels licence' },
  { what: 'Couple walking with yoga mats', who: 'Pexels', url: 'https://www.pexels.com/photo/an-elderly-couple-walking-together-while-carrying-rolled-yoga-mats-and-a-water-bottle-8939936/', licence: 'Pexels licence' },
  { what: 'Patratu Valley at night', who: 'Jharkhand Tourism Department, Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Patratu_Valley_at_night.jpg', licence: 'CC0' },
  { what: 'Hundru Falls, Jharkhand', who: 'Kingshuk Mondal, Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Hundru_Falls,_Jharkhand,_India.jpg', licence: 'CC BY 4.0' }
];

/* ============================================================
   Start something (docs/one-site-plan.md, Phase 2, and the preview v3 add-on).

   The one way to get in touch: one question per screen, a review, then it
   sends through Web3Forms. The layout is StartFlow.js and start.css; every
   word is here.

   START_FLOW   true: every Start something, Work with me and Contact button
                opens this, and /start, /work-with-me and /contact all land on
                it. The old Work with me page (StudioPage.js) and its EmailJS
                form (ContactForm.js) are parked, not deleted. false brings
                them back.

   WEB3FORMS_KEY  the access key comes from REACT_APP_WEB3FORMS_KEY, set in
                Vercel and read when the site is built. It is never written
                here. With no key the form says so and offers a plain email
                that already holds the answers.

   paths        the four ways in. Each has its color, the pose Scott takes on
                the side panel, and its questions in order. Every path ends
                with the same contact screen and the review.
   question kinds:
     pick       one choice; picking it moves on
     multi      as many as they like, then Next
     long       a few lines (a text box)
     short      one line
     link       a web address (optional)
   ============================================================ */

export const START_FLOW = true;
export const START_PATH = '/start';
export const WEB3FORMS_KEY = process.env.REACT_APP_WEB3FORMS_KEY || '';
export const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
/* Scott's free 45-minute call: his Google Calendar booking page (Dec 20, Scott: "just add a google link to my
   calendar", "also put it on the Services page"). It shows as a button on the thank-you screen here and at the
   end of Services. Empty: no button anywhere. Link from Scott, Dec 23 ("start somthing Link to google booking"). */
export const CALL_URL = 'https://calendar.app.google/keU9cjL22ZkanoS57';
export const CALL_LABEL = 'Book a free 45-minute call';

export const START = {
  close: 'Close',
  time: 'Takes about 2 minutes',
  step: function(n, of){ return 'Step ' + n + ' of ' + of; },
  back: '← Back',
  next: 'Next →',
  optional: 'Optional',
  required: 'This one needs an answer.',
  /* under the flow, for anyone who would rather just write */
  orEmail: 'Rather just email?',

  first: {
    title: 'What brings you here?',
    ways: [
      { id:'project',  label:'A project',              line:'A brand, a website, a tool, print or a picture.' },
      { id:'partner',  label:'Partner or collab',      line:'You make things too. Let’s make one together.' },
      { id:'teaching', label:'Teaching or a workshop', line:'A class visit, a workshop, a talk or a panel.' },
      { id:'hi',       label:'Just saying hi',         line:'No project needed.' }
    ]
  },

  paths: {
    project: { name:'A project', color:'coral', pose:'thumbs', questions:[
      { id:'what', kind:'multi', title:'What can I help you make?', hint:'Pick as many as you like.',
        options:['Brand identity', 'Website', 'Digital tool or app', 'Print and reports', 'Illustration', 'Not sure yet'] },
      { id:'who', kind:'pick', title:'Who is it for?',
        options:['Nonprofit', 'Small business', 'New venture', 'School or institution', 'Something else'] },
      { id:'about', kind:'long', title:'Tell me a little about it.', hint:'A few lines is plenty.' }
    ] },
    partner: { name:'Partner or collab', color:'teal', pose:'heart', questions:[
      { id:'do', kind:'short', title:'What do you do?', hint:'Designer, artist, developer, maker…' },
      { id:'mind', kind:'long', title:'What do you have in mind?', hint:'A few lines is plenty.' },
      { id:'link', kind:'link', title:'Got a link to your work?', hint:'A site, a portfolio or a profile.', optional:true }
    ] },
    teaching: { name:'Teaching or a workshop', color:'blue', pose:'thumbs', questions:[
      { id:'kind', kind:'pick', title:'What kind?', options:['Class visit', 'Workshop', 'Talk or panel'] },
      { id:'when', kind:'short', title:'When are you thinking?', hint:'A date, a month, or “not sure yet”.' },
      { id:'about', kind:'long', title:'Tell me a little more.', hint:'Who it’s for, how many people, where.' }
    ] },
    hi: { name:'Just saying hi', color:'aqua', pose:'coffee', questions:[
      { id:'note', kind:'long', title:'Say hi.', hint:'What’s on your mind?' }
    ] }
  },

  /* the last screen on every path */
  contact: {
    title: 'How should I get back to you?',
    name: 'Your name',
    ways: ['Email', 'Phone call', 'Text'],
    email: 'Your email',
    phone: 'Your phone number',
    badEmail: 'That email doesn’t look right yet.',
    badPhone: 'That number doesn’t look right yet.',
    heard: 'How did you hear about me?',
    heardFrom: ['LinkedIn', 'Instagram', 'A friend or client', 'Google', 'Saw my work', 'Other']
  },

  review: {
    title: 'Look right?',
    edit: 'Edit',
    path: 'What brings you here',
    name: 'Name',
    getBack: 'Get back to me by',
    heard: 'Heard about me from',
    send: 'Send it',
    sending: 'Sending…'
  },

  /* after it sends. The free 45-minute call button (CALL_URL above) sits beside Back home */
  thanks: {
    title: function(first){ return first ? 'Got it. Thanks, ' + first + '!' : 'Got it. Thanks!'; },
    line: function(way){
      if (way === 'Phone call') return 'I’ll give you a call.';
      if (way === 'Text') return 'I’ll text you back.';
      return 'I’ll get back to you by email.';
    },
    home: 'Back home',
    again: 'Start something else'
  },

  /* when it can't send */
  failed: {
    noKey: 'This form isn’t connected yet, so it can’t send.',
    error: 'That didn’t send.',
    mail: 'Email it to me instead',
    mailNote: 'Your answers are already in it.'
  },

  /* the email Scott gets. Its subject names the path, like "New project: Website, nonprofit" */
  subject: function(path, a){
    if (path === 'project'){
      var what = (a.what || []).join(', ');
      var who = (a.who || '').toLowerCase();
      return 'New project: ' + [what, who].filter(Boolean).join(', ');
    }
    if (path === 'partner') return 'New partner or collab: ' + (a.do || a.name || '');
    if (path === 'teaching') return 'New teaching request: ' + (a.kind || '');
    return 'Someone said hi: ' + (a.name || '');
  }
};

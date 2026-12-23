/**
 * Patch message files for the public refocus. German is canonical; other
 * locales get the same keys so the i18n audit stays honest.
 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'messages');

const copy = {
  de: {
    navMachines: 'Maschinen',
    navMachinesDesc: 'Geprüfte Laptops zum Bauen',
    navLearn: 'Lernen',
    navLearnDesc: 'Vom ersten Start zum ersten eigenen Werk',
    navDonate: 'Spenden',
    navDonateDesc: 'Den Verein unterstützen',
    navAbout: 'Über uns',
    navAboutDesc: 'Verein in Gründung, Zürich',
    metaTagline: 'Intelligenz, für alle.',
    metaDescription:
      '{orgName} macht Intelligenz für alle zugänglich: Hardware, Linux, Wissen und Fähigkeiten, damit jede Person bauen kann.',
    footerMission:
      'Zugang zu Intelligenz, damit alle bauen, schaffen, programmieren, Kunst und Musik machen und Probleme lösen können.',
    home: {
      meta: {
        title: 'Intelligenz, für alle',
        description:
          'Zugang zu Hardware, Linux, Wissen und Fähigkeiten, damit alle bauen, schaffen und Probleme lösen können.',
        keywords:
          'Laptop, Linux, Fedora, Tlonix, lernen, bauen, Zürich, Intelligenz, Workshop, spenden',
      },
      hero: {
        positioning: 'evig · Zürich',
        title: 'Intelligenz, für alle.',
        lede: 'Hardware, Software, Wissen. Damit du bauen kannst.',
        cta: 'Maschinen ansehen',
      },
      slot: { alt: 'Bild folgt', label: 'Maschine' },
      access: {
        eyebrow: 'Zugang',
        heading: 'Vier Dinge, die Intelligenz erreichbar machen.',
        items: {
          hardware: {
            title: 'Hardware',
            body: 'Ein Computer, mit dem du am ersten Tag arbeiten kannst.',
          },
          software: {
            title: 'Software',
            body: 'Linux. Fedora zuerst. Tlonix als frühe Vorschau, optional.',
          },
          information: {
            title: 'Information',
            body: 'Offene Anleitungen, ehrlich darüber, was geht.',
          },
          skills: {
            title: 'Fähigkeiten',
            body: 'Kurse vom frischen Gerät bis zum ersten eigenen Werk.',
          },
        },
      },
      close: { heading: 'Anfangen.', learn: 'Lernen', donate: 'Spenden' },
    },
    machines: {
      meta: {
        title: 'Maschinen',
        description: 'Geprüfte gebrauchte Business-Laptops. Leer, solange kein Bestand da ist.',
      },
      hero: {
        title: 'Maschinen',
        lede: 'Business-Laptops ab 2016, 16 GB RAM, SSD. {os} ist vorinstalliert.',
        cta: 'Maschine anfragen',
      },
      empty: {
        title: 'Noch keine Maschine im Bestand.',
        line: 'Sobald eine geprüfte Maschine bereit ist, steht sie hier.',
        cta: 'Maschine anfragen',
      },
      later: 'Neue Hardware folgt später.',
      trust: {
        checked: 'Von evig geprüft',
        unchecked: 'Noch nicht von evig geprüft',
        community: 'Privates Inserat',
      },
      product: {
        os: '{os} ist vorinstalliert.',
        canDo:
          'Für Schreiben, Code, Gestaltung und kleine lokale Modelle auf dem Prozessor. Für Cloud-KI eingerichtet, sobald du ein Konto hast.',
        tlonixTested: 'Tlonix 0.2 als frühe Vorschau, optional. Auf diesem Modell getestet.',
        tlonixNext: 'Tlonix ist auf diesem Modell als Nächstes vorgesehen, noch nicht angeboten.',
        cta: 'Diese Maschine anfragen',
      },
      request: {
        metaTitle: 'Maschine anfragen',
        metaDescription: 'Sag uns, welche Maschine du brauchst.',
        title: 'Maschine anfragen',
        lede: 'Beschreib, wofür du den Computer brauchst. Wir antworten, sobald wir können.',
        name: 'Name',
        email: 'E-Mail',
        message: 'Nachricht',
        submit: 'Anfrage senden',
        sending: 'Wird gesendet…',
        sent: 'Danke. Wir haben die Anfrage erhalten.',
        error: 'Die Anfrage konnte nicht gesendet werden. Schreib uns direkt.',
        prefill: 'Ich interessiere mich für: {title}',
        prefillEmpty: 'Ich suche eine Maschine zum Bauen, Schreiben oder Gestalten.',
      },
    },
    learn: {
      meta: {
        title: 'Lernen',
        description: 'Vom frischen Gerät zum ersten eigenen Werk mit KI.',
      },
      hero: {
        title: 'Lernen',
        lede: 'Vom ersten Start bis zu dem, was du selbst baust.',
        cta: 'Starten',
      },
      courses: {
        heading: 'Kurse',
        empty: 'Gerade ist kein Kurs ausgeschrieben. Schreib uns, wenn du einen brauchst.',
      },
      guides: {
        heading: 'Der Weg',
        body: 'Maschine einrichten. Linux verstehen. Ein erstes Stück Code, Text, Bild oder Musik machen.',
      },
    },
    donate: {
      meta: {
        title: 'Spenden',
        description: 'evig unterstützen. Noch ohne Vereinskonto.',
      },
      hero: {
        title: 'Spenden',
        lede: 'Hilf mit, Intelligenz zugänglich zu machen.',
        ledeBank: 'Überweise auf das Vereinskonto.',
        cta: 'Spenden',
      },
      noAccount:
        'evig hat noch kein eigenes Bankkonto. Schreib uns, wenn du unterstützen willst. Wir zeigen keine leeren Kontodaten.',
      devices: {
        heading: 'Gerät abgeben',
        intro: 'Ein Laptop, der noch arbeiten kann, kann bei jemand anderem weiterbauen.',
      },
    },
    about: {
      meta: {
        title: 'Über uns',
        description: 'evig ist ein Verein in Gründung in Zürich.',
      },
      hero: {
        eyebrow: 'Über uns',
        title: 'Zugang zu Intelligenz.',
        subtitle: 'Damit alle bauen können.',
        cta: 'Maschinen ansehen',
      },
      mission: {
        title: 'Wofür evig da ist',
        body: 'Hardware, Software, Information, Fähigkeiten. Zusammen ergeben sie Zugang zu Intelligenz.',
      },
      org: {
        title: 'Der Verein',
        body: '{name} ist ein Verein {form}, {year}, {place}. Noch nicht eingetragen, noch nicht steuerbefreit.',
        person: 'Öffentlich nennt evig die Person dahinter Cato.',
      },
      membership: {
        title: 'Mitgliedschaft',
        body: 'Die Mitgliedschaft beginnt mit der Gründungsversammlung. Bis dahin nehmen wir niemanden zur Zahlung auf.',
        cta: 'Mehr zur Mitgliedschaft',
      },
    },
    abosSubtitle:
      'Teile ein Abo mit der evig-Community. Jede und jeder zahlt nur den eigenen Anteil.',
    sharingBody:
      'Auf dieser Plattform kann man ein Abo mit anderen teilen und zahlt nur den eigenen Anteil.',
  },
  en: {
    navMachines: 'Machines',
    navMachinesDesc: 'Checked laptops for building',
    navLearn: 'Learn',
    navLearnDesc: 'From first boot to a first made thing',
    navDonate: 'Donate',
    navDonateDesc: 'Support the association',
    navAbout: 'About',
    navAboutDesc: 'Association in formation, Zürich',
    metaTagline: 'Intelligence, for everyone.',
    metaDescription:
      '{orgName} makes intelligence accessible: hardware, Linux, knowledge and skill, so anyone can build.',
    footerMission:
      'Access to intelligence, so anyone can build, create, code, make art and music, and solve problems.',
    home: {
      meta: {
        title: 'Intelligence, for everyone',
        description:
          'Access to hardware, Linux, knowledge and skill, so anyone can build, create and solve problems.',
        keywords:
          'laptop, Linux, Fedora, Tlonix, learn, build, Zürich, intelligence, workshop, donate',
      },
      hero: {
        positioning: 'evig · Zürich',
        title: 'Intelligence, for everyone.',
        lede: 'Hardware, software, knowledge. So you can build.',
        cta: 'See machines',
      },
      slot: { alt: 'Image forthcoming', label: 'Machine' },
      access: {
        eyebrow: 'Access',
        heading: 'Four things that make intelligence reachable.',
        items: {
          hardware: { title: 'Hardware', body: 'A computer you can work on from day one.' },
          software: {
            title: 'Software',
            body: 'Linux. Fedora first. Tlonix as an optional early preview.',
          },
          information: { title: 'Information', body: 'Open guides, honest about what works.' },
          skills: { title: 'Skills', body: 'Courses from a fresh machine to a first made thing.' },
        },
      },
      close: { heading: 'Begin.', learn: 'Learn', donate: 'Donate' },
    },
    machines: {
      meta: {
        title: 'Machines',
        description: 'Checked used business laptops. Empty while there is no stock.',
      },
      hero: {
        title: 'Machines',
        lede: 'Business laptops from 2016, 16 GB RAM, SSD. {os} is preinstalled.',
        cta: 'Request a machine',
      },
      empty: {
        title: 'No machine in stock yet.',
        line: 'When a checked machine is ready, it will stand here.',
        cta: 'Request a machine',
      },
      later: 'New hardware comes later.',
      trust: {
        checked: 'Checked by evig',
        unchecked: 'Not yet checked by evig',
        community: 'Private listing',
      },
      product: {
        os: '{os} is preinstalled.',
        canDo:
          'For writing, code, making, and small local models on the processor. Set up for cloud AI once you have an account.',
        tlonixTested: 'Tlonix 0.2 as an early preview, optional. Tested on this model.',
        tlonixNext: 'Tlonix is planned next on this model, and is not offered yet.',
        cta: 'Request this machine',
      },
      request: {
        metaTitle: 'Request a machine',
        metaDescription: 'Tell us which machine you need.',
        title: 'Request a machine',
        lede: 'Say what you need the computer for. We reply when we can.',
        name: 'Name',
        email: 'Email',
        message: 'Message',
        submit: 'Send request',
        sending: 'Sending…',
        sent: 'Thank you. We have the request.',
        error: 'The request could not be sent. Write to us directly.',
        prefill: 'I am interested in: {title}',
        prefillEmpty: 'I am looking for a machine to build, write or make with.',
      },
    },
    learn: {
      meta: { title: 'Learn', description: 'From a fresh machine to a first made thing with AI.' },
      hero: { title: 'Learn', lede: 'From first boot to the thing you make.', cta: 'Start' },
      courses: {
        heading: 'Courses',
        empty: 'No course is listed right now. Write to us if you need one.',
      },
      guides: {
        heading: 'The path',
        body: 'Set up the machine. Understand Linux. Make a first piece of code, text, image or music.',
      },
    },
    donate: {
      meta: { title: 'Donate', description: 'Support evig. No association bank account yet.' },
      hero: {
        title: 'Donate',
        lede: 'Help make intelligence accessible.',
        ledeBank: 'Transfer to the association account.',
        cta: 'Donate',
      },
      noAccount:
        'evig has no bank account of its own yet. Write to us if you want to help. We do not show empty account details.',
      devices: {
        heading: 'Give a device',
        intro: 'A laptop that can still work can keep building in someone else’s hands.',
      },
    },
    about: {
      meta: { title: 'About', description: 'evig is an association in formation in Zürich.' },
      hero: {
        eyebrow: 'About',
        title: 'Access to intelligence.',
        subtitle: 'So anyone can build.',
        cta: 'See machines',
      },
      mission: {
        title: 'What evig is for',
        body: 'Hardware, software, information, skills. Together they are access to intelligence.',
      },
      org: {
        title: 'The association',
        body: '{name} is an association {form}, {year}, {place}. Not yet registered, not yet tax-exempt.',
        person: 'In public, evig names the person behind it as Cato.',
      },
      membership: {
        title: 'Membership',
        body: 'Membership begins at the founding assembly. Until then we take no membership payment.',
        cta: 'More on membership',
      },
    },
    abosSubtitle:
      'Share a subscription with the evig community. Each person pays only their share.',
    sharingBody:
      'On this platform you can share a subscription with others and pay only your share.',
  },
};

copy.fr = structuredClone(copy.en);
copy.it = structuredClone(copy.en);
copy.es = structuredClone(copy.en);
copy.ja = structuredClone(copy.en);
copy.ko = structuredClone(copy.en);
copy.ru = structuredClone(copy.en);

copy.fr.navMachines = 'Machines';
copy.fr.navLearn = 'Apprendre';
copy.fr.navDonate = 'Donner';
copy.fr.navAbout = 'À propos';
copy.fr.home.hero.title = 'L’intelligence, pour tous.';
copy.fr.home.hero.cta = 'Voir les machines';
copy.fr.learn.hero.cta = 'Commencer';
copy.fr.donate.hero.cta = 'Donner';

copy.it.navMachines = 'Macchine';
copy.it.navLearn = 'Imparare';
copy.it.navDonate = 'Donare';
copy.it.navAbout = 'Chi siamo';
copy.it.home.hero.title = 'Intelligenza, per tutti.';
copy.it.learn.hero.cta = 'Inizia';

copy.es.navMachines = 'Máquinas';
copy.es.navLearn = 'Aprender';
copy.es.navDonate = 'Donar';
copy.es.navAbout = 'Acerca de';
copy.es.home.hero.title = 'Inteligencia, para todos.';
copy.es.learn.hero.cta = 'Empezar';

function apply(locale, data) {
  const c = copy[locale] ?? copy.en;
  data.nav.items.machines = c.navMachines;
  data.nav.items.machinesDesc = c.navMachinesDesc;
  data.nav.items.learn = c.navLearn;
  data.nav.items.learnDesc = c.navLearnDesc;
  data.nav.items.donate = c.navDonate;
  data.nav.items.donateDesc = c.navDonateDesc;
  data.nav.items.about = c.navAbout;
  data.nav.items.aboutDesc = c.navAboutDesc;
  data.nav.learn = c.navLearn;
  data.nav.donate = c.navDonate;
  data.nav.about = c.navAbout;
  data.meta.tagline = c.metaTagline;
  data.meta.description = c.metaDescription;
  data.footer.tagline = c.metaTagline;
  data.footer.mission = c.footerMission;
  data.home = { ...data.home, ...c.home };
  data.machines = c.machines;
  data.learn = c.learn;
  data.donate = { ...data.donate, ...c.donate };
  data.about = { ...data.about, ...c.about, hero: { ...data.about.hero, ...c.about.hero } };
  if (data.abos) data.abos.subtitle = c.abosSubtitle;
  const sharing = data.divisions?.pages?.ai?.strands?.sharing;
  if (sharing) sharing.body = c.sharingBody;
}

for (const locale of ['de', 'en', 'fr', 'it', 'es', 'ja', 'ko', 'ru']) {
  const file = path.join(dir, `${locale}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  apply(locale, data);
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  console.log('patched', locale);
}

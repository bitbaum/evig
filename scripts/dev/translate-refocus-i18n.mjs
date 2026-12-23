/**
 * Write real translations for the public refocus strings.
 * German and English were patched first; this fills the other locales.
 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), 'messages');

const copy = {
  fr: {
    navMachines: 'Machines',
    navMachinesDesc: 'Ordinateurs contrôlés pour construire',
    navLearn: 'Apprendre',
    navLearnDesc: 'Du premier démarrage à une première création',
    navDonate: 'Donner',
    navDonateDesc: 'Soutenir l’association',
    navAbout: 'À propos',
    navAboutDesc: 'Association en formation, Zurich',
    metaTagline: 'L’intelligence, pour tous.',
    metaDescription:
      '{orgName} rend l’intelligence accessible : matériel, Linux, savoir et compétences, pour que chacun puisse construire.',
    footerMission:
      'L’accès à l’intelligence, pour que chacun puisse construire, créer, coder, faire de l’art et de la musique, et résoudre des problèmes.',
    home: {
      meta: {
        title: 'L’intelligence, pour tous',
        description:
          'Accès au matériel, à Linux, au savoir et aux compétences, pour que chacun puisse construire, créer et résoudre des problèmes.',
        keywords:
          'ordinateur, Linux, Fedora, Tlonix, apprendre, construire, Zurich, intelligence, atelier, don',
      },
      hero: {
        positioning: 'evig · Zurich',
        title: 'L’intelligence, pour tous.',
        lede: 'Matériel, logiciel, savoir. Pour que vous puissiez construire.',
        cta: 'Voir les machines',
      },
      slot: { alt: 'Image à venir', label: 'Machine' },
      access: {
        eyebrow: 'Accès',
        heading: 'Quatre choses qui rendent l’intelligence atteignable.',
        items: {
          hardware: {
            title: 'Matériel',
            body: 'Un ordinateur avec lequel vous pouvez travailler dès le premier jour.',
          },
          software: {
            title: 'Logiciel',
            body: 'Linux. Fedora d’abord. Tlonix en aperçu précoce, facultatif.',
          },
          information: {
            title: 'Information',
            body: 'Des guides ouverts, honnêtes sur ce qui fonctionne.',
          },
          skills: {
            title: 'Compétences',
            body: 'Des cours, de la machine neuve jusqu’à une première création.',
          },
        },
      },
      close: { heading: 'Commencer.', learn: 'Apprendre', donate: 'Donner' },
    },
    machines: {
      meta: {
        title: 'Machines',
        description:
          'Ordinateurs portables professionnels d’occasion contrôlés. Vide tant qu’il n’y a pas de stock.',
      },
      hero: {
        title: 'Machines',
        lede: 'Portables professionnels dès 2016, 16 Go de RAM, SSD. {os} est préinstallé.',
        cta: 'Demander une machine',
      },
      empty: {
        title: 'Pas encore de machine en stock.',
        line: 'Dès qu’une machine contrôlée est prête, elle sera ici.',
        cta: 'Demander une machine',
      },
      later: 'Le matériel neuf viendra plus tard.',
      trust: {
        checked: 'Contrôlé par evig',
        unchecked: 'Pas encore contrôlé par evig',
        community: 'Annonce privée',
      },
      product: {
        os: '{os} est préinstallé.',
        canDo:
          'Pour écrire, coder, créer, et de petits modèles locaux sur le processeur. Prêt pour l’IA en ligne dès que vous avez un compte.',
        tlonixTested: 'Tlonix 0.2 en aperçu précoce, facultatif. Testé sur ce modèle.',
        tlonixNext: 'Tlonix est prévu ensuite sur ce modèle, et n’est pas encore proposé.',
        cta: 'Demander cette machine',
      },
      request: {
        metaTitle: 'Demander une machine',
        metaDescription: 'Dites-nous quelle machine il vous faut.',
        title: 'Demander une machine',
        lede: 'Dites pour quoi vous avez besoin de l’ordinateur. Nous répondons dès que possible.',
        name: 'Nom',
        email: 'E-mail',
        message: 'Message',
        submit: 'Envoyer la demande',
        sending: 'Envoi…',
        sent: 'Merci. Nous avons bien reçu la demande.',
        error: 'La demande n’a pas pu être envoyée. Écrivez-nous directement.',
        prefill: 'Je m’intéresse à : {title}',
        prefillEmpty: 'Je cherche une machine pour construire, écrire ou créer.',
      },
    },
    learn: {
      meta: {
        title: 'Apprendre',
        description: 'De la machine neuve à une première création avec l’IA.',
      },
      hero: {
        title: 'Apprendre',
        lede: 'Du premier démarrage jusqu’à ce que vous créez.',
        cta: 'Commencer',
      },
      courses: {
        heading: 'Cours',
        empty: 'Aucun cours n’est annoncé pour le moment. Écrivez-nous si vous en avez besoin.',
      },
      guides: {
        heading: 'Le chemin',
        body: 'Installer la machine. Comprendre Linux. Faire un premier morceau de code, de texte, d’image ou de musique.',
      },
    },
    donate: {
      meta: {
        title: 'Donner',
        description: 'Soutenir evig. Pas encore de compte bancaire de l’association.',
      },
      hero: {
        title: 'Donner',
        lede: 'Aidez à rendre l’intelligence accessible.',
        ledeBank: 'Virez sur le compte de l’association.',
        cta: 'Donner',
      },
      noAccount:
        'evig n’a pas encore de compte bancaire à son nom. Écrivez-nous si vous voulez aider. Nous n’affichons pas de coordonnées vides.',
      devices: {
        heading: 'Donner un appareil',
        intro: 'Un portable qui peut encore travailler peut continuer à construire ailleurs.',
      },
    },
    about: {
      meta: {
        title: 'À propos',
        description: 'evig est une association en formation à Zurich.',
      },
      hero: {
        eyebrow: 'À propos',
        title: 'L’accès à l’intelligence.',
        subtitle: 'Pour que chacun puisse construire.',
        cta: 'Voir les machines',
      },
      mission: {
        title: 'À quoi sert evig',
        body: 'Matériel, logiciel, information, compétences. Ensemble, c’est l’accès à l’intelligence.',
      },
      org: {
        title: 'L’association',
        body: '{name} est une association {form}, {year}, {place}. Pas encore inscrite, pas encore exonérée d’impôt.',
        person: 'En public, evig nomme la personne derrière le projet Cato.',
      },
      membership: {
        title: 'Adhésion',
        body: 'L’adhésion commence à l’assemblée constitutive. D’ici là, nous n’encaissons aucune cotisation.',
        cta: 'En savoir plus sur l’adhésion',
      },
    },
    abosSubtitle: 'Partagez un abonnement avec la communauté evig. Chacun ne paie que sa part.',
    sharingBody: 'Sur cette plateforme, on peut partager un abonnement et ne payer que sa part.',
  },
  it: {
    navMachines: 'Macchine',
    navMachinesDesc: 'Portatili controllati per costruire',
    navLearn: 'Imparare',
    navLearnDesc: 'Dal primo avvio a una prima creazione',
    navDonate: 'Donare',
    navDonateDesc: 'Sostenere l’associazione',
    navAbout: 'Chi siamo',
    navAboutDesc: 'Associazione in costituzione, Zurigo',
    metaTagline: 'Intelligenza, per tutti.',
    metaDescription:
      '{orgName} rende l’intelligenza accessibile: hardware, Linux, sapere e competenze, perché chiunque possa costruire.',
    footerMission:
      'Accesso all’intelligenza, perché chiunque possa costruire, creare, programmare, fare arte e musica e risolvere problemi.',
    home: {
      meta: {
        title: 'Intelligenza, per tutti',
        description:
          'Accesso a hardware, Linux, sapere e competenze, perché chiunque possa costruire, creare e risolvere problemi.',
        keywords:
          'portatile, Linux, Fedora, Tlonix, imparare, costruire, Zurigo, intelligenza, laboratorio, donare',
      },
      hero: {
        positioning: 'evig · Zurigo',
        title: 'Intelligenza, per tutti.',
        lede: 'Hardware, software, sapere. Perché tu possa costruire.',
        cta: 'Vedi le macchine',
      },
      slot: { alt: 'Immagine in arrivo', label: 'Macchina' },
      access: {
        eyebrow: 'Accesso',
        heading: 'Quattro cose che rendono l’intelligenza raggiungibile.',
        items: {
          hardware: {
            title: 'Hardware',
            body: 'Un computer con cui puoi lavorare dal primo giorno.',
          },
          software: {
            title: 'Software',
            body: 'Linux. Prima Fedora. Tlonix come anteprima iniziale, facoltativa.',
          },
          information: {
            title: 'Informazione',
            body: 'Guide aperte, oneste su ciò che funziona.',
          },
          skills: {
            title: 'Competenze',
            body: 'Corsi dalla macchina nuova fino a una prima creazione.',
          },
        },
      },
      close: { heading: 'Iniziare.', learn: 'Imparare', donate: 'Donare' },
    },
    machines: {
      meta: {
        title: 'Macchine',
        description: 'Portatili aziendali usati e controllati. Vuoto finché non c’è disponibilità.',
      },
      hero: {
        title: 'Macchine',
        lede: 'Portatili aziendali dal 2016, 16 GB di RAM, SSD. {os} è preinstallato.',
        cta: 'Richiedi una macchina',
      },
      empty: {
        title: 'Ancora nessuna macchina in magazzino.',
        line: 'Quando una macchina controllata è pronta, sarà qui.',
        cta: 'Richiedi una macchina',
      },
      later: 'L’hardware nuovo arriva più tardi.',
      trust: {
        checked: 'Controllato da evig',
        unchecked: 'Non ancora controllato da evig',
        community: 'Annuncio privato',
      },
      product: {
        os: '{os} è preinstallato.',
        canDo:
          'Per scrivere, programmare, creare e piccoli modelli locali sul processore. Pronto per l’IA in rete quando hai un account.',
        tlonixTested: 'Tlonix 0.2 come anteprima iniziale, facoltativa. Provato su questo modello.',
        tlonixNext: 'Tlonix è previsto dopo su questo modello, e non è ancora offerto.',
        cta: 'Richiedi questa macchina',
      },
      request: {
        metaTitle: 'Richiedi una macchina',
        metaDescription: 'Dicci quale macchina ti serve.',
        title: 'Richiedi una macchina',
        lede: 'Dicci a cosa ti serve il computer. Rispondiamo appena possiamo.',
        name: 'Nome',
        email: 'E-mail',
        message: 'Messaggio',
        submit: 'Invia la richiesta',
        sending: 'Invio…',
        sent: 'Grazie. Abbiamo ricevuto la richiesta.',
        error: 'La richiesta non è partita. Scrivici direttamente.',
        prefill: 'Mi interessa: {title}',
        prefillEmpty: 'Cerco una macchina per costruire, scrivere o creare.',
      },
    },
    learn: {
      meta: {
        title: 'Imparare',
        description: 'Dalla macchina nuova a una prima creazione con l’IA.',
      },
      hero: {
        title: 'Imparare',
        lede: 'Dal primo avvio fino a ciò che crei.',
        cta: 'Inizia',
      },
      courses: {
        heading: 'Corsi',
        empty: 'Al momento non c’è un corso in calendario. Scrivici se te ne serve uno.',
      },
      guides: {
        heading: 'Il percorso',
        body: 'Preparare la macchina. Capire Linux. Fare un primo pezzo di codice, testo, immagine o musica.',
      },
    },
    donate: {
      meta: {
        title: 'Donare',
        description: 'Sostenere evig. Ancora senza conto bancario dell’associazione.',
      },
      hero: {
        title: 'Donare',
        lede: 'Aiuta a rendere l’intelligenza accessibile.',
        ledeBank: 'Bonifico sul conto dell’associazione.',
        cta: 'Donare',
      },
      noAccount:
        'evig non ha ancora un conto bancario proprio. Scrivici se vuoi aiutare. Non mostriamo coordinate vuote.',
      devices: {
        heading: 'Consegnare un dispositivo',
        intro: 'Un portatile che può ancora lavorare può continuare a costruire in altre mani.',
      },
    },
    about: {
      meta: {
        title: 'Chi siamo',
        description: 'evig è un’associazione in costituzione a Zurigo.',
      },
      hero: {
        eyebrow: 'Chi siamo',
        title: 'Accesso all’intelligenza.',
        subtitle: 'Perché chiunque possa costruire.',
        cta: 'Vedi le macchine',
      },
      mission: {
        title: 'A cosa serve evig',
        body: 'Hardware, software, informazione, competenze. Insieme sono l’accesso all’intelligenza.',
      },
      org: {
        title: 'L’associazione',
        body: '{name} è un’associazione {form}, {year}, {place}. Non ancora iscritta, non ancora esente da imposte.',
        person: 'In pubblico, evig chiama Cato la persona dietro al progetto.',
      },
      membership: {
        title: 'Associazione soci',
        body: 'L’adesione inizia con l’assemblea costitutiva. Fino ad allora non chiediamo quote.',
        cta: 'Altro sull’adesione',
      },
    },
    abosSubtitle:
      'Condividi un abbonamento con la comunità evig. Ognuno paga solo la propria quota.',
    sharingBody:
      'Su questa piattaforma si può condividere un abbonamento e pagare solo la propria quota.',
  },
  es: {
    navMachines: 'Máquinas',
    navMachinesDesc: 'Portátiles revisados para construir',
    navLearn: 'Aprender',
    navLearnDesc: 'Del primer arranque a una primera creación',
    navDonate: 'Donar',
    navDonateDesc: 'Apoyar la asociación',
    navAbout: 'Acerca de',
    navAboutDesc: 'Asociación en formación, Zúrich',
    metaTagline: 'Inteligencia, para todos.',
    metaDescription:
      '{orgName} hace accesible la inteligencia: hardware, Linux, saber y destrezas, para que cualquiera pueda construir.',
    footerMission:
      'Acceso a la inteligencia, para que cualquiera pueda construir, crear, programar, hacer arte y música, y resolver problemas.',
    home: {
      meta: {
        title: 'Inteligencia, para todos',
        description:
          'Acceso a hardware, Linux, saber y destrezas, para que cualquiera pueda construir, crear y resolver problemas.',
        keywords:
          'portátil, Linux, Fedora, Tlonix, aprender, construir, Zúrich, inteligencia, taller, donar',
      },
      hero: {
        positioning: 'evig · Zúrich',
        title: 'Inteligencia, para todos.',
        lede: 'Hardware, software, saber. Para que puedas construir.',
        cta: 'Ver las máquinas',
      },
      slot: { alt: 'Imagen pendiente', label: 'Máquina' },
      access: {
        eyebrow: 'Acceso',
        heading: 'Cuatro cosas que hacen alcanzable la inteligencia.',
        items: {
          hardware: {
            title: 'Hardware',
            body: 'Un ordenador con el que puedes trabajar desde el primer día.',
          },
          software: {
            title: 'Software',
            body: 'Linux. Primero Fedora. Tlonix como vista previa temprana, opcional.',
          },
          information: {
            title: 'Información',
            body: 'Guías abiertas, honestas sobre lo que funciona.',
          },
          skills: {
            title: 'Destrezas',
            body: 'Cursos desde la máquina nueva hasta una primera creación.',
          },
        },
      },
      close: { heading: 'Empezar.', learn: 'Aprender', donate: 'Donar' },
    },
    machines: {
      meta: {
        title: 'Máquinas',
        description:
          'Portátiles profesionales de segunda mano revisados. Vacío mientras no hay existencias.',
      },
      hero: {
        title: 'Máquinas',
        lede: 'Portátiles profesionales desde 2016, 16 GB de RAM, SSD. {os} viene instalado.',
        cta: 'Pedir una máquina',
      },
      empty: {
        title: 'Aún no hay ninguna máquina en existencias.',
        line: 'Cuando una máquina revisada esté lista, estará aquí.',
        cta: 'Pedir una máquina',
      },
      later: 'El hardware nuevo llega más tarde.',
      trust: {
        checked: 'Revisado por evig',
        unchecked: 'Aún no revisado por evig',
        community: 'Anuncio privado',
      },
      product: {
        os: '{os} viene instalado.',
        canDo:
          'Para escribir, programar, crear y modelos locales pequeños en el procesador. Listo para IA en la nube cuando tengas una cuenta.',
        tlonixTested: 'Tlonix 0.2 como vista previa temprana, opcional. Probado en este modelo.',
        tlonixNext: 'Tlonix está previsto después en este modelo, y aún no se ofrece.',
        cta: 'Pedir esta máquina',
      },
      request: {
        metaTitle: 'Pedir una máquina',
        metaDescription: 'Dinos qué máquina necesitas.',
        title: 'Pedir una máquina',
        lede: 'Di para qué necesitas el ordenador. Respondemos en cuanto podamos.',
        name: 'Nombre',
        email: 'Correo',
        message: 'Mensaje',
        submit: 'Enviar la petición',
        sending: 'Enviando…',
        sent: 'Gracias. Hemos recibido la petición.',
        error: 'No se pudo enviar la petición. Escríbenos directamente.',
        prefill: 'Me interesa: {title}',
        prefillEmpty: 'Busco una máquina para construir, escribir o crear.',
      },
    },
    learn: {
      meta: {
        title: 'Aprender',
        description: 'De la máquina nueva a una primera creación con IA.',
      },
      hero: {
        title: 'Aprender',
        lede: 'Del primer arranque hasta lo que tú creas.',
        cta: 'Empezar',
      },
      courses: {
        heading: 'Cursos',
        empty: 'Ahora mismo no hay ningún curso publicado. Escríbenos si necesitas uno.',
      },
      guides: {
        heading: 'El camino',
        body: 'Preparar la máquina. Entender Linux. Hacer una primera pieza de código, texto, imagen o música.',
      },
    },
    donate: {
      meta: {
        title: 'Donar',
        description: 'Apoyar a evig. Aún sin cuenta bancaria de la asociación.',
      },
      hero: {
        title: 'Donar',
        lede: 'Ayuda a hacer accesible la inteligencia.',
        ledeBank: 'Transfiere a la cuenta de la asociación.',
        cta: 'Donar',
      },
      noAccount:
        'evig aún no tiene una cuenta bancaria propia. Escríbenos si quieres ayudar. No mostramos datos vacíos.',
      devices: {
        heading: 'Entregar un aparato',
        intro: 'Un portátil que aún puede trabajar puede seguir construyendo en otras manos.',
      },
    },
    about: {
      meta: {
        title: 'Acerca de',
        description: 'evig es una asociación en formación en Zúrich.',
      },
      hero: {
        eyebrow: 'Acerca de',
        title: 'Acceso a la inteligencia.',
        subtitle: 'Para que cualquiera pueda construir.',
        cta: 'Ver las máquinas',
      },
      mission: {
        title: 'Para qué está evig',
        body: 'Hardware, software, información, destrezas. Juntos son el acceso a la inteligencia.',
      },
      org: {
        title: 'La asociación',
        body: '{name} es una asociación {form}, {year}, {place}. Aún no inscrita, aún no exenta de impuestos.',
        person: 'En público, evig nombra Cato a la persona detrás del proyecto.',
      },
      membership: {
        title: 'Membresía',
        body: 'La membresía empieza en la asamblea fundacional. Hasta entonces no cobramos cuotas.',
        cta: 'Más sobre la membresía',
      },
    },
    abosSubtitle:
      'Comparte una suscripción con la comunidad evig. Cada persona paga solo su parte.',
    sharingBody:
      'En esta plataforma se puede compartir una suscripción y pagar solo la propia parte.',
  },
};

copy.ja = {
  navMachines: 'マシン',
  navMachinesDesc: 'つくるための検査済みノートPC',
  navLearn: '学ぶ',
  navLearnDesc: '最初の起動から、最初の作品まで',
  navDonate: '寄付',
  navDonateDesc: '協会を支える',
  navAbout: '私たちについて',
  navAboutDesc: '設立準備中の協会、チューリヒ',
  metaTagline: '知性を、すべての人に。',
  metaDescription:
    '{orgName} は知性へのアクセスを開きます。ハードウェア、Linux、知識、技能。だれでもつくれるように。',
  footerMission:
    '知性へのアクセス。だれでもつくり、創り、コードを書き、芸術と音楽をつくり、問題を解けるように。',
  home: {
    meta: {
      title: '知性を、すべての人に',
      description:
        'ハードウェア、Linux、知識、技能へのアクセス。だれでもつくり、創り、問題を解けるように。',
      keywords: 'ノートPC, Linux, Fedora, Tlonix, 学ぶ, つくる, チューリヒ, 知性, 講座, 寄付',
    },
    hero: {
      positioning: 'evig · チューリヒ',
      title: '知性を、すべての人に。',
      lede: 'ハードウェア、ソフトウェア、知識。あなたがつくれるように。',
      cta: 'マシンを見る',
    },
    slot: { alt: '画像は後日', label: 'マシン' },
    access: {
      eyebrow: 'アクセス',
      heading: '知性に手が届くための、四つのもの。',
      items: {
        hardware: { title: 'ハードウェア', body: '初日から仕事に使えるコンピューター。' },
        software: {
          title: 'ソフトウェア',
          body: 'Linux。まず Fedora。Tlonix は任意の早期プレビュー。',
        },
        information: { title: '情報', body: '動くことを正直に書いた、開かれた手引き。' },
        skills: { title: '技能', body: '新しいマシンから、最初の作品までの講座。' },
      },
    },
    close: { heading: 'はじめる。', learn: '学ぶ', donate: '寄付' },
  },
  machines: {
    meta: {
      title: 'マシン',
      description: '検査済みの中古ビジネスノートPC。在庫がないあいだは空です。',
    },
    hero: {
      title: 'マシン',
      lede: '2016年以降のビジネスノートPC、RAM 16 GB、SSD。{os} を入れています。',
      cta: 'マシンを頼む',
    },
    empty: {
      title: 'まだ在庫のマシンはありません。',
      line: '検査済みのマシンが用意できたら、ここに並びます。',
      cta: 'マシンを頼む',
    },
    later: '新しいハードウェアは、あとから。',
    trust: {
      checked: 'evig が検査済み',
      unchecked: 'まだ evig は検査していません',
      community: '個人の出品',
    },
    product: {
      os: '{os} を入れています。',
      canDo:
        '文章、コード、制作、プロセッサー上の小さなローカルモデル向け。アカウントがあればクラウドの AI にも使えます。',
      tlonixTested: 'Tlonix 0.2 は任意の早期プレビュー。この機種で試しています。',
      tlonixNext: 'この機種での Tlonix は次の予定で、まだ提供していません。',
      cta: 'このマシンを頼む',
    },
    request: {
      metaTitle: 'マシンを頼む',
      metaDescription: '必要なマシンを教えてください。',
      title: 'マシンを頼む',
      lede: 'コンピューターを何に使うか書いてください。できしだい返事します。',
      name: '名前',
      email: 'メール',
      message: 'メッセージ',
      submit: '依頼を送る',
      sending: '送信中…',
      sent: 'ありがとうございます。依頼を受け取りました。',
      error: '依頼を送れませんでした。直接ご連絡ください。',
      prefill: '関心があるマシン: {title}',
      prefillEmpty: 'つくる、書く、制作するためのマシンを探しています。',
    },
  },
  learn: {
    meta: { title: '学ぶ', description: '新しいマシンから、AI を使った最初の作品まで。' },
    hero: { title: '学ぶ', lede: '最初の起動から、自分でつくるものまで。', cta: 'はじめる' },
    courses: {
      heading: '講座',
      empty: 'いま募集中の講座はありません。必要ならご連絡ください。',
    },
    guides: {
      heading: '道すじ',
      body: 'マシンを整える。Linux を知る。コード、文章、画像、音楽の最初のひとつをつくる。',
    },
  },
  donate: {
    meta: { title: '寄付', description: 'evig を支える。協会の銀行口座はまだありません。' },
    hero: {
      title: '寄付',
      lede: '知性へのアクセスを広げる手助けを。',
      ledeBank: '協会の口座へ振り込む。',
      cta: '寄付',
    },
    noAccount:
      'evig にはまだ独自の銀行口座がありません。支えたいときはご連絡ください。空の口座情報は出しません。',
    devices: {
      heading: '機器をゆずる',
      intro: 'まだ働けるノートPCは、別の人の手でつくり続けられます。',
    },
  },
  about: {
    meta: { title: '私たちについて', description: 'evig はチューリヒの設立準備中の協会です。' },
    hero: {
      eyebrow: '私たちについて',
      title: '知性へのアクセス。',
      subtitle: 'だれでもつくれるように。',
      cta: 'マシンを見る',
    },
    mission: {
      title: 'evig の役目',
      body: 'ハードウェア、ソフトウェア、情報、技能。それがそろって、知性へのアクセスになります。',
    },
    org: {
      title: '協会',
      body: '{name} は {form} の協会です。{year}年、{place}。まだ登記されておらず、免税でもありません。',
      person: '公開の場では、背後の人を Cato と呼びます。',
    },
    membership: {
      title: '会員',
      body: '会員は設立総会から始まります。それまで会費は受け取りません。',
      cta: '会員について',
    },
  },
  abosSubtitle: 'evig のコミュニティで契約を分け合います。各自は自分の分だけ払います。',
  sharingBody: 'この場では契約を分け合い、自分の分だけ払えます。',
};

copy.ko = {
  navMachines: '머신',
  navMachinesDesc: '만들기 위한 점검된 노트북',
  navLearn: '배우기',
  navLearnDesc: '첫 부팅부터 첫 작품까지',
  navDonate: '기부',
  navDonateDesc: '협회를 돕기',
  navAbout: '소개',
  navAboutDesc: '설립 준비 중인 협회, 취리히',
  metaTagline: '지능을, 모두에게.',
  metaDescription:
    '{orgName}는 지능에 닿게 합니다. 하드웨어, Linux, 지식, 기술. 누구나 만들 수 있도록.',
  footerMission:
    '지능에 닿는 길. 누구나 만들고, 창작하고, 코드를 쓰고, 예술과 음악을 하고, 문제를 풀 수 있도록.',
  home: {
    meta: {
      title: '지능을, 모두에게',
      description:
        '하드웨어, Linux, 지식, 기술에 닿게. 누구나 만들고 창작하고 문제를 풀 수 있도록.',
      keywords: '노트북, Linux, Fedora, Tlonix, 배우기, 만들기, 취리히, 지능, 강좌, 기부',
    },
    hero: {
      positioning: 'evig · 취리히',
      title: '지능을, 모두에게.',
      lede: '하드웨어, 소프트웨어, 지식. 당신이 만들 수 있도록.',
      cta: '머신 보기',
    },
    slot: { alt: '이미지는 나중에', label: '머신' },
    access: {
      eyebrow: '접근',
      heading: '지능에 닿게 하는 네 가지.',
      items: {
        hardware: { title: '하드웨어', body: '첫날부터 일할 수 있는 컴퓨터.' },
        software: {
          title: '소프트웨어',
          body: 'Linux. 먼저 Fedora. Tlonix는 선택형 초기 미리보기.',
        },
        information: { title: '정보', body: '되는 일을 솔직히 적은 열린 안내.' },
        skills: { title: '기술', body: '새 머신부터 첫 작품까지의 강좌.' },
      },
    },
    close: { heading: '시작하기.', learn: '배우기', donate: '기부' },
  },
  machines: {
    meta: {
      title: '머신',
      description: '점검된 중고 비즈니스 노트북. 재고가 없는 동안은 비어 있습니다.',
    },
    hero: {
      title: '머신',
      lede: '2016년 이후 비즈니스 노트북, RAM 16 GB, SSD. {os}가 설치되어 있습니다.',
      cta: '머신 요청',
    },
    empty: {
      title: '아직 재고 머신이 없습니다.',
      line: '점검된 머신이 준비되면 여기에 놓입니다.',
      cta: '머신 요청',
    },
    later: '새 하드웨어는 나중에.',
    trust: {
      checked: 'evig가 점검함',
      unchecked: '아직 evig가 점검하지 않음',
      community: '개인 매물',
    },
    product: {
      os: '{os}가 설치되어 있습니다.',
      canDo:
        '글쓰기, 코드, 제작, 프로세서 위의 작은 로컬 모델용. 계정이 있으면 클라우드 AI에도 쓸 수 있습니다.',
      tlonixTested: 'Tlonix 0.2는 선택형 초기 미리보기. 이 모델에서 시험했습니다.',
      tlonixNext: '이 모델의 Tlonix는 다음 예정이며, 아직 제공하지 않습니다.',
      cta: '이 머신 요청',
    },
    request: {
      metaTitle: '머신 요청',
      metaDescription: '필요한 머신을 알려 주세요.',
      title: '머신 요청',
      lede: '컴퓨터가 무엇에 필요한지 적어 주세요. 되는 대로 답합니다.',
      name: '이름',
      email: '이메일',
      message: '메시지',
      submit: '요청 보내기',
      sending: '보내는 중…',
      sent: '감사합니다. 요청을 받았습니다.',
      error: '요청을 보내지 못했습니다. 직접 연락해 주세요.',
      prefill: '관심 있는 머신: {title}',
      prefillEmpty: '만들고, 쓰고, 창작할 머신을 찾습니다.',
    },
  },
  learn: {
    meta: { title: '배우기', description: '새 머신부터 AI로 만드는 첫 작품까지.' },
    hero: { title: '배우기', lede: '첫 부팅부터 직접 만드는 것까지.', cta: '시작' },
    courses: {
      heading: '강좌',
      empty: '지금 열린 강좌는 없습니다. 필요하면 연락해 주세요.',
    },
    guides: {
      heading: '길',
      body: '머신을 준비합니다. Linux를 이해합니다. 코드, 글, 이미지, 음악의 첫 작품을 만듭니다.',
    },
  },
  donate: {
    meta: { title: '기부', description: 'evig를 돕기. 협회 은행 계좌는 아직 없습니다.' },
    hero: {
      title: '기부',
      lede: '지능에 닿는 길을 넓히는 데 함께해 주세요.',
      ledeBank: '협회 계좌로 보냅니다.',
      cta: '기부',
    },
    noAccount:
      'evig에는 아직 자체 은행 계좌가 없습니다. 돕고 싶다면 연락해 주세요. 빈 계좌 정보는 보여 주지 않습니다.',
    devices: {
      heading: '기기 맡기기',
      intro: '아직 일할 수 있는 노트북은 다른 사람의 손에서 계속 만들 수 있습니다.',
    },
  },
  about: {
    meta: { title: '소개', description: 'evig는 취리히의 설립 준비 중인 협회입니다.' },
    hero: {
      eyebrow: '소개',
      title: '지능에 닿는 길.',
      subtitle: '누구나 만들 수 있도록.',
      cta: '머신 보기',
    },
    mission: {
      title: 'evig가 하는 일',
      body: '하드웨어, 소프트웨어, 정보, 기술. 함께여야 지능에 닿습니다.',
    },
    org: {
      title: '협회',
      body: '{name}는 {form} 협회입니다. {year}년, {place}. 아직 등기되지 않았고, 면세도 아닙니다.',
      person: '공개적으로는 그 뒤의 사람을 Cato라고 부릅니다.',
    },
    membership: {
      title: '회원',
      body: '회원은 창립 총회부터 시작합니다. 그때까지 회비는 받지 않습니다.',
      cta: '회원에 대해',
    },
  },
  abosSubtitle: 'evig 공동체와 구독을 나눕니다. 각자는 자기 몫만 냅니다.',
  sharingBody: '이 플랫폼에서는 구독을 나누고 자기 몫만 낼 수 있습니다.',
};

copy.ru = {
  navMachines: 'Машины',
  navMachinesDesc: 'Проверенные ноутбуки для работы и творчества',
  navLearn: 'Учиться',
  navLearnDesc: 'От первого запуска до первой своей работы',
  navDonate: 'Пожертвовать',
  navDonateDesc: 'Поддержать объединение',
  navAbout: 'О нас',
  navAboutDesc: 'Объединение в процессе создания, Цюрих',
  metaTagline: 'Интеллект — для всех.',
  metaDescription:
    '{orgName} открывает доступ к интеллекту: техника, Linux, знание и умение, чтобы каждый мог создавать.',
  footerMission:
    'Доступ к интеллекту, чтобы каждый мог создавать, писать код, делать искусство и музыку и решать задачи.',
  home: {
    meta: {
      title: 'Интеллект — для всех',
      description:
        'Доступ к технике, Linux, знанию и умению, чтобы каждый мог создавать и решать задачи.',
      keywords:
        'ноутбук, Linux, Fedora, Tlonix, учиться, создавать, Цюрих, интеллект, курс, пожертвование',
    },
    hero: {
      positioning: 'evig · Цюрих',
      title: 'Интеллект — для всех.',
      lede: 'Техника, программы, знание. Чтобы вы могли создавать.',
      cta: 'Смотреть машины',
    },
    slot: { alt: 'Изображение позже', label: 'Машина' },
    access: {
      eyebrow: 'Доступ',
      heading: 'Четыре вещи, которые делают интеллект достижимым.',
      items: {
        hardware: { title: 'Техника', body: 'Компьютер, с которым можно работать с первого дня.' },
        software: {
          title: 'Программы',
          body: 'Linux. Сначала Fedora. Tlonix — необязательный ранний просмотр.',
        },
        information: {
          title: 'Знание',
          body: 'Открытые руководства, честные о том, что работает.',
        },
        skills: { title: 'Умение', body: 'Курсы от новой машины до первой своей работы.' },
      },
    },
    close: { heading: 'Начать.', learn: 'Учиться', donate: 'Пожертвовать' },
  },
  machines: {
    meta: {
      title: 'Машины',
      description: 'Проверенные подержанные деловые ноутбуки. Пусто, пока нет запаса.',
    },
    hero: {
      title: 'Машины',
      lede: 'Деловые ноутбуки с 2016 года, 16 ГБ памяти, SSD. {os} уже установлена.',
      cta: 'Запросить машину',
    },
    empty: {
      title: 'Пока нет машины в запасе.',
      line: 'Когда проверенная машина будет готова, она появится здесь.',
      cta: 'Запросить машину',
    },
    later: 'Новая техника будет позже.',
    trust: {
      checked: 'Проверено evig',
      unchecked: 'Ещё не проверено evig',
      community: 'Частное объявление',
    },
    product: {
      os: '{os} уже установлена.',
      canDo:
        'Для письма, кода, творчества и небольших локальных моделей на процессоре. Для облачного ИИ — когда есть учётная запись.',
      tlonixTested: 'Tlonix 0.2 — необязательный ранний просмотр. Проверено на этой модели.',
      tlonixNext: 'Tlonix на этой модели запланирован следующим и пока не предлагается.',
      cta: 'Запросить эту машину',
    },
    request: {
      metaTitle: 'Запросить машину',
      metaDescription: 'Напишите, какая машина вам нужна.',
      title: 'Запросить машину',
      lede: 'Напишите, для чего вам компьютер. Ответим, как только сможем.',
      name: 'Имя',
      email: 'Эл. почта',
      message: 'Сообщение',
      submit: 'Отправить запрос',
      sending: 'Отправка…',
      sent: 'Спасибо. Мы получили запрос.',
      error: 'Запрос не отправился. Напишите нам напрямую.',
      prefill: 'Меня интересует: {title}',
      prefillEmpty: 'Ищу машину, чтобы создавать, писать или делать.',
    },
  },
  learn: {
    meta: { title: 'Учиться', description: 'От новой машины до первой своей работы с ИИ.' },
    hero: {
      title: 'Учиться',
      lede: 'От первого запуска до того, что вы сделаете сами.',
      cta: 'Начать',
    },
    courses: {
      heading: 'Курсы',
      empty: 'Сейчас нет объявленного курса. Напишите нам, если он нужен.',
    },
    guides: {
      heading: 'Путь',
      body: 'Подготовить машину. Понять Linux. Сделать первую вещь: код, текст, изображение или музыку.',
    },
  },
  donate: {
    meta: {
      title: 'Пожертвовать',
      description: 'Поддержать evig. Банковского счёта объединения пока нет.',
    },
    hero: {
      title: 'Пожертвовать',
      lede: 'Помогите открыть доступ к интеллекту.',
      ledeBank: 'Перевод на счёт объединения.',
      cta: 'Пожертвовать',
    },
    noAccount:
      'У evig пока нет своего банковского счёта. Напишите нам, если хотите помочь. Пустые реквизиты мы не показываем.',
    devices: {
      heading: 'Отдать устройство',
      intro: 'Ноутбук, который ещё может работать, может продолжать создавать в других руках.',
    },
  },
  about: {
    meta: {
      title: 'О нас',
      description: 'evig — объединение в процессе создания в Цюрихе.',
    },
    hero: {
      eyebrow: 'О нас',
      title: 'Доступ к интеллекту.',
      subtitle: 'Чтобы каждый мог создавать.',
      cta: 'Смотреть машины',
    },
    mission: {
      title: 'Зачем нужен evig',
      body: 'Техника, программы, знание, умение. Вместе это и есть доступ к интеллекту.',
    },
    org: {
      title: 'Объединение',
      body: '{name} — объединение {form}, {year}, {place}. Ещё не зарегистрировано и не освобождено от налога.',
      person: 'Публично evig называет человека за проектом Cato.',
    },
    membership: {
      title: 'Членство',
      body: 'Членство начинается с учредительного собрания. До тех пор взносы не принимаем.',
      cta: 'Подробнее о членстве',
    },
  },
  abosSubtitle: 'Делите подписку с сообществом evig. Каждый платит только свою долю.',
  sharingBody: 'На этой площадке можно делить подписку и платить только свою долю.',
};

function apply(locale, data) {
  const c = copy[locale];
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

for (const locale of ['fr', 'it', 'es', 'ja', 'ko', 'ru']) {
  const file = path.join(dir, `${locale}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  apply(locale, data);
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  console.log('translated', locale);
}

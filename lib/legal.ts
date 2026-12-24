// Content for /privacy, /terms and /security. Written from the product's real data flows.
// Retention periods and refund windows are proposals: every page shows a "draft for legal review" note.

export type Block =
  | { p: string }
  | { ul: (string | [string, string])[] }
  | { table: { head: string[]; rows: string[][] } };

export type Section = { id: string; title: string; blocks: Block[] };
export type DocKey = "privacy" | "terms" | "security";
export type LegalDoc = { key: DocKey; href: string; title: string; icon: string; blurb: string; label: string; summary: string[]; sections: Section[]; tiles?: [string, string, string, string[]][] };

// export const EFFECTIVE = "17 December 2026";
export const EFFECTIVE = "24 December 2026"; // payments: cash on delivery today

const PRIVACY: LegalDoc = {
  key: "privacy",
  href: "/privacy",
  title: "Privacy policy",
  icon: "lock",
  blurb: "What we collect and why",
  label: "13 sections",
  summary: [
    "We collect what runs your farm: account, herd records, collar readings and orders",
    "We never sell your data or use it for ads",
    "People you add to a farm see only the farms you give them",
    "Orders are paid in cash on delivery; if card payments open, card numbers go to Stripe, never to us",
    "Ask us at any time for a copy of your data, or to delete it",
    "Skin-check photos are used to give you a result, not for advertising",
  ],
  sections: [
    { id: "p-who", title: "Who we are", blocks: [
      { p: "CowSync is a smart dairy platform made in Lahore, Pakistan. It includes collars worn by cows, a mobile app for farmers, shop owners and customers, and a web dashboard. In this policy “CowSync”, “we” and “us” mean the team that runs the platform. “You” means anyone who uses it." },
      { p: "This policy explains what we collect, why, who we share it with, how long we keep it and the choices you have." },
    ] },
    { id: "p-collect", title: "What we collect", blocks: [
      { p: "We collect only what we need to run the service you use. What we hold depends on your role." },
      { table: { head: ["Category", "What it includes", "Where it comes from"], rows: [
        ["Account", "Name, username, email, phone number, role (farmer, shop owner or customer), profile photo", "You, at sign-up and in settings"],
        ["Farm records", "Farms and their map location, cows (tag, name, breed, age), milk records, disease and treatment records, vet appointments", "You and the people you add to your farm"],
        ["Collar readings", "Body temperature, barn temperature and humidity, heart rate, blood oxygen, movement and GPS position, sent about every five seconds", "The collars fitted to your cows"],
        ["Skin-check photos", "Photos you take of a cow for the lumpy skin check, and the result", "You, in the app"],
        ["Marketplace", "Shop details and products; orders, delivery address, ratings and feedback", "Shop owners and customers"],
        // Was: ["Payments", "Payment status and amount (orders are cash on delivery today). If card payments open, full card numbers go straight to Stripe and never reach us", "Stripe, our payment processor"],
        ["Payments", "Payment status and amount (orders are cash on delivery today). If card payments open, full card numbers go straight to Stripe and never reach us", "Stripe, only if card payments open"],
        ["Support", "Messages you send us and our replies", "You, by the contact form or the app"],
        ["Device and usage", "Push-notification token, device type, IP address and error logs", "Your device and our servers"],
      ] } },
      { p: "We do not collect your contacts, photos outside the skin check, or your location as a person. GPS positions belong to the collars on your cows, not to your phone." },
    ] },
    { id: "p-use", title: "How we use it", blocks: [
      { ul: [
        "To run the service: show your herd, records and maps, and send alerts about illness signs, offline collars and cows leaving a fence.",
        "To check a photo for lumpy skin disease with our detection model and show you the result.",
        "To process marketplace orders and payments.",
        "To keep accounts safe, for example by sending one-time codes when you reset a password.",
        "To answer your questions and fix problems you report.",
      ] },
    ] },
    { id: "p-basis", title: "Why we are allowed to", blocks: [
      { ul: [
        ["Contract", "we need most of this data to provide the service you signed up for."],
        ["Consent", "for optional things such as marketing email. You can withdraw it at any time."],
        ["Legitimate interests", "security, fraud prevention and keeping the platform working."],
        ["Legal duty", "records we must keep, such as payment records for tax."],
      ] },
    ] },
    { id: "p-share", title: "Who we share it with", blocks: [
      { p: "We share data only when it is needed, and only as much as is needed. We never sell it." },
      { ul: [
        ["People you choose", "farm staff you add see the farms you give them."],
        ["The other side of an order", "a shop sees the customer’s name, phone and delivery address for that order."],
        ["Service providers", "the companies below run parts of CowSync for us, under contract."],
      ] },
      { table: { head: ["Provider", "What it does", "Where"], rows: [
        ["Amazon Web Services (RDS)", "Hosts our main database", "Region chosen by us"],
        ["Heroku (Salesforce)", "Runs our application servers", "United States or EU"],
        ["Vercel", "Hosts the website and web dashboard", "Global edge network"],
        ["Google Firebase", "Receives live collar readings, stores images, sends push notifications", "Realtime data in Singapore (asia-southeast1)"],
        // Was: ["Stripe", "Processes card payments", "Stripe’s global network"],
        ["Stripe", "Processes card payments, if they open", "Stripe’s global network"],
        ["Google Maps Platform", "Maps, fence drawing and address search", "Google’s global network"],
        ["Email provider", "Sends reset codes and support replies", "Provider’s data centres"],
      ] } },
    ] },
    { id: "p-transfer", title: "Data outside Pakistan", blocks: [
      { p: "Some providers store data outside Pakistan, for example in Singapore or the United States. We choose providers with strong security commitments and contracts that limit what they can do with your data." },
    ] },
    { id: "p-keep", title: "How long we keep it", blocks: [
      { table: { head: ["Data", "How long"], rows: [
        ["Account details", "While your account is open, then deleted within 30 days of closing it"],
        ["Herd, milk and health records", "While your account is open"],
        ["Collar readings", "Full detail for 12 months, then kept only as summaries"],
        ["Orders and payment records", "5 years, as tax law requires"],
        ["Support messages", "2 years after the question is closed"],
      ] } },
    ] },
    { id: "p-security", title: "How we protect it", blocks: [
      { p: "Data travels over encrypted connections, passwords are stored only as salted hashes, each request is checked against your role, and reset codes expire after five minutes. The Data and security page explains each measure, and what we are still working on." },
    ] },
    { id: "p-rights", title: "Your rights and choices", blocks: [
      { ul: [
        ["See and get a copy", "of your data: ask us through the contact form."],
        ["Correct", "your details in the app’s settings at any time."],
        ["Delete", "your account: ask us through the contact form. We remove your data within 30 days, except records we must keep by law."],
        ["Stop optional uses", "such as marketing email, at any time."],
        ["Complain", "to us first. If you are not happy with our answer, you can go to the relevant authority in Pakistan."],
      ] },
    ] },
    { id: "p-children", title: "Children", blocks: [{ p: "CowSync accounts are for people aged 18 and over." }] },
    { id: "p-cookies", title: "Cookies and local storage", blocks: [
      // { p: "The website uses only what it needs to work: a session token that keeps you signed in, a few account details for the dashboard, and a note that you have seen the welcome animation. We do not use advertising or cross-site tracking cookies. You can clear them in your browser at any time; you will then be signed out." },
      { p: "The website uses only what it needs to work: a session token that keeps you signed in, a few account details for the dashboard, the language you picked, and a note that you have seen the welcome animation. We do not use advertising or cross-site tracking cookies. You can clear them in your browser at any time; you will then be signed out." },
    ] },
    { id: "p-changes", title: "Changes to this policy", blocks: [
      { p: "If we make a significant change, we will tell you in the app and by email before it takes effect. The date at the top shows the current version." },
    ] },
    { id: "p-contact", title: "Contact us", blocks: [{ p: "CowSync, Lahore, Pakistan. Write to us through the contact page, or call +92 336 7261108, Monday to Saturday, 9:00 to 18:00." }] },
  ],
};

const TERMS: LegalDoc = {
  key: "terms",
  href: "/terms",
  title: "Terms of use",
  icon: "file",
  blurb: "The rules for using CowSync",
  label: "12 sections",
  summary: [
    "Be 18+, give true details and keep your password private",
    // "Paid plans are billed as shown on the pricing page", (back once prices are announced)
    "Paid plans are not open yet; we publish prices before they are",
    "Alerts help you act early, but they are not a vet’s diagnosis",
    "Shops are responsible for what they sell",
    "Your farm records belong to you",
    "Pakistani law applies; courts of Lahore",
  ],
  sections: [
    { id: "t-agree", title: "Agreeing to these terms", blocks: [
      { p: "These terms are an agreement between you and CowSync. By creating an account or using the apps, website or collars, you accept them and our Privacy policy. If you use CowSync for a business, you confirm you can accept these terms on its behalf." },
    ] },
    { id: "t-accounts", title: "Your account", blocks: [
      { ul: [
        "You must be 18 or over, and the details you give must be true and up to date.",
        "Choose your role honestly: farmer, shop owner or customer. Admin accounts are created only by CowSync.",
        "Keep your password and reset codes private. You are responsible for what happens under your account.",
        "Tell us straight away through the contact page if you think someone else has used your account.",
      ] },
    ] },
    { id: "t-plans", title: "Plans, billing and collars", blocks: [
      { ul: [
        // "Basic is free. Standard and Business are paid monthly or yearly, at the prices shown on the pricing page.", (back once prices are announced)
        "Creating an account is free. Standard and Business are not open for payment yet. We will publish their prices on this website first, and you pay nothing until you choose a paid plan.",
        "We tell you before a price change. It applies from your next payment.",
        "Collars stay the property of CowSync unless you have bought them. Please look after them and return them when you leave.",
      ] },
    ] },
    { id: "t-advice", title: "Health alerts are not veterinary advice", blocks: [
      { p: "Alerts, risk levels, the skin check and prevention guides help you notice problems early. They are decision support, not a diagnosis, and they can be wrong or late. Always ask a qualified vet before treating an animal, and follow the dose and withdrawal period on any medicine." },
      { p: "Alerts depend on collars being charged and fitted, and on a mobile or internet connection." },
    ] },
    { id: "t-market", title: "Marketplace", blocks: [
      { ul: [
        "CowSync connects shops and customers. Each shop sells its own products and is responsible for their quality, food safety, labels and prices.",
        "If something is wrong with an order, contact the shop first. If you can’t sort it out, contact us and we will help.",
      ] },
    ] },
    { id: "t-pay", title: "Payments", blocks: [{ p: "Orders are paid in cash on delivery today. If card payments open later, Stripe processes them under Stripe’s own terms, and CowSync never receives your full card number." }] },
    { id: "t-use", title: "Acceptable use", blocks: [
      { p: "Please do not:" },
      { ul: [
        "break the law, or use CowSync for fraud or to mislead others;",
        "create fake or duplicate accounts, or pretend to be someone else;",
        "access data that is not yours, try to get around our security, or copy the service with automated tools;",
        "upload harmful code, or content that is abusive or not yours to share.",
      ] },
    ] },
    { id: "t-data", title: "Your data and content", blocks: [
      { p: "Your farm records belong to you. You give CowSync permission to store, process and display them only so that we can provide the service. We may use summaries that do not identify you or your farm, such as regional disease trends, to improve the platform." },
    ] },
    { id: "t-suspend", title: "Suspension and closing accounts", blocks: [
      { ul: [
        "We may block an account that breaks these terms, puts others at risk or is used for fraud. You can ask us to review the decision through the contact page.",
        "You can ask us to close your account at any time. We delete your records within 30 days, except what the law makes us keep.",
      ] },
    ] },
    { id: "t-service", title: "Changes and availability", blocks: [
      { p: "We improve CowSync all the time and may change or retire features. We aim to keep the service available around the clock, but maintenance, connectivity and events outside our control can interrupt it." },
    ] },
    { id: "t-liability", title: "Limits of our responsibility", blocks: [
      { p: "As far as the law allows, CowSync is not responsible for loss of animals, milk, income or data that results from missed or wrong alerts, connectivity problems, collars that are not charged or fitted correctly, or decisions made without a vet. Our total responsibility to you in any 12 months is limited to the fees you paid us in that time. Nothing in these terms limits rights that the law does not allow us to limit." },
    ] },
    { id: "t-law", title: "Governing law", blocks: [
      { p: "These terms are governed by the laws of Pakistan, including the Prevention of Electronic Crimes Act 2016. Disputes go to the courts of Lahore, after we have both tried to resolve them through our support team." },
    ] },
  ],
};

const SECURITY: LegalDoc = {
  key: "security",
  href: "/security",
  title: "Data and security",
  icon: "shield",
  blurb: "How we protect your farm",
  label: "how we protect your farm",
  summary: [
    "Your farm is visible only to you and the people you add",
    "Card details never touch our servers",
    "Passwords are stored only as salted hashes",
    "Found a security issue? Tell us through the contact page",
  ],
  tiles: [
    ["lock", "herd", "Accounts and sign-in", [
      "Passwords are stored only as salted hashes, never as text",
      "Password resets use a one-time email code that expires after 5 minutes",
      "The reset code is checked on our server, never in your browser",
    ]],
    ["shield", "health", "Who can see what", [
      "Each request is checked against your role",
      "Farmers see their own farms; shops see their own orders",
      "Shop owners and customers use the mobile app; the web dashboard is for farmers and the CowSync team",
    ]],
    ["radio", "ins", "Collars and live data", [
      "Collars send readings over encrypted connections",
      "Live readings are held in Google Firebase in Singapore",
    ]],
    ["cart", "land", "Payments", [
      "Orders are paid in cash on delivery; if card payments open, card details go straight to Stripe and we never see or store them",
      "Any Stripe payment confirmation is checked with a signed webhook",
    ]],
    ["globe", "neutral", "The website", [
      "Served only over HTTPS",
      "Strict browser security headers: content policy, no framing, no content sniffing",
      "No advertising or cross-site tracking scripts",
    ]],
    ["file", "alert", "Keys and infrastructure", [
      "Secret keys live in the hosting environment, not in the code",
      "Hosting on AWS, Heroku and Vercel, each with its own access controls",
    ]],
  ],
  sections: [
    { id: "d-work", title: "What we are still improving", blocks: [
      { p: "We would rather tell you what is not finished than promise too much. These are on our list:" },
      { ul: [
        "Moving all sign-in tokens into secure, HTTP-only cookies.",
        "Locking an account for a while after repeated wrong passwords.",
        "A tamper-proof log of every admin action.",
        "Two-step sign-in for the CowSync team.",
      ] },
    ] },
    { id: "d-report", title: "Report a security issue", blocks: [
      { p: "If you think you have found a vulnerability, tell us through the contact page and choose “Report a problem”. Include the steps to reproduce it. Please don’t access other people’s data, disrupt the service or share the issue publicly until we have fixed it." },
      { ul: ["We reply within 2 working days.", "We keep you updated until it is fixed.", "We will not take action against research done in good faith under these rules."] },
    ] },
    { id: "d-incident", title: "If something goes wrong", blocks: [
      { p: "If a security incident affects your data, we contain it first, then tell affected users and the relevant authorities without undue delay: what happened, what data was involved, what we are doing, and what you can do." },
    ] },
  ],
};

export const DOCS: Record<DocKey, LegalDoc> = { privacy: PRIVACY, terms: TERMS, security: SECURITY };

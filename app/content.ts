export const slugs = [
  "product-design",
  "product-build",
  "product-secure",
  "product-growth",
];
export function content(fr: boolean) {
  const t = (en: string, french: string) => (fr ? french : en);
  const url = (slug = "") =>
    slug === "work" || slug === "journal"
      ? "/" + slug
      : (fr ? "/fr" : "") + (slug ? "/" + slug : fr ? "" : "/");
  const services = fr
    ? [
        [
          "Design produit",
          "Des interfaces simples pour des tâches complexes.",
          "Nous partons du parcours le plus important pour vos utilisateurs. Nous le dessinons, le testons dans un prototype et livrons une bibliothèque de composants réutilisables.",
          "Parcours utilisateurs",
          "Prototypes interactifs",
          "Système de design",
          "Identité visuelle en option",
        ],
        [
          "Développement",
          "Des applications SaaS pensées pour évoluer.",
          "Une première version doit résoudre un vrai problème. Nous définissons les priorités avec vous et développons des fonctionnalités complètes, de la base de données à l’interface.",
          "Développement SaaS",
          "Applications web",
          "Logiciels sur mesure",
          "Intégrations API",
        ],
        [
          "Protection",
          "La protection des comptes et des données dès le départ.",
          "Nous définissons avec votre équipe les données à protéger et les responsabilités de chacun. Ces décisions guident le développement et la préparation au lancement.",
          "Confidentialité des données",
          "Gestion des accès",
          "Plan de continuité",
          "Conseil en cybersécurité",
        ],
        [
          "Croissance",
          "Moins de friction, du premier clic à l’usage quotidien.",
          "Nous étudions les retours clients et les parcours pour comprendre ce qui bloque vos utilisateurs. Ensemble, nous choisissons une amélioration mesurable et évaluons son effet.",
          "Parcours de découverte",
          "Analyse produit",
          "Optimisation UX",
          "Suivi des versions",
        ],
      ]
    : [
        [
          "Product Design",
          "Intuitive interfaces for complex SaaS workflows.",
          "We start with the task your customers come back for. We map the steps, test a clickable prototype, then turn the patterns that work into reusable components.",
          "User research & journey maps",
          "UI/UX design and prototyping",
          "Design systems",
          "Optional brand identity",
        ],
        [
          "Product Build",
          "SaaS platforms and custom software built to scale.",
          "A useful first release solves one real problem well. We agree on that scope together, then build complete features from database to interface so you can try them early.",
          "SaaS development",
          "Web applications",
          "Custom software",
          "API integrations",
        ],
        [
          "Product Secure",
          "Protection for your product, your data and your users.",
          "Who should have access to customer records? What happens if a teammate leaves? We work through these questions with your team and carry the answers into your product decisions.",
          "Digital product protection",
          "Data privacy planning",
          "Access management",
          "Cybersecurity guidance",
        ],
        [
          "Product Growth",
          "Smarter onboarding and better retention after launch.",
          "We pair customer feedback with product usage to find where people get stuck. Together we choose a small, measurable change and see whether it helps more customers get value.",
          "Onboarding design",
          "Product analytics",
          "UX improvements",
          "Ongoing product development",
        ],
      ];
  const process = fr
    ? [
        [
          "Découvrir",
          "Nous identifions vos utilisateurs, leurs contraintes et le problème à résoudre. Vous recevez un périmètre clair, un calendrier et un devis.",
        ],
        [
          "Concevoir",
          "Nous explorons les parcours dans un prototype interactif. Vos retours orientent les choix avant le développement.",
        ],
        [
          "Construire",
          "Vous essayez régulièrement une version fonctionnelle. Nous vérifions la qualité, la confidentialité et les accès à chaque étape.",
        ],
        [
          "Lancer",
          "Nous préparons le déploiement et la documentation avec vous. Les premiers retours clients nous aident à choisir la prochaine amélioration.",
        ],
      ]
    : [
        [
          "Discover",
          "We meet your team, map the user problem and agree on what success looks like. You get a scope, timeline and custom quote.",
        ],
        [
          "Design",
          "We turn the most important workflow into a prototype you can try with users. Feedback shapes the interface before engineering begins.",
        ],
        [
          "Build",
          "You review working features in short cycles. We check usability, data privacy and account permissions as each piece comes together.",
        ],
        [
          "Launch",
          "We coordinate release, document the product and hand over the code. Together we review early feedback and choose what to improve next.",
        ],
      ];
  const faq = fr
    ? [
        [
          "Travaillez-vous sur des produits existants ?",
          "Oui. Nous pouvons améliorer un seul parcours, ajouter une fonctionnalité ou reprendre le développement de votre application.",
        ],
        [
          "Comment établissez-vous vos tarifs ?",
          "Chaque projet fait l’objet d’un devis sur mesure, selon les fonctionnalités, les délais et les besoins de votre équipe.",
        ],
        [
          "Pouvez-vous créer notre identité visuelle ?",
          "Oui, en complément du design produit. Nous pouvons définir un logo, une palette, une typographie et un guide de marque.",
        ],
        [
          "Comment collaborez-vous à distance ?",
          "Nous combinons des points vidéo planifiés et des comptes rendus écrits pour que les décisions restent accessibles à toute votre équipe.",
        ],
        [
          "Que devons-nous préparer ?",
          "Une description du problème, vos utilisateurs et votre calendrier suffisent. Si vous avez déjà une application ou des maquettes, indiquez-le dans votre demande.",
        ],
      ]
    : [
        [
          "Can you work on our existing SaaS product?",
          "Yes. We can start with a single workflow, add a feature to your current application or take on ongoing product development.",
        ],
        [
          "How much does a project cost?",
          "We quote each project individually. We’ll discuss the scope, technical constraints and timing with you before proposing a cost and delivery plan.",
        ],
        [
          "Can you help with our branding too?",
          "Yes. Brand identity is an optional part of product design. We can develop a logo, type system, color palette and usage guide alongside your interface.",
        ],
        [
          "How do you collaborate remotely?",
          "We agree on a review schedule that fits your time zone. Written updates and recorded decisions keep your team in the loop between calls.",
        ],
        [
          "What do we need before getting started?",
          "A description of the problem, who it affects and your ideal timeline are enough. If you have an existing product or a prototype, tell us about it in your brief.",
        ],
      ];
  const nav = [
    ["work", "Work"],
    ["services", "Services"],
    ["process", t("Our Process", "Méthode")],
    ["journal", "Journal"],
    ["about", t("About", "Agence")],
  ];
  return {
    t,
    url,
    services,
    process,
    faq,
    nav,
    start: t("Start a Project", "Lancer un projet"),
    book: t("Book a Call", "Prendre rendez-vous"),
  };
}

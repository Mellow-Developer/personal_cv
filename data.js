const APP_ICONS = {
  abantether: "assets/apps/abantether.png",
  dominic: "assets/apps/dominic.png",
  dartil: "assets/apps/dartil.png",
  anten: "assets/apps/anten.png",
  antentv: "assets/apps/anten-tv.png",
  heyatonline: "assets/apps/heyatonline.png",
  gardenoflove: "assets/apps/garden-of-love.png",
  pie: "assets/apps/mellowares-pie-chart.png",
};

const CV_DATA = {
  meta: {
    name: "Erfan Ghasemi",
    title: "Flutter / Mobile Team Lead",
    tagline: "Shipping reliable production mobile apps",
    avatar: null,
  },

  about: {
    label: "About Me",
    color: "#3DDC84",
    icon: "👤",
    content: {
      bio: "Flutter and native Android (Java/Kotlin) engineer focused on shipping reliable production mobile apps. Currently Team Lead for AbanTether's Flutter products, owning delivery across Android and iOS with Clean Architecture, Melos-managed monorepos, CI/CD, and unit, widget, and integration testing. Founder of Mellowares and creator of Dominic, an online multiplayer domino game built on the same production Flutter practices. Comfortable bridging cross-platform Flutter with native Android when platform depth is required. Committed to maintainable architecture, automated quality gates, and high-quality mobile UX.",
      lensBio: "Flutter and native Android engineer shipping reliable production mobile apps. Team Lead at AbanTether, founder of Mellowares and creator of Dominic.",
      details: [
        { icon: "📍", text: "Tehran, Iran" },
        { icon: "💼", text: "Freelance developer since 2017" },
        { icon: "🧭", text: "Team Lead at AbanTether" },
        { icon: "🌐", text: "English · Farsi" },
      ],
    },
  },

  skills: {
    label: "Skills",
    color: "#FF6B6B",
    icon: "⚡",
    content: {
      categories: [
        {
          name: "Mobile",
          items: ["Flutter", "Dart", "BLoC", "GetX", "Clean Architecture", "Melos", "Android (Kotlin, Java)", "Android SDK"],
        },
        {
          name: "Testing & delivery",
          items: ["Unit testing", "Widget testing", "Integration testing", "CI/CD", "Git"],
        },
        {
          name: "APIs & data",
          items: ["REST APIs", "GraphQL", "WebSockets", "Retrofit", "SQLite", "PostgreSQL", "Firebase"],
        },
        {
          name: "Architecture",
          items: ["MVVM", "Clean Architecture", "Design patterns", "Dependency injection"],
        },
        {
          name: "Backend & web",
          items: ["Django", "Django REST Framework", "Python", "React", "HTML", "CSS", "JavaScript"],
        },
      ],
    },
  },

  experience: {
    label: "Experience",
    color: "#4ECDC4",
    icon: "💼",
    content: {
      jobs: [
        {
          company: "AbanTether",
          short: "AbanTether",
          role: "Team Leader",
          period: "April 2023 – Present",
          description: "Lead the mobile application team for the AbanTether Android and iOS apps, built with Flutter and Clean Architecture.",
          bullets: [
            "Own delivery of the Flutter mobile product across Android and iOS.",
            "Structure the codebase with a Melos-managed monorepo.",
            "Maintain CI/CD pipelines for reliable builds and releases.",
            "Drive unit, widget, and integration test coverage across the app.",
          ],
          tags: ["Flutter", "Dart", "BLoC", "Clean Architecture", "Melos", "REST API", "WebSockets", "CI/CD", "Unit / Widget / Integration testing"],
          links: [{ label: "AbanTether on Cafe Bazaar", icon: "abantether", href: "https://cafebazaar.ir/app/ir.aban.th" }],
        },
        {
          company: "Mellowares",
          short: "Mellowares",
          role: "Founder",
          period: "2024 – Present",
          description: "Founded Mellowares and developed Dominic, an online multiplayer domino game for mobile, using a Flutter-first stack aligned with production mobile practices.",
          bullets: [
            "Built and shipped Dominic as a cross-platform Flutter client.",
            "Organized packages and shared code with a Melos monorepo.",
            "Set up CI/CD for automated builds and quality checks.",
            "Implemented unit, widget, and integration tests for core gameplay flows.",
            "Published the open-source mellowares_pie_chart Flutter package.",
          ],
          tags: ["Flutter", "Dart", "BLoC", "Clean Architecture", "Melos", "REST API", "WebSockets", "CI/CD", "Unit / Widget / Integration testing"],
          links: [
            { label: "Dominic on Cafe Bazaar", icon: "dominic", href: "https://cafebazaar.ir/app/com.mellowares.dominic" },
            { label: "mellowares_pie_chart", icon: "pie", href: "https://pub.dev/packages/mellowares_pie_chart" },
          ],
        },
        {
          company: "Hasti Innovation Trading",
          short: "Hasti Innovation",
          role: "Flutter Developer",
          period: "January 2023 – April 2023",
          description: "Developed Android, iOS, and PWA clients for the Dartil e-commerce project with Flutter and Clean Architecture.",
          bullets: [],
          tags: ["Flutter", "Dart", "Clean Architecture"],
          links: [{ label: "Dartil on Cafe Bazaar", icon: "dartil", href: "https://cafebazaar.ir/app/com.dartil.app" }],
        },
        {
          company: "Farakav",
          short: "Farakav",
          role: "Android and Flutter Developer",
          period: "October 2021 – December 2022",
          description: "Android and Flutter work across the HeyatOnline, Anten, and Anten TV products.",
          bullets: [
            "Refactored the HeyatOnline Android app from REST to GraphQL (Kotlin).",
            "Built the HeyatOnline Flutter application from scratch.",
            "Refactored the Anten Android app from MVVM/Java to Clean Architecture/Kotlin.",
            "Refactored the Anten TV application and improved its architecture for maintainability.",
            "Implemented and shipped new features on Anten TV alongside ongoing Anten and HeyatOnline work.",
          ],
          tags: ["Flutter", "Dart", "Kotlin", "GraphQL", "Clean Architecture"],
          links: [
            { label: "Anten", icon: "anten", href: "https://cafebazaar.ir/app/com.farakav.anten" },
            { label: "Anten TV", icon: "antentv", href: "https://cafebazaar.ir/app/com.farakav.antentv" },
            { label: "HeyatOnline", icon: "heyatonline", href: "https://cafebazaar.ir/app/ir.heyatonline.android" },
          ],
        },
        {
          company: "Squad",
          short: "Squad",
          role: "Flutter Developer",
          period: "December 2021 – November 2022",
          description: "Implemented a social media Flutter application with online chat, live shopping, and related features using Clean Architecture and REST APIs.",
          bullets: [],
          tags: ["Flutter", "Dart", "Clean Architecture", "REST API"],
          links: [],
        },
        {
          company: "Garden of Love",
          short: "Garden of Love",
          role: "Flutter Developer",
          period: "September 2021 – January 2022",
          description: "Implemented a social network mobile application with Flutter.",
          bullets: [],
          tags: ["Flutter", "Dart", "MVVM", "GetX", "GraphQL", "WebSockets"],
          links: [{ label: "Garden of Love on Google Play", icon: "gardenoflove", href: "https://play.google.com/store/apps/details?id=com.garden.oflove.garden&hl=fa" }],
        },
        {
          company: "Tose Fanavari",
          short: "Tose Fanavari",
          role: "Android Developer",
          period: "May 2021 – December 2021",
          description: "Implemented an online shop Android application.",
          bullets: [],
          tags: ["Kotlin", "MVVM", "Coroutines", "Retrofit", "Dagger"],
          links: [],
        },
        {
          company: "Freelance — Managers Car",
          short: "Managers Car",
          role: "Android Developer",
          period: "February 2021 – Present",
          description: "Personal business mobile application for managing annual car services.",
          bullets: [],
          tags: ["Kotlin", "React", "Django"],
          links: [],
        },
        {
          company: "Freelance",
          short: "AI Assoc. IAU-TNB",
          role: "Full Stack Developer",
          period: "January 2020 – August 2020",
          description: "Website implementation for the AI Association of IAU-TNB.",
          bullets: [],
          tags: [],
          links: [],
        },
        {
          company: "Tadbirgaran — Managers Camera",
          short: "Managers Camera",
          role: "Android Developer",
          period: "May 2019 – May 2020",
          description: "Android capture and media app work.",
          bullets: [
            "Built organized video, picture, and audio capture features (Java and Kotlin).",
            "Implemented a media gallery with custom features including move, delete, and zoom.",
          ],
          tags: ["Java", "Kotlin", "Android SDK"],
          links: [],
        },
        {
          company: "Tadbirgaran",
          short: "Tadbirgaran",
          role: "Full Stack Developer",
          period: "March 2019 – May 2019",
          description: "Report-making software for Justice Official Experts.",
          bullets: [
            "Designed and implemented report-making software in Visual Basic for Justice Official Experts.",
            "Led a refactor phase using Django, HTML, CSS, React, and Kotlin.",
          ],
          tags: ["Visual Basic", "Django", "HTML", "CSS", "React", "Kotlin"],
          links: [],
        },
        {
          company: "Freelancer",
          short: "Freelancer",
          role: "Full Stack Developer",
          period: "January 2017 – Present",
          description: "Ongoing freelance full-stack development across web and mobile projects.",
          bullets: [],
          tags: [],
          links: [],
        },
      ],
    },
  },

  education: {
    label: "Education",
    color: "#FFD93D",
    icon: "🎓",
    content: {
      degrees: [
        {
          institution: "Islamic Azad University, Tehran North Branch (IAU-TNB)",
          degree: "M.Sc. Artificial Intelligence",
          period: "January 2020 – March 2025",
          gpa: null,
          notes: "Core: machine learning, artificial neural networks, evolutionary algorithms, swarm intelligence algorithms, MATLAB.",
        },
      ],
      certificates: [
        { name: "Web Programming with Python and JavaScript", issuer: "CS50", date: "January 2020" },
        { name: "Flutter Application Development", issuer: "Clicksite", date: "June 2019" },
        { name: "Expert Android Development", issuer: "Clicksite", date: "August 2019" },
      ],
    },
  },

  projects: {
    label: "Selected Apps & Packages",
    color: "#C77DFF",
    icon: "🚀",
    content: {
      items: [
        {
          name: "AbanTether",
          description: "Android and iOS app built with Flutter and Clean Architecture, led as Team Lead.",
          tags: ["Flutter", "BLoC", "Melos"],
          link: "https://cafebazaar.ir/app/ir.aban.th",
          icon: "abantether",
        },
        {
          name: "Dominic",
          description: "Online multiplayer domino game for mobile.",
          tags: ["Flutter", "WebSockets", "BLoC"],
          link: "https://cafebazaar.ir/app/com.mellowares.dominic",
          icon: "dominic",
        },
        {
          name: "Anten",
          description: "Android app refactored from MVVM/Java to Clean Architecture/Kotlin.",
          tags: ["Kotlin", "Clean Architecture"],
          link: "https://cafebazaar.ir/app/com.farakav.anten",
          icon: "anten",
        },
        {
          name: "Anten TV",
          description: "TV application with an improved architecture and new features.",
          tags: ["Kotlin", "Android TV"],
          link: "https://cafebazaar.ir/app/com.farakav.antentv",
          icon: "antentv",
        },
        {
          name: "HeyatOnline",
          description: "Android app moved from REST to GraphQL, plus a Flutter app built from scratch.",
          tags: ["Kotlin", "Flutter", "GraphQL"],
          link: "https://cafebazaar.ir/app/ir.heyatonline.android",
          icon: "heyatonline",
        },
        {
          name: "Garden of Love",
          description: "Social network mobile application built with Flutter.",
          tags: ["Flutter", "GetX", "GraphQL"],
          link: "https://play.google.com/store/apps/details?id=com.garden.oflove.garden&hl=fa",
          icon: "gardenoflove",
        },
        {
          name: "mellowares_pie_chart",
          description: "Open-source Flutter pie chart package published on pub.dev.",
          tags: ["Flutter", "Dart", "Open source"],
          link: "https://pub.dev/packages/mellowares_pie_chart",
          icon: "pie",
        },
        {
          name: "Dartil",
          description: "E-commerce clients for Android, iOS, and PWA.",
          tags: ["Flutter", "Clean Architecture"],
          link: "https://cafebazaar.ir/app/com.dartil.app",
          icon: "dartil",
        },
      ],
    },
  },

  works: {
    label: "Works & Jobs",
    color: "#C77DFF",
    icon: "🚂",
    content: {},
  },

  contact: {
    label: "Contact",
    color: "#FF9A3C",
    icon: "📬",
    content: {
      links: [
        { icon: "✉️", label: "Email", value: "Ghasemi7394@gmail.com", href: "mailto:Ghasemi7394@gmail.com" },
        { icon: "📱", label: "Phone", value: "+98 939 320 2025", href: "tel:+989393202025" },
        { icon: "📍", label: "Location", value: "Tehran, Iran", href: "https://www.google.com/maps/search/?api=1&query=Tehran%2C+Iran" },
      ],
    },
  },
};

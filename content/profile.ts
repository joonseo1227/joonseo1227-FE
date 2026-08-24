export const profileContent = {
    header: {
        title: "정준서",
    },
    overview: {
        summary: [
            "사용자가 바로 이해하고 믿고 쓸 수 있는 화면을 만드는 데 집중합니다. 작은 UI 디테일을 놓치지 않으면서도, 실제 데이터와 기능 위에서 안정적으로 동작하는 구조를 함께 봅니다. React, Next.js, Flutter로 웹과 모바일 화면을 구현해왔고, 디자인 의도를 코드로 옮기는 과정에서 구조와 유지보수성을 중요하게 다룹니다.",
            "KETI에서는 V2X 모니터링과 원격 주행 관련 화면을 만들며 실시간 차량·통신 데이터를 다뤘습니다. 현장에서 필요한 정보를 빠르게 읽고 판단할 수 있는 화면을 구현한 경험이 있습니다.",
        ],
    },
    experience: [
        {
            highlights: [
                "",
            ],
            location: "대한민국",
            organization: "Republic of Korea Army",
            period: "2026.08 - 현재",
            role: "AI Researcher / Developer",
            tags: [],
        },
        {
            highlights: [
                "한국전자기술연구원 인공지능연구본부 모빌리티플랫폼연구센터에서 모빌리티 플랫폼 연구 과제에 참여",
                "5G-NR-V2X, 통신 모듈, 차량 데이터 흐름을 이해하며 실시간 모니터링과 현장 검증 맥락을 학습",
                "서비스 QoS 보장 통신자원 중앙관리형 초고속/초고신뢰 V2X 통신모듈 기술 개발 과제(RS-2025-02413183)와 커넥티드 자율주행을 위한 5G-NR-V2X 성능 검증 과제(RS-2022-II220199)에 참여",
            ],
            location: "판교테크노밸리",
            organization: "KETI (Korea Electronics Technology Institute)",
            period: "2025.09 - 2025.12",
            role: "Researcher",
            tags: ["V2X", "Mobility", "5G-NR-V2X", "Field engineering"],
        },
    ],
    activities: [
        {
            highlights: [
                "Flutter로 크로스 플랫폼 애플리케이션을 만들며 모바일 UI 구조와 상태 흐름을 학습",
                "Figma에서 화면 흐름을 정리하고 GitHub 기반으로 변경 사항을 관리하며 협업",
                "Notion, Slack을 사용해 작업 단위와 진행 상황을 공유하며 개발 커뮤니케이션을 경험",
            ],
            location: "가천대학교",
            organization: "AIIA (IT 플랫폼 탐구·개발 동아리)",
            period: "2024.03 - 2025.05",
            role: "Flutter Unit Official Crew",
            tags: ["Flutter", "Figma", "GitHub", "Collaboration"],
        },
    ],
    education: [
        {
            details: [
                "AI·소프트웨어학부 인공지능전공",
                "성적 우수 및 SW중심대학 장학생(2024-1, 2024-2)",
                "GPA 4.36/4.5",
            ],
            institution: "가천대학교",
            period: "2024.03 - 현재",
            title: "학사 과정",
        },
    ],
    skillGroups: [
        {
            items: ["Flutter", "React", "Next.js", "JavaScript", "Dart"],
            title: "Frontend / Mobile",
        },
        {
            items: [
                "Supabase",
                "Firebase",
                "Firebase Authentication",
                "Cloud Firestore",
                "RESTful API",
            ],
            title: "Backend / BaaS",
        },
        {
            items: [
                "Embedded Systems",
                "V2X",
                "C",
                "Arduino",
                "Bluetooth Classic Protocol",
                "TCP Socket",
            ],
            title: "Systems / Mobility",
        },
        {
            items: ["Vercel", "GitHub Actions", "Git", "Figma", "Notion", "Postman", "Slack"],
            title: "Tools / Platform",
        },
    ],
    certifications: [
        {
            href: "https://certification-ads.apple.com/certificate/kr/TVauhSoUOg",
            issuer: "Apple",
            issued: "2026.05",
            name: "Apple Ads Certification",
        },
        {
            href: "https://skillshop.credential.net/58e57f86-bd25-4de0-abe8-0b26473df730#acc.K2FvIclA",
            issued: "2026.03",
            issuer: "Google Digital Academy (Skillshop)",
            name: "Google Analytics Certification",
        },
        {
            issued: "2024.12",
            issuer: "한국정보통신자격협회(ICQA)",
            name: "네트워크관리사 2급",
        },
    ],
    // TODO: 새 CV PDF 파일을 추가하면 다운로드 버튼과 함께 복구한다.
    // cv: {
    //     href: "/joonseo-jung-profile.pdf",
    // },
} as const;

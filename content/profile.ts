export const profileContent = {
    header: {
        title: "정준서",
    },
    overview: {
        summary: [
            "UI 디테일과 코드 유지보수성을 함께 고려해 사용자가 바로 이해하고 쓸 수 있는 화면을 만듭니다.",
            "KETI에서 5G-NR-V2X 관제 시스템을 구축하고 CAN 통신을 활용한 원격 주행 시스템을 개발한 경험이 있습니다.",
            "현재 대한민국 육군에서 AI Researcher / Developer로 근무하고 있습니다.",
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
                "한국전자기술연구원 인공지능연구본부 모빌리티플랫폼연구센터",
                "서비스 QoS 보장 통신자원 중앙관리형 초고속/초고신뢰 V2X 통신모듈 기술 개발(RS-2025-02413183)",
                "커넥티드 자율주행을 위한 5G-NR-V2X 성능 검증(RS-2022-II220199)",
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
                "Flutter 기반 크로스 플랫폼 애플리케이션 개발",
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

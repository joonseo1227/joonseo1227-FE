import type {Metadata} from "next";

import {ProfilePage} from "@/features/profile/profile-page";

export const metadata: Metadata = {
    title: "Profile | Joonseo Jung",
    description:
        "정준서의 경력, 학력, 기술, 자격증을 정리한 한국어 프로필입니다.",
};

export default function ProfileRoute() {
    return <ProfilePage/>;
}

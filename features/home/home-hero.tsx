import {ButtonLink} from "@/components/ui/button";

export function HomeHero() {
    return (
        <section
            aria-labelledby="home-hero-title"
            className="home-hero"
        >
            <div aria-hidden="true" className="home-hero-media">
                <video
                    autoPlay
                    className="home-hero-video"
                    loop
                    muted
                    playsInline
                    preload="metadata"
                >
                    <source
                        src="https://cdn.pixabay.com/video/2021/04/15/71122-537102350_tiny.mp4"
                        type="video/mp4"
                    />
                </video>
            </div>
            <div className="home-hero-inner site-container">
                <div className="home-hero-copy">
                    <h1 className="home-hero-title" id="home-hero-title">
                        <span className="home-hero-title-line">픽셀 단위의 디테일과 </span>
                        <span className="home-hero-title-line">시스템 단위의 설계를 </span>
                        <span className="home-hero-title-line">함께 고민합니다.</span>
                    </h1>
                    <div className="home-hero-actions">
                        <ButtonLink href="/works" variant="primary">
                            Works 살펴보기
                        </ButtonLink>
                        <ButtonLink href="/profile" variant="tertiary">
                            Profile 살펴보기
                        </ButtonLink>
                    </div>
                </div>
            </div>
        </section>
    );
}

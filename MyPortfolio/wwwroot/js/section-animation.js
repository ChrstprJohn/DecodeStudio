// Reveal content as it enters the viewport; layout stays in the stylesheets.
(() => {
    if (studioConserveData()) return;
    if (!window.gsap) return;
    if (window.CustomEase) gsap.registerPlugin(CustomEase);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const aboutItems = Array.from(document.querySelectorAll('#about > h2, #about > div > p'));
        const textItems = [...aboutItems, ...document.querySelectorAll('.showcase-signature')];
        const cards = document.querySelectorAll('.studio-services .studio-section-heading, .service-card, .showcase-project, .studio-team .studio-section-heading, .team-person');
        const ease = window.CustomEase
            ? CustomEase.create('sectionReveal', '0,0.5,0.22,1')
            : 'power3.out';
        const serviceEase = window.CustomEase
            ? CustomEase.create('serviceReveal', '0.2,1,1,1')
            : 'power3.out';
        const serviceLinks = document.querySelectorAll('.service-card .service-link');
        const clearProps = 'opacity,visibility,transform';
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const card = entry.target;
                observer.unobserve(card);
                const aboutIndex = aboutItems.indexOf(card);
                if (aboutIndex !== -1 || card.matches('.showcase-signature')) {
                    gsap.from(card, { opacity: .7, y: 16, duration: .8, delay: Math.max(0, aboutIndex) * .08, ease: serviceEase, clearProps });
                    continue;
                }
                if (card.matches('.studio-services .studio-section-heading')) {
                    gsap.from(card, { opacity: .7, duration: .8, ease: serviceEase, clearProps });
                    continue;
                }
                if (card.matches('.service-card')) {
                    gsap.timeline({ defaults: { opacity: .7, y: 16, duration: .8, ease: serviceEase, clearProps } })
                        .from(card, {}, 0)
                        .from(card.querySelector('.service-link'), { x: -8, y: 8 }, .2);
                    continue;
                }
                const wall = card.classList.contains('showcase-project');
                const index = wall ? Array.from(card.parentElement.children).indexOf(card) : 0;
                gsap.from(card, {
                    opacity: .7, y: 20, scale: wall ? 1.04 : 1, duration: .9,
                    delay: wall ? [0, .05, .1, .2, .15, .2][index % 6] : 0,
                    ease, clearProps
                });
            }
        }, { threshold: 0, rootMargin: '0px 0px -32px 0px' });
        textItems.forEach(item => observer.observe(item));
        cards.forEach(card => observer.observe(card));
        return () => {
            observer.disconnect();
            gsap.set([...textItems, ...cards, ...serviceLinks], { clearProps });
        };
    });
})();

// Service cards always have a static image. Fetch the animation only in view.
(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const images = document.querySelectorAll('[data-service-animation]:not([data-service-animation=""])');
    const animations = new Map();
    const observer = new IntersectionObserver(entries => {
        for (const { target: image, isIntersecting } of entries) {
            if (!isIntersecting) {
                animations.get(image)?.remove();
                animations.delete(image);
                continue;
            }
            if (!motion.matches || studioConserveData() || animations.has(image)) continue;
            const source = document.createElement('source');
            source.type = 'image/webp';
            source.media = motion.media;
            source.srcset = image.dataset.serviceAnimation;
            image.before(source);
            animations.set(image, source);
        }
    }, { threshold: .15 });

    function update() {
        observer.disconnect();
        if (motion.matches && !studioConserveData()) {
            for (const image of images) observer.observe(image);
        } else {
            for (const source of animations.values()) source.remove();
            animations.clear();
        }
    }

    motion.addEventListener('change', update);
    studioConnection?.addEventListener('change', update);
    update();
})();

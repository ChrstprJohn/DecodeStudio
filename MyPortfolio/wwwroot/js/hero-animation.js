// GSAP controls motion only. Dimensions and placement belong in Styles/hero.css.
(() => {
    const gallery = document.querySelector('[data-gallery]');
    const track = gallery?.querySelector('[data-gallery-track]');
    if (!track || !track.firstElementChild || !window.gsap) return;

    const rows = track.children.length / 2;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tileLoader = new IntersectionObserver(entries => {
        if (studioConserveData() || reducedMotion.matches || document.hidden) return;
        for (const { target: image, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            tileLoader.unobserve(image);
            if (image.dataset.gallerySrcset) image.srcset = image.dataset.gallerySrcset;
            image.src = image.dataset.gallerySrc;
            delete image.dataset.gallerySrc;
        }
    }, { root: track.parentElement, rootMargin: '30%' });
    let visible = true;
    let loadingTiles = false;
    let animation;

    function updatePlayback() {
        const moving = !reducedMotion.matches && !studioConserveData() && visible && !document.hidden;
        animation?.paused(!moving);
        track.classList.toggle('is-moving', moving);
        if (moving === loadingTiles) return;
        loadingTiles = moving;
        if (moving) {
            for (const image of track.querySelectorAll('[data-gallery-src]')) tileLoader.observe(image);
        } else {
            tileLoader.disconnect();
        }
    }

    function resizeGallery() {
        const progress = animation?.progress() || 0;
        animation?.kill();
        const tile = track.firstElementChild.getBoundingClientRect().height;
        animation = gsap.fromTo(track, { x: 0, y: 0 }, {
            x: rows * tile, y: -rows * tile,
            duration: rows * 3.5, ease: 'none', repeat: -1
        });
        animation.progress(progress);
        updatePlayback();
    }

    reducedMotion.addEventListener('change', updatePlayback);
    studioConnection?.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        updatePlayback();
    }).observe(gallery);
    new ResizeObserver(resizeGallery).observe(track.firstElementChild);
    resizeGallery();
})();

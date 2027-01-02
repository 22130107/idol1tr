import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { watchHeroPlayback } from './heroPlayback';
import signaturePhoto from './hero-signature.jpg';

gsap.registerPlugin(ScrollTrigger);

// The photo supplies the ink. These paths follow the pen in the original JPG's coordinates.
const signatureStrokes = [
  'M398 909 C387 912 388 936 414 931 Q450 922 476 896 C515 860 534 839 530 801 C527 776 486 807 450 865 Q423 941 401 1041 C391 1070 361 1139 351 1129 C339 1113 362 1077 400 1041 L473 981 C499 960 526 902 498 919 Q466 936 457 978 C455 997 469 1003 497 986 Q521 971 537 916 C510 1006 536 995 555 965 C570 944 575 915 584 914 C592 913 581 976 601 955',
  'M645 852 C628 849 629 886 616 919 Q606 954 607 970 C632 956 641 927 658 946 C670 969 676 974 694 959 C728 934 731 915 711 917 C702 918 684 941 683 949 C682 962 694 977 709 970 Q746 957 756 923 C726 969 750 984 786 969 C815 957 833 920 815 923 Q785 938 785 977 C790 995 822 966 834 931',
  'M834 931 Q831 959 836 977 L801 953 L850 947 Q841 961 823 972',
  'M546 751 C536 741 536 709 547 725 Q555 738 561 730 C591 703 584 727 574 741 Q559 764 544 757',
];

export default function HeroSection({ expandOnScroll = false }: { expandOnScroll?: boolean }) {
  const videoBase = expandOnScroll ? '/hero-video' : '/hero-opening';
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const signatureRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    let cleanup = () => {};
    const ctx = gsap.context(() => {
      // Scroll animation logic
      if (
        videoRef.current &&
        containerRef.current &&
        mediaFrameRef.current
      ) {
        const container = containerRef.current;
        const media = mediaFrameRef.current;
        const video = videoRef.current;

        gsap.set(media, {
          xPercent: -50,
          yPercent: -50,
          scale: expandOnScroll ? 0.35 : 1,
          borderRadius: expandOnScroll ? 28 : 0,
          transformOrigin: 'center center',
          force3D: true,
        });
        gsap.set(video, { opacity: 1 });
        const playback = watchHeroPlayback(video);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: expandOnScroll ? '+=150%' : '+=220%',
            scrub: expandOnScroll ? 0.45 : 1,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Leave room for the lettering above and below the portrait frame.
        const portrait = window.matchMedia('(orientation: portrait)');
        tl.to(media, {
          scale: expandOnScroll ? 1 : () => portrait.matches ? 0.27 : 0.35,
          yPercent: () => !expandOnScroll && portrait.matches ? -46 : -50,
          borderRadius: expandOnScroll ? 0 : '28px',
          duration: 0.6,
          ease: expandOnScroll ? 'sine.inOut' : 'power2.out',
        });

        if (expandOnScroll || !imageRef.current || !signatureRef.current) {
          cleanup = playback.dispose;
          return;
        }

        const image = imageRef.current;
        const strokes = Array.from(signatureRef.current.querySelectorAll('path'));
        const refreshTrigger = () => ScrollTrigger.refresh();

        gsap.set(image, { opacity: 0 });

        // 60 -> 80%: cross-fade to hero image, still in hero.
        tl.to(video, {
          onUpdate: playback.update,
          opacity: 0,
          duration: 0.2,
        }, 0.6);
        tl.to(image, {
          opacity: 1,
          duration: 0.2,
        }, 0.6);

        // Draw the name, star and heart in order, with a constant pen speed.
        const lengths = strokes.map(path => path.getTotalLength());
        const totalLength = lengths.reduce((sum, length) => sum + length, 0);
        let start = 0.62;
        strokes.forEach((path, index) => {
          const duration = 0.23 * lengths[index] / totalLength;
          tl.to(path, { attr: { 'stroke-dashoffset': 0 }, duration }, start);
          start += duration;
        });
        // Keep the final heart visible before the section unpins.
        tl.to({}, { duration: 0.05 });

        video.addEventListener('loadedmetadata', refreshTrigger);
        image.addEventListener('load', refreshTrigger);
        window.addEventListener('load', refreshTrigger);

        cleanup = () => {
          playback.dispose();
          video.removeEventListener('loadedmetadata', refreshTrigger);
          image.removeEventListener('load', refreshTrigger);
          window.removeEventListener('load', refreshTrigger);
        };
      }
    }, containerRef);

    return () => {
      cleanup();
      ctx.revert();
    };
  }, [expandOnScroll]);

  return (
    <div className="relative h-screen w-full" ref={containerRef}>
      <div className="h-screen w-full flex items-center justify-center relative overflow-hidden">
        {/* Media Wrapper */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          <div
            ref={mediaFrameRef}
            className="absolute left-1/2 top-1/2 w-full h-full overflow-hidden will-change-transform pointer-events-none"
          >
            {/* Hero Video - Starts Full Screen */}
            <video
              ref={videoRef}
              loop
              muted
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover z-20 pointer-events-none"
            >
              <source src={`${videoBase}-mobile.mp4`} media="(max-width: 768px), (max-height: 540px)" type="video/mp4" />
              {!expandOnScroll && (
                <source
                  src="/hero-opening-4k.mp4"
                  media="(min-width: 3200px), (min-width: 2400px) and (min-resolution: 1.5dppx), (min-width: 1600px) and (min-resolution: 2dppx)"
                  type='video/mp4; codecs="avc1.640034"'
                />
              )}
              <source src={`${videoBase}.mp4`} type="video/mp4" />
            </video>

            {/* Hero image appears before leaving hero section */}
            {!expandOnScroll && (
              <img
                ref={imageRef}
                src="/hero-image.jpg"
                alt="Hero Visual"
                className="absolute inset-0 z-10 w-full h-full object-cover object-[50%_12%] md:object-[50%_18%] opacity-0 pointer-events-none"
              />
            )}
          </div>
        </div>

        {!expandOnScroll && (
          <svg
            ref={signatureRef}
            viewBox="335 705 530 438"
            role="img"
            aria-label="Chữ ký"
            className="absolute z-50 pointer-events-none left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[8deg]
              top-[68%] w-[min(36vw,42vh)] portrait:top-[63%] portrait:w-[min(31vw,17vh)]
              [filter:drop-shadow(0_0_0.75px_white)_drop-shadow(0_0_1.5px_white)]
              portrait:[filter:drop-shadow(0_0_0.6px_white)_drop-shadow(0_0_0.8px_white)_drop-shadow(0_0_1.5px_white)]"
          >
            <defs>
              <mask id="hero-signature-ink" maskUnits="userSpaceOnUse" x="335" y="705" width="530" height="438">
                <image href={signaturePhoto} width="1200" height="1854" style={{ filter: 'invert(1)' }} />
              </mask>
            </defs>
            <g mask="url(#hero-signature-ink)" fill="none" stroke="black" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
              {signatureStrokes.map(stroke => (
                <path key={stroke} d={stroke} pathLength="1" strokeDasharray="1 2" strokeDashoffset="1.1" />
              ))}
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}

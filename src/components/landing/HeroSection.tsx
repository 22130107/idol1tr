import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { watchHeroPlayback } from './heroPlayback';

gsap.registerPlugin(ScrollTrigger);

const ORANGE_SIGNATURE_SVG = `
<svg viewBox="0 0 1020 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <mask id="signature-mask">
      <path
        id="mask-path"
        d="M220,160 L850,160"
        fill="none"
        stroke="white"
        stroke-width="400"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </mask>
  </defs>
  <text
    x="58.5%"
    y="48%"
    text-anchor="middle"
    dominant-baseline="middle"
    font-family="'Yellowtail', cursive"
    font-size="240"
    fill="rgb(26,187,240)"
    stroke="rgb(26,187,240)"
    stroke-width="0"
    mask="url(#signature-mask)"
  >
    orange
  </text>
</svg>
`;

export default function HeroSection({ expandOnScroll = false }: { expandOnScroll?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);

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

        // The closing video grows from the same size that the opening video ends at.
        tl.to(media, {
          scale: expandOnScroll ? 1 : 0.35,
          borderRadius: expandOnScroll ? 0 : '28px',
          duration: 0.6,
          ease: expandOnScroll ? 'sine.inOut' : 'power2.out',
        });

        if (expandOnScroll || !imageRef.current || !signatureRef.current) {
          cleanup = playback.dispose;
          return;
        }

        const image = imageRef.current;
        const signature = signatureRef.current;
        const signatureSvg = signature.querySelector('svg');
        const signatureElements = Array.from(signature.querySelectorAll('path, text')) as (SVGPathElement | SVGTextElement)[];
        const maskPath = signature.querySelector('#mask-path') as SVGPathElement | null;
        const refreshTrigger = () => ScrollTrigger.refresh();
        const signatureColor = 'rgb(26,187,240)'; // Xanh dương phát sáng
        const orderedSignatureElements = maskPath ? [maskPath] : [...signatureElements].sort((a, b) => {
          const boxA = (a as SVGGraphicsElement).getBBox();
          const boxB = (b as SVGGraphicsElement).getBBox();
          if (boxA.x !== boxB.x) return boxA.x - boxB.x;
          return boxA.y - boxB.y;
        });

        gsap.set(image, { opacity: 0 });
        gsap.set(signature, { opacity: 1, y: 10, transformOrigin: 'center center' });

        if (signatureSvg) {
          signatureSvg.setAttribute('width', '100%');
          signatureSvg.setAttribute('height', '100%');
          signatureSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          signatureSvg.style.overflow = 'visible';
          signatureSvg.style.display = 'block';
        }

        signature.style.filter = 'none';
        const elementLengths = orderedSignatureElements.map((el) => {
          if (el instanceof SVGPathElement) {
            const length = el.getTotalLength();
            // If it's the mask path, we don't want the vector-effect or visibility properties of a normal signature path
            if (el.id === 'mask-path') {
              gsap.set(el, {
                strokeDasharray: length,
                strokeDashoffset: length,
              });
              return length;
            }

            el.setAttribute('vector-effect', 'non-scaling-stroke');
            gsap.set(el, {
              fill: 'none',
              fillOpacity: 0,
              stroke: signatureColor,
              strokeOpacity: 0,
              strokeWidth: 3.2,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              strokeDasharray: length,
              strokeDashoffset: length,
              opacity: 1,
            });
            return length;
          } else {
            // Text element should be visible (but it's masked)
            gsap.set(el, {
              fill: signatureColor,
              stroke: signatureColor,
              opacity: 1,
              strokeOpacity: 1,
            });
            return 500;
          }
        });
        const totalElementsLength = elementLengths.reduce((sum, len) => sum + len, 0);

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

        // 62 -> 100%: hand-write signature progressively.
        const writeStart = 0.62;
        const writeDuration = 0.26;

        tl.to(signature, {
          y: 0,
          duration: 0.05,
          ease: 'none',
        }, writeStart);

        if (orderedSignatureElements.length) {
          let currentStart = writeStart;
          orderedSignatureElements.forEach((el, index) => {
            const segDuration = totalElementsLength > 0
              ? writeDuration * (elementLengths[index] / totalElementsLength)
              : writeDuration / orderedSignatureElements.length;

            if (el instanceof SVGPathElement) {
              tl.to(el, {
                strokeDashoffset: 0,
                strokeOpacity: 1,
                duration: segDuration,
                ease: 'none',
              }, currentStart);
            } else {
              tl.to(el, {
                strokeOpacity: 1,
                fillOpacity: 1, // Solid fill
                duration: segDuration,
                ease: 'power2.inOut',
              }, currentStart);
            }

            currentStart += segDuration;
          });
        }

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
              <source src="/hero-video-mobile.mp4" media="(max-width: 768px), (max-height: 540px)" type="video/mp4" />
              <source src="/hero-video.mp4" type="video/mp4" />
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

        {/* Signature writing overlay - outside media frame so it can cross over text */}
        {!expandOnScroll && (
          <div className="absolute inset-0 z-50 pointer-events-none overflow-visible">
            <div className="absolute left-[46%] top-[66%] w-[78vw] max-w-[980px] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg]">
              <div
                ref={signatureRef}
                className="w-full opacity-0"
                dangerouslySetInnerHTML={{ __html: ORANGE_SIGNATURE_SVG }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

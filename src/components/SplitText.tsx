import React, { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  ease?: string | ((t: number) => number);
  splitType?: "chars" | "words" | "lines" | "words, chars";
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  threshold?: number;
  rootMargin?: string;
  tag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span";
  textAlign?: React.CSSProperties["textAlign"];
  onLetterAnimationComplete?: () => void;
}

const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = "",
  delay = 100,
  duration = 0.6,
  ease = "power3.out",
  splitType = "chars",
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  rootMargin = "-100px",
  tag = "p",
  textAlign = "center",
  onLetterAnimationComplete,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const charsRef = useRef<HTMLSpanElement[]>([]);

  // 텍스트 분리 (공식 API 유지, 실제로는 chars 기준으로 사용)
  let items: string[] = [];
  if (splitType === "words") {
    items = text.split(" ");
  } else if (splitType === "words, chars") {
    // "단어 + 글자" 조합이 필요하면 여기서 커스텀 가능
    items = text.split("");
  } else {
    // 기본: chars
    items = text.split("");
  }

  useGSAP(
    () => {
      if (!containerRef.current || charsRef.current.length === 0) return;

      const targets = charsRef.current;

      // threshold / rootMargin → ScrollTrigger start 로 단순 매핑
      const startPct = (1 - threshold) * 100; // 0.1 => 90%
      const marginMatch = /^(-?\d+(?:\.\d+)?)(px|em|rem|%)?$/.exec(
        rootMargin ?? ""
      );
      const marginValue = marginMatch ? parseFloat(marginMatch[1]) : 0;
      const marginUnit = marginMatch ? marginMatch[2] || "px" : "px";
      const sign =
        marginValue === 0
          ? ""
          : marginValue < 0
          ? `-=${Math.abs(marginValue)}${marginUnit}`
          : `+=${marginValue}${marginUnit}`;
      const start = `top ${startPct}%${sign}`;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          targets,
          { ...from },
          {
            ...to,
            duration,
            ease,
            stagger: delay / 1000,
            scrollTrigger: {
              trigger: containerRef.current,
              start,
              once: true,
              fastScrollEnd: true,
              anticipatePin: 0.4,
            },
            onComplete: () => {
              onLetterAnimationComplete?.();
            },
            willChange: "transform, opacity",
            force3D: true,
          }
        );
      }, containerRef);

      return () => {
        ctx.revert();
      };
    },
    {
      dependencies: [
        text,
        delay,
        duration,
        ease,
        splitType,
        JSON.stringify(from),
        JSON.stringify(to),
        threshold,
        rootMargin,
        onLetterAnimationComplete,
      ],
      scope: containerRef,
    }
  );

  const style: React.CSSProperties = {
    textAlign,
    wordWrap: "break-word",
    willChange: "transform, opacity",
  };
  const classes = `split-parent overflow-hidden inline-block  ${className}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Tag = tag as any;

  return (
    <Tag
      ref={containerRef as React.Ref<HTMLElement>}
      style={style}
      className={classes}
    >
      {items.map((ch, i) => (
        <span
          key={i}
          ref={(el) => {
            if (el) charsRef.current[i] = el;
          }}
          className={
            splitType === "words"
              ? "split-word inline-block"
              : "split-char inline-block"
          }
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </Tag>
  );
};

export default SplitText;

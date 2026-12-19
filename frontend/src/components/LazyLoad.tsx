import React, { useState, useRef, useEffect, type ReactNode } from "react";

interface LazyLoadProps {
  children: ReactNode;
  placeholder?: React.ReactElement;
  offset?: number;
}

const LazyLoad: React.FC<LazyLoadProps> = ({
  children,
  placeholder,
  offset = 100,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: `${offset}px`,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [offset]);

  return (
    <div ref={ref} style={{ minHeight: "20px", minWidth: "20px" }}>
      {isVisible ? children : placeholder || <div />}
    </div>
  );
};

export default LazyLoad;

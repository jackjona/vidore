import React, { useRef } from "react";

const Slider = ({ children, type, location }) => {
  const sliderRef = useRef(null);

  const slideLeft = () => {
    sliderRef.current?.scrollBy({ left: -500, behavior: "smooth" });
  };

  const slideRight = () => {
    sliderRef.current?.scrollBy({ left: 500, behavior: "smooth" });
  };

  return (
    <div className="relative flex items-center bg-black mt-8 px-4 sm:px-6">
      <button
        type="button"
        className="shrink-0 bg-white/10 hover:bg-white/20 rounded-l-2xl hover:rounded-l-[1.8rem] hover:scale-[1.01] transition-all duration-300 ease-in-out md:px-2 h-[260px] md:h-[380px]"
        aria-label={`Scroll ${type} left`}
        onClick={slideLeft}
      >
        <div className="flex mx-3 items-center h-full">
          <div className="w-10 h-10 text-white">
            <img
              src="/left-chevron.svg"
              alt="left slide indicator"
              width="40"
              height="40"
            />
          </div>
        </div>
      </button>
      <div
        ref={sliderRef}
        id={type}
        tabIndex={0}
        className="flex z-0 gap-6 overflow-y-hidden overflow-x-scroll scroll-smooth no-scrollbar pl-14 pr-2"
      >
        {children}
      </div>
      <button
        type="button"
        className="shrink-0 bg-white/10 hover:bg-white/20 rounded-r-2xl hover:rounded-r-[1.8rem] transition-all duration-300 ease-in-out md:px-2 h-[260px] md:h-[380px]"
        aria-label={`Scroll ${type} right`}
        onClick={slideRight}
      >
        <div className="flex mx-3 items-center h-full">
          <div className="w-10 h-10 text-white">
            <img
              src="/right-chevron.svg"
              alt="right slide indicator"
              width="40"
              height="40"
            />
          </div>
        </div>
      </button>
    </div>
  );
};

export default Slider;

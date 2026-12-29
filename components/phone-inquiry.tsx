"use client";

import { useState } from "react";

const PHONE_PARTS = ["010", "4934", "3828"] as const;

function phoneDigits(): string {
  return PHONE_PARTS.join("");
}

function phoneDisplay(): string {
  return PHONE_PARTS.join("-");
}

function isDesktopPointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

export function PhoneInquiry() {
  const [revealedNumber, setRevealedNumber] = useState<string | null>(null);

  function handleClick() {
    window.location.href = `tel:${phoneDigits()}`;
    if (isDesktopPointer()) {
      setRevealedNumber(phoneDisplay());
    }
  }

  return (
    <div className="phone-inquiry">
      <button type="button" className="btn btn-line" onClick={handleClick}>
        전화 문의
      </button>
      {revealedNumber ? (
        <span className="phone-revealed" aria-live="polite">
          {revealedNumber}
        </span>
      ) : null}
    </div>
  );
}

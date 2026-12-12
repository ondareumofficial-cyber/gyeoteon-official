import { describe, expect, it } from "vitest";
import { findSensitiveData, passesLuhn } from "./sensitive";

const SYNTHETIC_RRN = "900101-1000006";

describe("findSensitiveData", () => {
  it("flags a checksum-shaped resident registration number with a hyphen", () => {
    const found = findSensitiveData(`제 번호는 ${SYNTHETIC_RRN} 입니다`);
    expect(found?.kind).toBe("rrn");
    expect(found?.message).toContain("주민등록번호");
    expect(found?.message).toContain("지워 주세요");
  });

  it("flags a resident registration number without a hyphen", () => {
    expect(findSensitiveData("9001011000006")?.kind).toBe("rrn");
  });

  it("flags fullwidth resident registration digits", () => {
    expect(findSensitiveData("９００１０１－１０００００６")?.kind).toBe("rrn");
  });

  it("does not treat an invalid birth-date run as a resident number", () => {
    const found = findSensitiveData("9013321234567");
    expect(found?.kind).not.toBe("rrn");
    expect(found?.kind).toBe("account");
  });

  it("allows Korean phone numbers", () => {
    expect(findSensitiveData("010-1234-5678")).toBeNull();
    expect(findSensitiveData("01012345678")).toBeNull();
    expect(findSensitiveData("02-1234-5678")).toBeNull();
    expect(findSensitiveData("연락처는 010-1234-5678 입니다")).toBeNull();
  });

  it("flags a bank account written with hyphens even beside a phone number", () => {
    const found = findSensitiveData("연락처 010-1234-5678, 계좌 110-123-456789");
    expect(found?.kind).toBe("account");
    expect(found?.message).toContain("계좌번호");
  });

  it("flags a continuous account number", () => {
    expect(findSensitiveData("110123456789")?.kind).toBe("account");
  });

  it("flags a Visa test card number", () => {
    expect(passesLuhn("4111111111111111")).toBe(true);
    const found = findSensitiveData("카드 4111 1111 1111 1111");
    expect(found?.kind).toBe("card");
    expect(found?.message).toContain("카드번호");
  });

  it("flags a labeled password and a credential-shaped token", () => {
    const labeled = findSensitiveData("가족 비밀번호는 abc123!@ 입니다");
    expect(labeled?.kind).toBe("password");
    expect(labeled?.message).toContain("비밀번호");
    expect(findSensitiveData("P@ssw0rd")?.kind).toBe("password");
    expect(findSensitiveData("비밀번호는 1234")?.kind).toBe("password");
  });

  it("leaves ordinary checklist notes alone", () => {
    expect(
      findSensitiveData("국민은행\n삼성생명\n등기 서류는 안방 서랍 오른쪽"),
    ).toBeNull();
    expect(findSensitiveData("넷플릭스 월 구독, 신문")).toBeNull();
    expect(findSensitiveData("월 50,000원")).toBeNull();
    expect(findSensitiveData("GalaxyS24는 서랍에 있습니다")).toBeNull();
    expect(findSensitiveData("암호화된 파일은 서랍에 있습니다")).toBeNull();
    expect(findSensitiveData("user123@gmail.com")).toBeNull();
    expect(findSensitiveData("")).toBeNull();
  });
});

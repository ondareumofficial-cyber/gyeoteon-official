import { describe, expect, it } from "vitest";
import {
  CHECKLIST_STORAGE_KEY,
  clearChecklist,
  LEGACY_CHECKLIST_STORAGE_KEY,
  readChecklist,
  writeChecklist,
} from "./checklist";
import {
  BRAND_ENGLISH,
  BRAND_NAME,
  OFFICIAL_EMAIL,
  officialMailHref,
  ORGANIZE_ITEMS,
  SLOGAN,
} from "./constants";
import { createMemoryStorage } from "./storage";

describe("checklist storage", () => {
  it("drops a resident registration number that was written into local storage", () => {
    const storage = createMemoryStorage();
    writeChecklist(storage, {
      finance: "900101-1000006",
      subscriptions: "신문",
      digital: "안방 서랍",
      petName: "",
      petSpecies: "",
      petCarePerson: "",
      vetClinic: "",
      message: "편히 보내 주세요",
    });

    const loaded = readChecklist(storage);
    expect(loaded.finance).toBe("");
    expect(loaded.subscriptions).toBe("신문");
    expect(readChecklist(storage).finance).toBe("");
  });

  it("migrates an older location note into the digital field and keeps pet fields empty", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      LEGACY_CHECKLIST_STORAGE_KEY,
      JSON.stringify({
        finance: "국민은행",
        subscriptions: "신문",
        locations: "휴대폰은 서랍",
        message: "조용히",
      }),
    );

    const loaded = readChecklist(storage);
    expect(loaded.digital).toBe("휴대폰은 서랍");
    expect(loaded.finance).toBe("국민은행");
    expect(loaded.message).toBe("조용히");
    expect(loaded.petName).toBe("");
    expect(loaded.petSpecies).toBe("");
    expect(loaded.petCarePerson).toBe("");
    expect(loaded.vetClinic).toBe("");
    expect(storage.getItem(CHECKLIST_STORAGE_KEY)).toContain("휴대폰은 서랍");
  });

  it("clears the current draft and any older copy", () => {
    const storage = createMemoryStorage();
    storage.setItem(LEGACY_CHECKLIST_STORAGE_KEY, "{}");
    writeChecklist(storage, {
      finance: "국민은행",
      subscriptions: "",
      digital: "",
      petName: "나비",
      petSpecies: "고양이",
      petCarePerson: "동생",
      vetClinic: "동네 동물병원",
      message: "",
    });

    clearChecklist(storage);
    expect(storage.getItem(CHECKLIST_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(LEGACY_CHECKLIST_STORAGE_KEY)).toBeNull();
    expect(readChecklist(storage).petName).toBe("");
  });
});

describe("organize copy", () => {
  it("lists the four records a family can prepare", () => {
    expect(ORGANIZE_ITEMS.map((item) => item.title)).toEqual([
      "금융·보험 위치",
      "정기구독·자동이체",
      "디지털·반려동물 인계",
      "가족에게 남기는 당부",
    ]);
  });
});

describe("official email", () => {
  it("points the footer mail link at the group address", () => {
    expect(OFFICIAL_EMAIL).toBe("ongyeot.official@gmail.com");
    expect(officialMailHref()).toBe("mailto:ongyeot.official@gmail.com");
  });
});

describe("brand name", () => {
  it("uses the archive name in user-facing constants", () => {
    expect(BRAND_NAME).toBe("온다름 아카이브");
    expect(BRAND_ENGLISH).toBe("ONDAREUM ARCHIVE");
    expect(BRAND_NAME).not.toContain("곁에온");
    expect(BRAND_ENGLISH).not.toContain("GYEOTEON");
  });
});

describe("brand line", () => {
  it("keeps the one-line definition exact", () => {
    expect(SLOGAN).toBe(
      "남겨진 가족이 당황하지 않도록, 생전의 중요 기록을 한 권으로 정리합니다.",
    );
  });
});

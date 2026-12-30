import {describe,expect,it} from "vitest";
import {facultyDestination,formatLocalizedNumber,topicCategoryLabel,type DashboardTopic} from "./dashboardNavigation";

describe("dashboard navigation and localization helpers",()=>{
  it("opens the chapter library only for the active biochemistry faculty",()=>{
    expect(facultyDestination("bio")).toBe("کتابخانه علمی");
    expect(facultyDestination("cell")).toBe("دانشکده‌ها");
    expect(facultyDestination("mol")).toBe("دانشکده‌ها");
    expect(facultyDestination("gen")).toBe("دانشکده‌ها");
    expect(facultyDestination("unknown")).toBe("دانشکده‌ها");
  });

  it("renders the selected language category without leaking Persian into English mode",()=>{
    const topic:DashboardTopic=["پایه","Foundations","پایه","Foundations"];
    expect(topicCategoryLabel(topic,"fa")).toBe("پایه");
    expect(topicCategoryLabel(topic,"en")).toBe("Foundations");
  });

  it("formats dashboard counts and ordered labels in the selected numeral system",()=>{
    expect(formatLocalizedNumber(28,"fa")).toBe("۲۸");
    expect(formatLocalizedNumber(28,"en")).toBe("28");
    expect(formatLocalizedNumber(3,"fa",2)).toBe("۰۳");
    expect(formatLocalizedNumber(3,"en",2)).toBe("03");
  });
});

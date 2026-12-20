// Draws the iPhone widget faces to PNG files with sample data (CI only, on the macOS runner):
//   swiftc -parse-as-library App/RafiqShared/RafiqData.swift App/RafiqWidgets/WidgetViews.swift widget-shots.swift -o shots
import SwiftUI
import AppKit

@main
struct Shots {
    @MainActor static func save<V: View>(_ v: V, _ w: CGFloat, _ h: CGFloat, dark: Bool, _ name: String) {
        let face = v
            .padding(16)
            .frame(width: w, height: h)
            .background(RoundedRectangle(cornerRadius: 22).fill(dark ? AnyShapeStyle(RW.dark) : AnyShapeStyle(RW.light)))
            .clipShape(RoundedRectangle(cornerRadius: 22))
            .padding(10)
            .background(Color(white: 0.85))
            .environment(\.layoutDirection, .rightToLeft)
            .environment(\.locale, RafiqStore.ar)
        let r = ImageRenderer(content: face)
        r.scale = 2
        guard let cg = r.cgImage else { print("no image for \(name)"); return }
        let rep = NSBitmapImageRep(cgImage: cg)
        try? rep.representation(using: .png, properties: [:])?.write(to: URL(fileURLWithPath: "shots/\(name).png"))
        print("saved \(name)")
    }

    @MainActor static func main() {
        try? FileManager.default.createDirectory(atPath: "shots", withIntermediateDirectories: true)
        let json = (try? String(contentsOfFile: "widget-sample.json", encoding: .utf8)) ?? ""
        let p = try? JSONDecoder().decode(RafiqPayload.self, from: Data(json.utf8))
        let all = RafiqStore.allTimes(p)
        guard let dhuhr = all.first(where: { $0.key == "dhuhr" }), let fajr = all.first(where: { $0.key == "fajr" }) else { print("bad sample"); return }
        let beforeDhuhr = dhuhr.at.addingTimeInterval(-5000)
        let next = all.first { $0.key != "sunrise" && $0.at > beforeDhuhr }
        save(NextPrayerFace(now: beforeDhuhr, next: next, iqamaOf: nil, city: p?.city ?? "", compact: true), 170, 170, dark: true, "w1-next-small")
        save(NextPrayerFace(now: beforeDhuhr, next: next, iqamaOf: nil, city: p?.city ?? "", compact: false), 364, 170, dark: true, "w2-next-medium")
        let afterAdhan = dhuhr.at.addingTimeInterval(300)
        let after = all.first { $0.key != "sunrise" && $0.at > afterAdhan }
        save(NextPrayerFace(now: afterAdhan, next: after, iqamaOf: dhuhr, city: p?.city ?? "", compact: false), 364, 170, dark: true, "w3-iqama")
        save(TimesFace(day: RafiqStore.day(p, of: beforeDhuhr), next: next, city: p?.city ?? "", date: RW.hijri(beforeDhuhr)), 364, 170, dark: true, "w4-times")
        let morning = fajr.at.addingTimeInterval(3600)
        for (name, at, w, h) in [("w5-dhikr-medium", morning, 364.0, 170.0), ("w6-dhikr-small", dhuhr.at.addingTimeInterval(3600), 170.0, 170.0), ("w7-dhikr-large", morning, 364.0, 382.0)] {
            let set = DhikrPick.set(p, at: at), list = DhikrPick.list(p, set)
            let i = name.contains("large") ? 4 : 1
            let x = list[i % list.count]
            save(DhikrFace(title: DhikrPick.title(set), text: x.t, meta: x.s ?? "", count: x.c,
                           pos: RafiqStore.digits("\(i % list.count + 1)/\(list.count)"), small: w < 200) { NextLabel() },
                 CGFloat(w), CGFloat(h), dark: false, name)
        }
        save(WirdFace(wird: p?.wird, small: false), 364, 170, dark: false, "w8-wird")
        save(WirdFace(wird: p?.wird, small: true), 170, 170, dark: false, "w9-wird-small")
        save(TasbihFace(step: 1, n: 12, total: 45) { ResetLabel() }, 170, 170, dark: true, "w10-tasbih")
    }
}

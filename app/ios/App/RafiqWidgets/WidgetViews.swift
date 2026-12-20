import SwiftUI

/// The widget faces as plain SwiftUI views (no WidgetKit here), so CI can also draw them to images.
enum RW {
    static let emerald900 = Color(red: 0.039, green: 0.239, blue: 0.188)
    static let emerald700 = Color(red: 0.059, green: 0.384, blue: 0.314)
    static let gold400 = Color(red: 0.851, green: 0.733, blue: 0.471)
    static let gold300 = Color(red: 0.910, green: 0.827, blue: 0.624)
    static let gold700 = Color(red: 0.541, green: 0.416, blue: 0.165)
    static let goldInk = Color(red: 0.165, green: 0.129, blue: 0.031)
    static let ivory = Color(red: 0.984, green: 0.965, blue: 0.910)
    static let ivory50 = Color(red: 1.0, green: 0.992, blue: 0.969)
    static let mint = Color(red: 0.788, green: 0.863, blue: 0.824)
    static let ink = Color(red: 0.078, green: 0.125, blue: 0.106)
    static let muted = Color(red: 0.365, green: 0.416, blue: 0.384)
    static let good = Color(red: 0.122, green: 0.541, blue: 0.298)

    static var dark: LinearGradient {
        LinearGradient(colors: [emerald900, emerald700], startPoint: .topLeading, endPoint: .bottomTrailing)
    }
    static var light: Color { ivory50 }

    /// After-prayer tasbih (Muslim 597): 33 + 33 + 33, then the tahlil once to complete a hundred.
    static let tasbih = ["سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "اللَّهُ أَكْبَرُ",
                         "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ"]
    static let tasbihN = [33, 33, 33, 1]

    static func hijri(_ d: Date) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .islamicUmmAlQura)
        f.locale = Locale(identifier: "ar@calendar=islamic-umalqura")
        f.dateFormat = "EEEE d MMMM"
        return RafiqStore.digits(f.string(from: d))
    }
}

struct NextPrayerFace: View {
    var now: Date
    var next: PrayerTime?
    var iqamaOf: PrayerTime?      // adhan called, iqama still ahead
    var city: String
    var compact: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: compact ? 2 : 4) {
            HStack {
                Text(iqamaOf != nil ? "حان وقت الصلاة" : "الصلاة القادمة")
                    .font(.system(size: 12, weight: .bold)).foregroundStyle(RW.gold400)
                Spacer(minLength: 4)
                if !compact { Text(city).font(.system(size: 11)).foregroundStyle(RW.mint).lineLimit(1) }
            }
            if let q = iqamaOf, let iq = q.iqama {
                Text("إقامة " + q.name).font(.system(size: compact ? 20 : 24, weight: .bold)).foregroundStyle(RW.ivory).lineLimit(1).minimumScaleFactor(0.6)
                Text(RafiqStore.hm(iq)).font(.system(size: compact ? 18 : 20, weight: .semibold)).foregroundStyle(RW.ivory)
                countdown(to: iq)
                if let n = next, !compact { Text("ثم " + n.name + " " + RafiqStore.hm(n.at)).font(.system(size: 12)).foregroundStyle(RW.mint) }
            } else if let n = next {
                HStack(alignment: .firstTextBaseline) {
                    Text(n.name).font(.system(size: compact ? 22 : 26, weight: .bold)).foregroundStyle(RW.ivory).lineLimit(1).minimumScaleFactor(0.6)
                    if !compact { Spacer(); Text(RafiqStore.hm(n.at)).font(.system(size: 24, weight: .bold)).foregroundStyle(RW.ivory) }
                }
                if compact { Text(RafiqStore.hm(n.at)).font(.system(size: 18, weight: .semibold)).foregroundStyle(RW.ivory) }
                countdown(to: n.at)
                if let iq = n.iqama {
                    Text("الإقامة " + RafiqStore.hm(iq)).font(.system(size: 12)).foregroundStyle(RW.mint)
                } else if n.key == "dhuhr" && n.name == "الجمعة" {
                    Text("صلاة الجمعة").font(.system(size: 12)).foregroundStyle(RW.mint)
                }
            } else {
                Text("افتح رفيق").font(.system(size: 20, weight: .bold)).foregroundStyle(RW.ivory)
                Text("لتظهر أوقات مدينتك").font(.system(size: 12)).foregroundStyle(RW.mint)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }

    func countdown(to d: Date) -> some View {
        HStack(spacing: 4) {
            Text("بعد").font(.system(size: 13)).foregroundStyle(RW.mint)
            Text(d, style: .timer).font(.system(size: 16, weight: .bold).monospacedDigit()).foregroundStyle(RW.gold300)
                .environment(\.layoutDirection, .leftToRight)   // keep h:mm:ss in order inside the Arabic layout
        }
    }
}

struct TimesFace: View {
    var day: [PrayerTime]
    var next: PrayerTime?
    var city: String
    var date: String

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Text(city.isEmpty ? "مواقيت الصلاة" : city).font(.system(size: 13, weight: .bold)).foregroundStyle(RW.gold400).lineLimit(1)
                Spacer(minLength: 4)
                Text(date).font(.system(size: 12)).foregroundStyle(RW.mint).lineLimit(1).minimumScaleFactor(0.7)
            }
            HStack(spacing: 4) {
                ForEach(RafiqStore.keys, id: \.self) { k in
                    let t = day.first { $0.key == k }
                    let on = t != nil && next != nil && t!.at == next!.at
                    VStack(spacing: 3) {
                        Text(t?.name ?? (RafiqStore.names[k] ?? k)).font(.system(size: 11)).lineLimit(1).minimumScaleFactor(0.7)
                            .foregroundStyle(on ? RW.goldInk : RW.mint)
                        Text(t.map { RafiqStore.hm($0.at) } ?? "--:--").font(.system(size: 14, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
                            .foregroundStyle(on ? RW.goldInk : RW.ivory)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(RoundedRectangle(cornerRadius: 12).fill(on ? RW.gold400 : Color.white.opacity(0.1)))
                }
            }
        }
    }
}

struct DhikrFace<NextButton: View>: View {
    var title: String
    var text: String
    var meta: String
    var count: Int
    var pos: String
    var small: Bool
    @ViewBuilder var nextButton: () -> NextButton

    var body: some View {
        VStack(spacing: 4) {
            HStack {
                Text(title).font(.system(size: 13, weight: .bold)).foregroundStyle(RW.gold700)
                Spacer()
                Text(pos).font(.system(size: 11)).foregroundStyle(RW.muted)
            }
            Text(text)
                .font(.system(size: small ? 15 : 18, weight: .bold))
                .foregroundStyle(RW.emerald900)
                .multilineTextAlignment(.center)
                .lineSpacing(3)
                .minimumScaleFactor(0.5)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            if !small && !meta.isEmpty {
                Text(meta).font(.system(size: 11)).foregroundStyle(RW.muted).lineLimit(1)
            }
            HStack {
                Text(count > 1 ? RafiqStore.num(count) + " مرات" : "مرة").font(.system(size: 12, weight: .bold)).foregroundStyle(RW.emerald700)
                Spacer()
                nextButton()
            }
        }
    }
}

struct NextLabel: View {
    var body: some View {
        Text("التالي").font(.system(size: 12, weight: .bold)).foregroundStyle(RW.goldInk)
            .padding(.horizontal, 12).padding(.vertical, 4)
            .background(Capsule().fill(Color(red: 0.965, green: 0.933, blue: 0.851)))
            .overlay(Capsule().stroke(RW.gold400, lineWidth: 1))
    }
}

struct WirdFace: View {
    var wird: RafiqPayload.Wird?
    var small: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            if let w = wird {
                HStack {
                    Text("ورد اليوم" + (small ? "" : " · " + (w.sur ?? ""))).font(.system(size: 13, weight: .bold)).foregroundStyle(RW.gold700).lineLimit(1)
                    Spacer(minLength: 4)
                    Text("اليوم " + RafiqStore.num(w.day ?? 0) + " من " + RafiqStore.num(w.of ?? 0)).font(.system(size: 11)).foregroundStyle(RW.muted).lineLimit(1)
                }
                Text(w.title ?? "").font(.system(size: small ? 15 : 17, weight: .bold)).foregroundStyle(RW.emerald900).lineLimit(small ? 2 : 1).minimumScaleFactor(0.7)
                Text(w.label ?? "").font(.system(size: 12)).foregroundStyle(RW.muted).lineLimit(1)
                if !small, let f = w.vs?.first, f.count > 1 {
                    Text(f[1] + " ﴿" + RafiqStore.digits(f[0]) + "﴾")
                        .font(.system(size: 17))
                        .foregroundStyle(RW.ink)
                        .multilineTextAlignment(.center)
                        .lineSpacing(3)
                        .minimumScaleFactor(0.6)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    Spacer(minLength: 0)
                }
                HStack {
                    Spacer()
                    Text((w.done ?? false) ? "تمّ ✓" : "ابدأ الحفظ").font(.system(size: 12, weight: .bold)).foregroundStyle(.white)
                        .padding(.horizontal, 12).padding(.vertical, 4)
                        .background(Capsule().fill((w.done ?? false) ? RW.good : RW.emerald700))
                }
            } else {
                Text("ورد اليوم").font(.system(size: 13, weight: .bold)).foregroundStyle(RW.gold700)
                Spacer()
                Text("افتح رفيق واختر خطة الحفظ").font(.system(size: 15, weight: .bold)).foregroundStyle(RW.emerald900)
                Spacer()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

struct TasbihFace<Reset: View>: View {
    var step: Int
    var n: Int
    var total: Int
    /// wraps the counter part (in the widget: a button that counts one more)
    var tap: (AnyView) -> AnyView = { $0 }
    @ViewBuilder var reset: () -> Reset

    var body: some View {
        VStack(spacing: 3) {
            HStack {
                Text("تسبيح دبر الصلاة").font(.system(size: 12, weight: .bold)).foregroundStyle(RW.gold400).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 2)
                reset()
            }
            tap(AnyView(
                VStack(spacing: 3) {
                    Text(RafiqStore.num(n)).font(.system(size: 40, weight: .bold)).foregroundStyle(RW.ivory)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    Text(RW.tasbih[step % RW.tasbih.count]).font(.system(size: 14, weight: .bold)).foregroundStyle(RW.gold300)
                        .multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.6)
                    Text("من " + RafiqStore.num(RW.tasbihN[step % RW.tasbihN.count])).font(.system(size: 11)).foregroundStyle(RW.mint)
                    GeometryReader { g in
                        ZStack(alignment: .leading) {   // leading = right side in the Arabic layout
                            Capsule().fill(Color.white.opacity(0.15))
                            Capsule().fill(RW.gold400).frame(width: g.size.width * CGFloat(min(total, 100)) / 100)
                        }
                    }
                    .frame(height: 6)
                    Text(total >= 100 ? "تمّت المئة ✓" : "المجموع " + RafiqStore.num(total) + " / ١٠٠").font(.system(size: 10)).foregroundStyle(RW.mint)
                }
                .contentShape(Rectangle())
            ))
        }
    }
}

struct ResetLabel: View {
    var body: some View {
        Text("↺").font(.system(size: 13, weight: .bold)).foregroundStyle(RW.ivory)
            .padding(.horizontal, 8).padding(.vertical, 2)
            .background(Capsule().fill(Color.white.opacity(0.15)))
    }
}

/// Picks what the dhikr widget shows: morning adhkar from fajr to dhuhr, evening from asr to isha,
/// otherwise short general adhkar; a new one every half hour, «التالي» moves on at once.
enum DhikrPick {
    static func set(_ p: RafiqPayload?, at now: Date) -> String {
        let day = RafiqStore.day(p, of: now)
        func t(_ k: String) -> Date? { day.first { $0.key == k }?.at }
        if let f = t("fajr"), let d = t("dhuhr"), now >= f && now < d { return "m" }
        if let a = t("asr"), let i = t("isha"), now >= a && now < i { return "e" }
        return "g"
    }

    static func list(_ p: RafiqPayload?, _ set: String) -> [RafiqPayload.Dhikr] {
        let src: [RafiqPayload.Dhikr]? = set == "m" ? p?.adk?.m : set == "e" ? p?.adk?.e : p?.dh
        let out = (src ?? []).filter { !$0.t.isEmpty && $0.t.count <= 420 }
        if out.isEmpty && set != "g" { return list(p, "g") }
        return out
    }

    static func title(_ set: String) -> String { set == "m" ? "أذكار الصباح" : set == "e" ? "أذكار المساء" : "ذكر" }
}

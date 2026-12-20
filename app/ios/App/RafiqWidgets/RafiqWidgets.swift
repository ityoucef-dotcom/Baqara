import SwiftUI
import WidgetKit
import AppIntents

// Home-screen and Lock Screen widgets for the iPhone. The app stores its data in the shared app group
// (RafiqWatch.sync in AppDelegate.swift); everything here reads that copy.

/// rafiq://prayer, rafiq://adhkar/m … (the app turns adhkar/m back into «adhkar:m»)
private func link(_ tab: String) -> URL { URL(string: "rafiq://" + tab.replacingOccurrences(of: ":", with: "/")) ?? URL(string: "rafiq://home")! }

private extension View {
    func rafiqStyle() -> some View {
        self.environment(\.layoutDirection, .rightToLeft).environment(\.locale, RafiqStore.ar)
    }
}

// MARK: - Prayer

struct PrayerEntry: TimelineEntry {
    let date: Date
    let payload: RafiqPayload?
}

struct PrayerProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry { PrayerEntry(date: Date(), payload: nil) }
    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        completion(PrayerEntry(date: Date(), payload: RafiqStore.load()))
    }
    /// An entry now, at each adhan and at each iqama of the next day, so the text switches on time.
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let now = Date(), p = RafiqStore.load()
        var dates: [Date] = [now]
        for t in RafiqStore.allTimes(p) where t.at > now && t.at < now.addingTimeInterval(26 * 3600) {
            dates.append(t.at.addingTimeInterval(1))
            if let q = t.iqama { dates.append(q.addingTimeInterval(1)) }
        }
        let cal = Calendar.current
        if let midnight = cal.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0, second: 5), matchingPolicy: .nextTime) { dates.append(midnight) }
        dates = Array(Set(dates)).sorted()
        let entries = dates.map { PrayerEntry(date: $0, payload: p) }
        completion(Timeline(entries: entries, policy: .after(dates.last!.addingTimeInterval(60))))
    }
}

private func nextAndIqama(_ p: RafiqPayload?, _ now: Date) -> (PrayerTime?, PrayerTime?) {
    let all = RafiqStore.allTimes(p)
    let next = all.first { $0.key != "sunrise" && $0.at > now }
    let iq = all.last { $0.key != "sunrise" && $0.at <= now && ($0.iqama ?? .distantPast) > now }
    return (next, iq)
}

struct NextPrayerView: View {
    @Environment(\.widgetFamily) var family
    let entry: PrayerEntry

    var body: some View {
        let (n, iq) = nextAndIqama(entry.payload, entry.date)
        Group {
            switch family {
            case .accessoryCircular:
                VStack(spacing: 0) {
                    Text((iq ?? n)?.name ?? "رفيق").font(.system(size: 11, weight: .semibold)).minimumScaleFactor(0.6)
                    Text((iq?.iqama ?? n?.at).map { RafiqStore.hm($0) } ?? "").font(.system(size: 14, weight: .bold)).minimumScaleFactor(0.6)
                }
                .containerBackground(for: .widget) { AccessoryWidgetBackground() }
            case .accessoryInline:
                Text(n.map { "\($0.name) \(RafiqStore.hm($0.at))" } ?? "رفيق")
                    .containerBackground(for: .widget) { Color.clear }
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    if let q = iq, let at = q.iqama {
                        Text("إقامة " + q.name).font(.headline).widgetAccentable()
                        Text(at, style: .timer).font(.caption.monospacedDigit()).environment(\.layoutDirection, .leftToRight)
                    } else if let n {
                        HStack { Text(n.name).font(.headline).widgetAccentable(); Spacer(); Text(RafiqStore.hm(n.at)).font(.headline) }
                        Text(n.at, style: .timer).font(.caption.monospacedDigit()).environment(\.layoutDirection, .leftToRight)
                        if let q = n.iqama { Text("الإقامة " + RafiqStore.hm(q)).font(.caption2) }
                    } else {
                        Text("افتح رفيق").font(.caption)
                    }
                }
                .containerBackground(for: .widget) { Color.clear }
            default:
                NextPrayerFace(now: entry.date, next: n, iqamaOf: iq, city: entry.payload?.city ?? "", compact: family == .systemSmall)
                    .containerBackground(for: .widget) { RW.dark }
            }
        }
        .widgetURL(link("prayer"))
        .rafiqStyle()
    }
}

struct NextPrayerWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqNextPrayerPhone", provider: PrayerProvider()) { NextPrayerView(entry: $0) }
            .configurationDisplayName("الصلاة القادمة")
            .description("الصلاة القادمة ووقتها وعدّ تنازلي لها، ووقت الإقامة.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

struct TimesView: View {
    let entry: PrayerEntry
    var body: some View {
        let p = entry.payload, now = entry.date
        var day = RafiqStore.day(p, of: now)
        var tomorrow = false
        if let last = day.last, last.at < now {
            day = RafiqStore.day(p, of: now.addingTimeInterval(86400)); tomorrow = true
        }
        let (n, _) = nextAndIqama(p, now)
        let date = p == nil ? "افتح رفيق لتظهر أوقات مدينتك" : (tomorrow ? "غداً، " : "") + RW.hijri(tomorrow ? now.addingTimeInterval(86400) : now)
        return TimesFace(day: day, next: n, city: p?.city ?? "", date: date)
            .containerBackground(for: .widget) { RW.dark }
            .widgetURL(link("prayer"))
            .rafiqStyle()
    }
}

struct PrayerTimesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqPrayerTimes", provider: PrayerProvider()) { TimesView(entry: $0) }
            .configurationDisplayName("مواقيت الصلاة")
            .description("مواقيت الصلوات الست لليوم مع التاريخ الهجري.")
            .supportedFamilies([.systemMedium])
    }
}

// MARK: - Dhikr

struct DhikrNextIntent: AppIntent {
    static var title: LocalizedStringResource = "الذكر التالي"
    func perform() async throws -> some IntentResult {
        let d = RafiqStore.defaults
        d.set(d.integer(forKey: "rafiq.dhOff") + 1, forKey: "rafiq.dhOff")
        return .result()
    }
}

struct DhikrEntry: TimelineEntry {
    let date: Date
    let payload: RafiqPayload?
    let offset: Int
}

struct DhikrProvider: TimelineProvider {
    func placeholder(in context: Context) -> DhikrEntry { DhikrEntry(date: Date(), payload: nil, offset: 0) }
    func getSnapshot(in context: Context, completion: @escaping (DhikrEntry) -> Void) {
        completion(DhikrEntry(date: Date(), payload: RafiqStore.load(), offset: RafiqStore.defaults.integer(forKey: "rafiq.dhOff")))
    }
    /// A new dhikr every half hour for the next twelve hours.
    func getTimeline(in context: Context, completion: @escaping (Timeline<DhikrEntry>) -> Void) {
        let now = Date(), p = RafiqStore.load(), off = RafiqStore.defaults.integer(forKey: "rafiq.dhOff")
        let slot = floor(now.timeIntervalSince1970 / 1800) * 1800
        var entries = [DhikrEntry(date: now, payload: p, offset: off)]
        for i in 1...24 { entries.append(DhikrEntry(date: Date(timeIntervalSince1970: slot + Double(i) * 1800 + 2), payload: p, offset: off)) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

struct DhikrView: View {
    @Environment(\.widgetFamily) var family
    let entry: DhikrEntry

    var body: some View {
        let set = DhikrPick.set(entry.payload, at: entry.date)
        let list = DhikrPick.list(entry.payload, set)
        let slot = Int(entry.date.timeIntervalSince1970 / 1800)
        let i = list.isEmpty ? 0 : (slot + entry.offset) % list.count
        let x = list.isEmpty ? nil : list[i]
        Group {
            if family == .accessoryRectangular {
                Text(x?.t ?? "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ").font(.system(size: 13, weight: .semibold)).minimumScaleFactor(0.5)
                    .containerBackground(for: .widget) { Color.clear }
            } else {
                DhikrFace(title: DhikrPick.title(set),
                          text: x?.t ?? "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
                          meta: x == nil ? "افتح رفيق لتظهر الأذكار" : ((x?.s ?? "").isEmpty ? (x?.n ?? "") : (x?.s ?? "")),
                          count: x?.c ?? 1,
                          pos: list.isEmpty ? "" : RafiqStore.digits("\(i + 1)/\(list.count)"),
                          small: family == .systemSmall) {
                    Button(intent: DhikrNextIntent()) { NextLabel() }.buttonStyle(.plain)
                }
                .containerBackground(for: .widget) { RW.light }
            }
        }
        .widgetURL(link(set == "g" ? "adhkar:t" : "adhkar:" + set))
        .rafiqStyle()
    }
}

struct DhikrWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqDhikr", provider: DhikrProvider()) { DhikrView(entry: $0) }
            .configurationDisplayName("ذكر")
            .description("ذكر يتجدد كل نصف ساعة: أذكار الصباح والمساء في وقتها.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}

// MARK: - Wird

struct WirdEntry: TimelineEntry {
    let date: Date
    let wird: RafiqPayload.Wird?
}

struct WirdProvider: TimelineProvider {
    func placeholder(in context: Context) -> WirdEntry { WirdEntry(date: Date(), wird: nil) }
    func getSnapshot(in context: Context, completion: @escaping (WirdEntry) -> Void) {
        completion(WirdEntry(date: Date(), wird: RafiqStore.load()?.wird))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<WirdEntry>) -> Void) {
        completion(Timeline(entries: [WirdEntry(date: Date(), wird: RafiqStore.load()?.wird)], policy: .after(Date().addingTimeInterval(3600))))
    }
}

struct WirdWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqWird", provider: WirdProvider()) { e in
            WirdView(entry: e)
        }
        .configurationDisplayName("ورد اليوم")
        .description("ورد الحفظ اليوم وأول آياته، وهل أنجزته.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct WirdView: View {
    @Environment(\.widgetFamily) var family
    let entry: WirdEntry
    var body: some View {
        WirdFace(wird: entry.wird, small: family == .systemSmall)
            .containerBackground(for: .widget) { RW.light }
            .widgetURL(link("hifz"))
            .rafiqStyle()
    }
}

// MARK: - Tasbih (interactive)

enum TasbihState {
    static var d: UserDefaults { RafiqStore.defaults }
    static func read() -> (Int, Int, Int) { (d.integer(forKey: "rafiq.tsStep"), d.integer(forKey: "rafiq.tsN"), d.integer(forKey: "rafiq.tsTotal")) }
    static func write(_ s: Int, _ n: Int, _ t: Int) { d.set(s, forKey: "rafiq.tsStep"); d.set(n, forKey: "rafiq.tsN"); d.set(t, forKey: "rafiq.tsTotal") }
}

struct TasbihTapIntent: AppIntent {
    static var title: LocalizedStringResource = "سبّح"
    func perform() async throws -> some IntentResult {
        var (step, n, total) = TasbihState.read()
        step = step % RW.tasbih.count
        if total >= 100 { step = 0; n = 0; total = 0 }          // a new round after the hundred
        n += 1; total += 1
        if n >= RW.tasbihN[step] && step < RW.tasbih.count - 1 { step += 1; n = 0 }
        TasbihState.write(step, n, total)
        return .result()
    }
}

struct TasbihResetIntent: AppIntent {
    static var title: LocalizedStringResource = "ابدأ التسبيح من جديد"
    func perform() async throws -> some IntentResult {
        TasbihState.write(0, 0, 0)
        return .result()
    }
}

struct TasbihEntry: TimelineEntry {
    let date: Date
    let step: Int, n: Int, total: Int
}

struct TasbihProvider: TimelineProvider {
    func placeholder(in context: Context) -> TasbihEntry { TasbihEntry(date: Date(), step: 0, n: 0, total: 0) }
    func getSnapshot(in context: Context, completion: @escaping (TasbihEntry) -> Void) { completion(now()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TasbihEntry>) -> Void) {
        completion(Timeline(entries: [now()], policy: .never))
    }
    private func now() -> TasbihEntry { let (s, n, t) = TasbihState.read(); return TasbihEntry(date: Date(), step: s, n: n, total: t) }
}

struct TasbihWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqTasbih", provider: TasbihProvider()) { e in
            TasbihFace(step: e.step, n: e.n, total: e.total,
                       tap: { face in AnyView(Button(intent: TasbihTapIntent()) { face }.buttonStyle(.plain)) }) {
                Button(intent: TasbihResetIntent()) { ResetLabel() }.buttonStyle(.plain)
            }
            .containerBackground(for: .widget) { RW.dark }
            .rafiqStyle()
        }
        .configurationDisplayName("السبحة")
        .description("سبحة تعدّ بلمسة: تسبيح دبر الصلاة حتى المئة.")
        .supportedFamilies([.systemSmall])
    }
}

@main
struct RafiqWidgetsBundle: WidgetBundle {
    var body: some Widget {
        NextPrayerWidget()
        PrayerTimesWidget()
        DhikrWidget()
        WirdWidget()
        TasbihWidget()
    }
}

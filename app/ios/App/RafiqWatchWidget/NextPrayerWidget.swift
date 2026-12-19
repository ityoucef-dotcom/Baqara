import SwiftUI
import WidgetKit

struct PrayerEntry: TimelineEntry {
    let date: Date
    let next: PrayerTime?
}

struct PrayerProvider: TimelineProvider {
    func placeholder(in context: Context) -> PrayerEntry {
        PrayerEntry(date: Date(), next: PrayerTime(key: "dhuhr", at: Date().addingTimeInterval(3600), iqama: nil))
    }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) {
        let p = RafiqStore.load()
        completion(PrayerEntry(date: Date(), next: RafiqStore.upcoming(p).first ?? placeholder(in: context).next))
    }

    /// One entry now and one right after each prayer of the coming day, each showing the prayer after it.
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        let now = Date()
        let list = RafiqStore.upcoming(RafiqStore.load(), from: now)
        var entries = [PrayerEntry(date: now, next: list.first)]
        for (i, t) in list.prefix(6).enumerated() {
            entries.append(PrayerEntry(date: t.at.addingTimeInterval(1), next: i + 1 < list.count ? list[i + 1] : nil))
        }
        let refresh = list.dropFirst(5).first?.at ?? now.addingTimeInterval(6 * 3600)
        completion(Timeline(entries: entries, policy: .after(refresh)))
    }
}

struct PrayerWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: PrayerEntry

    var body: some View {
        Group {
            if let n = entry.next {
                switch family {
                case .accessoryCircular:
                    VStack(spacing: 0) {
                        Text(n.name).font(.system(size: 11, weight: .semibold)).minimumScaleFactor(0.6)
                        Text(RafiqStore.hm(n.at)).font(.system(size: 14, weight: .bold, design: .rounded)).minimumScaleFactor(0.6)
                    }
                case .accessoryInline:
                    Text("\(n.name) \(RafiqStore.hm(n.at))")
                case .accessoryCorner:
                    Text(RafiqStore.hm(n.at))
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .widgetLabel { Text(n.name) }
                default:
                    VStack(alignment: .leading, spacing: 1) {
                        HStack {
                            Text(n.name).font(.headline).widgetAccentable()
                            Spacer()
                            Text(RafiqStore.hm(n.at)).font(.headline.monospacedDigit())
                        }
                        Text(n.at, style: .relative).font(.caption)
                        if let iq = n.iqama {
                            Text("الإقامة " + RafiqStore.hm(iq)).font(.caption2).foregroundStyle(.secondary)
                        }
                    }
                }
            } else {
                Text("افتح رفيق").font(.caption)
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
        .environment(\.locale, RafiqStore.ar)
        .containerBackground(for: .widget) { Color.clear }
    }
}

@main
struct NextPrayerWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RafiqNextPrayer", provider: PrayerProvider()) { entry in
            PrayerWidgetView(entry: entry)
        }
        .configurationDisplayName("الصلاة القادمة")
        .description("اسم الصلاة القادمة ووقتها من رفيق.")
        .supportedFamilies([.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
    }
}

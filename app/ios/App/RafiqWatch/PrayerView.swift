import SwiftUI

struct PrayerView: View {
    @EnvironmentObject var model: WatchModel

    var body: some View {
        TimelineView(.periodic(from: .now, by: 30)) { ctx in
            let now = ctx.date
            let next = RafiqStore.upcoming(model.data, from: now).first
            let today = RafiqStore.day(model.data, of: now)
            if model.data == nil || next == nil {
                NeedPhone()
            } else if let next {
                ScrollView {
                    VStack(spacing: 4) {
                        Text("الصلاة القادمة")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                        Text(next.name)
                            .font(.title3.bold())
                            .foregroundStyle(Theme.gold)
                        Text(RafiqStore.hm(next.at))
                            .font(.system(size: 34, weight: .semibold, design: .rounded))
                        Text(next.at, style: .timer)
                            .font(.footnote.monospacedDigit())
                            .foregroundStyle(.secondary)
                        if let iq = next.iqama {
                            Label("الإقامة " + RafiqStore.hm(iq), systemImage: "person.3")
                                .font(.footnote)
                                .foregroundStyle(Theme.emerald)
                        }
                        Divider().padding(.vertical, 4)
                        ForEach(today) { t in
                            HStack {
                                Text(t.name)
                                Spacer()
                                Text(RafiqStore.hm(t.at)).monospacedDigit()
                            }
                            .font(.footnote)
                            .foregroundStyle(t.id == next.id ? Theme.gold : (t.at < now ? .secondary : .primary))
                        }
                        if let city = model.data?.city, !city.isEmpty {
                            Text(city)
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                                .padding(.top, 4)
                        }
                    }
                    .frame(maxWidth: .infinity)
                }
            }
        }
        .navigationTitle("المواقيت")
    }
}

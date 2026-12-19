import SwiftUI
import WatchKit

struct AdhkarMenu: View {
    @EnvironmentObject var model: WatchModel

    var body: some View {
        NavigationStack {
            if let a = model.data?.adk, (a.m?.isEmpty == false || a.e?.isEmpty == false) {
                List {
                    NavigationLink {
                        AdhkarList(kind: "m", title: "أذكار الصباح", items: a.m ?? [])
                    } label: {
                        Label("أذكار الصباح", systemImage: "sun.max.fill")
                    }
                    NavigationLink {
                        AdhkarList(kind: "e", title: "أذكار المساء", items: a.e ?? [])
                    } label: {
                        Label("أذكار المساء", systemImage: "moon.stars.fill")
                    }
                }
                .navigationTitle("الأذكار")
            } else {
                NeedPhone()
            }
        }
    }
}

/// Tap a card to count it; the counts reset each day.
struct AdhkarList: View {
    let kind: String
    let title: String
    let items: [RafiqPayload.Dhikr]
    @AppStorage("adhkar.counts") private var stored = ""

    private var dayKey: String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        return kind + f.string(from: Date())
    }

    private var counts: [String: [Int]] {
        (try? JSONDecoder().decode([String: [Int]].self, from: Data(stored.utf8))) ?? [:]
    }

    private func count(_ i: Int) -> Int {
        let c = counts[dayKey] ?? []
        return i < c.count ? c[i] : 0
    }

    private func bump(_ i: Int) {
        var all = counts.filter { $0.key == dayKey }
        var c = all[dayKey] ?? Array(repeating: 0, count: items.count)
        if c.count < items.count { c += Array(repeating: 0, count: items.count - c.count) }
        guard c[i] < items[i].c else { return }
        c[i] += 1
        all[dayKey] = c
        if let d = try? JSONEncoder().encode(all) { stored = String(decoding: d, as: UTF8.self) }
        WKInterfaceDevice.current().play(c[i] == items[i].c ? .success : .click)
    }

    var body: some View {
        let done = items.indices.filter { count($0) >= items[$0].c }.count
        ScrollView {
            VStack(spacing: 8) {
                Text("\(RafiqStore.num(done)) من \(RafiqStore.num(items.count))")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                ForEach(Array(items.enumerated()), id: \.offset) { i, x in
                    let n = count(i), finished = n >= x.c
                    Button { bump(i) } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            if let name = x.n, !name.isEmpty {
                                Text(name).font(.caption.bold()).foregroundStyle(Theme.gold)
                            }
                            Text(x.t)
                                .font(.footnote)
                                .multilineTextAlignment(.leading)
                                .fixedSize(horizontal: false, vertical: true)
                            HStack {
                                if let s = x.s, !s.isEmpty {
                                    Text(s).font(.system(size: 10)).foregroundStyle(.secondary).lineLimit(2)
                                }
                                Spacer()
                                Text(finished ? "✓" : "\(RafiqStore.num(n))/\(RafiqStore.num(x.c))")
                                    .font(.caption.bold().monospacedDigit())
                                    .foregroundStyle(finished ? Theme.emerald : Theme.gold)
                            }
                        }
                        .padding(8)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(RoundedRectangle(cornerRadius: 12)
                            .fill(finished ? Theme.emerald.opacity(0.25) : Color.white.opacity(0.08)))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .navigationTitle(title)
    }
}

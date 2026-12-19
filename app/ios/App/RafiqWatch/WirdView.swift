import SwiftUI

struct WirdView: View {
    @EnvironmentObject var model: WatchModel

    var body: some View {
        if let w = model.data?.wird {
            ScrollView {
                VStack(alignment: .leading, spacing: 6) {
                    Text("ورد اليوم")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                    if let s = w.sur {
                        Text("سورة " + s)
                            .font(.headline)
                            .foregroundStyle(Theme.gold)
                    }
                    if let d = w.day, let of = w.of {
                        Text("اليوم \(RafiqStore.num(d)) من \(RafiqStore.num(of))")
                            .font(.footnote)
                    }
                    if let t = w.title { Text(t).font(.footnote) }
                    if let l = w.label { Text(l).font(.caption).foregroundStyle(.secondary) }
                    if w.done == true {
                        Label("أتممت ورد اليوم", systemImage: "checkmark.seal.fill")
                            .font(.footnote)
                            .foregroundStyle(Theme.emerald)
                    }
                    ForEach(Array((w.vs ?? []).enumerated()), id: \.offset) { _, v in
                        if v.count >= 2 {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(v[1])
                                    .font(.body)
                                    .multilineTextAlignment(.leading)
                                    .fixedSize(horizontal: false, vertical: true)
                                Text("الآية " + (Int(v[0]).map(RafiqStore.num) ?? v[0]))
                                    .font(.caption2)
                                    .foregroundStyle(Theme.gold)
                            }
                            .padding(6)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(RoundedRectangle(cornerRadius: 10).fill(Color.white.opacity(0.08)))
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 10)
            }
            .navigationTitle("الورد")
        } else {
            NeedPhone()
        }
    }
}

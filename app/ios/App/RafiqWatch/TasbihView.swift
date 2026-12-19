import SwiftUI
import WatchKit

struct TasbihView: View {
    static let phrases = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله", "اللهم صل على محمد"]
    @AppStorage("tasbih.count") private var count = 0
    @AppStorage("tasbih.phrase") private var phrase = 0
    @AppStorage("tasbih.target") private var target = 33
    @State private var crown = 0.0

    var body: some View {
        VStack(spacing: 4) {
            Button {
                phrase = (phrase + 1) % Self.phrases.count
                count = 0
                WKInterfaceDevice.current().play(.click)
            } label: {
                Text(Self.phrases[phrase % Self.phrases.count])
                    .font(.footnote.bold())
                    .foregroundStyle(Theme.gold)
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
            }
            .buttonStyle(.plain)

            Button(action: tap) {
                ZStack {
                    Circle()
                        .stroke(Color.white.opacity(0.15), lineWidth: 6)
                    Circle()
                        .trim(from: 0, to: CGFloat(count % max(target, 1)) / CGFloat(max(target, 1)) + (count > 0 && count % max(target, 1) == 0 ? 1 : 0))
                        .stroke(Theme.emerald, style: StrokeStyle(lineWidth: 6, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    Text(RafiqStore.num(count))
                        .font(.system(size: 36, weight: .semibold, design: .rounded))
                }
            }
            .buttonStyle(.plain)

            HStack {
                Button {
                    target = target == 33 ? 100 : (target == 100 ? 1000 : 33)
                    WKInterfaceDevice.current().play(.click)
                } label: {
                    Text("الهدف " + RafiqStore.num(target)).font(.caption2)
                }
                Button {
                    count = 0
                    WKInterfaceDevice.current().play(.retry)
                } label: {
                    Image(systemName: "arrow.counterclockwise")
                }
            }
            .controlSize(.mini)
        }
        .focusable(true)
        .digitalCrownRotation($crown, from: 0, through: 1_000_000, by: 1, sensitivity: .low,
                              isContinuous: false, isHapticFeedbackEnabled: false)
        .onChange(of: crown) { old, new in
            if Int(new) > Int(old) { tap() }
        }
        .navigationTitle("السبحة")
    }

    private func tap() {
        count += 1
        WKInterfaceDevice.current().play(count % max(target, 1) == 0 ? .success : .click)
    }
}

import SwiftUI
import WatchConnectivity
import WidgetKit

@main
struct RafiqWatchApp: App {
    @StateObject private var model = WatchModel.shared

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
                .environment(\.layoutDirection, .rightToLeft)
                .environment(\.locale, RafiqStore.ar)
        }
    }
}

/// Receives what the iPhone app sends and keeps the latest copy.
final class WatchModel: NSObject, ObservableObject, WCSessionDelegate {
    static let shared = WatchModel()

    @Published var data: RafiqPayload?

    override init() {
        super.init()
        data = RafiqStore.load()
        if WCSession.isSupported() {
            let s = WCSession.default
            s.delegate = self
            s.activate()
        }
    }

    private func take(_ ctx: [String: Any]) {
        guard let json = ctx["json"] as? String, !json.isEmpty else { return }
        RafiqStore.save(json: json)
        let p = RafiqStore.load()
        DispatchQueue.main.async {
            self.data = p
            WidgetCenter.shared.reloadAllTimelines()
        }
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        if !session.receivedApplicationContext.isEmpty { take(session.receivedApplicationContext) }
    }

    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        take(applicationContext)
    }

    func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) {
        take(userInfo)
    }
}

struct RootView: View {
    // first page; a launch argument such as "-tab 2" opens another (used for build screenshots)
    @State private var tab = UserDefaults.standard.integer(forKey: "tab")

    var body: some View {
        TabView(selection: $tab) {
            PrayerView().tag(0)
            WirdView().tag(1)
            TasbihView().tag(2)
            AdhkarMenu().tag(3)
        }
        .tabViewStyle(.verticalPage)
    }
}

/// Shown until the phone has sent anything.
struct NeedPhone: View {
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: "iphone.radiowaves.left.and.right")
                .font(.title2)
                .foregroundStyle(Theme.gold)
            Text("افتح تطبيق رفيق على الآيفون مرة واحدة لتصل المواقيت والورد إلى الساعة.")
                .font(.footnote)
                .multilineTextAlignment(.center)
        }
        .padding()
    }
}

enum Theme {
    static let emerald = Color(red: 0.05, green: 0.42, blue: 0.33)
    static let gold = Color(red: 0.85, green: 0.69, blue: 0.36)
}
